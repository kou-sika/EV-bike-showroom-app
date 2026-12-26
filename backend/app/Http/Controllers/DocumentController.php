<?php
namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Setting;
use App\Models\Vehicle;
use App\Services\Billing;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DocumentController extends Controller
{
    private const PREFIX = ['quotation' => 'QT', 'invoice' => 'INV', 'accessories' => 'AC'];

    public function index(Request $r)
    {
        $q = Document::with('creator:id,name')->orderByDesc('id');
        if ($r->user()->role !== 'admin') $q->where('created_by', $r->user()->id);
        if ($r->filled('doc_type')) $q->where('doc_type', $r->doc_type);
        if ($r->filled('search')) {
            $s = '%' . $r->search . '%';
            $q->where(fn ($w) => $w->where('customer_name', 'like', $s)->orWhere('phone', 'like', $s)->orWhere('number', 'like', $s));
        }
        return $q->get();
    }

    public function show(Request $r, Document $document)
    {
        $this->authorizeDoc($r, $document);
        return $document->load('vehicle', 'creator:id,name');
    }

    public function store(Request $r)
    {
        if ($r->user()->role === 'admin') {
            return response()->json(['message' => 'Admin cannot create bills. Please use a sales login.'], 403);
        }
        $d = $r->validate([
            'doc_type' => 'required|in:quotation,invoice,accessories',
            'customer_name' => 'required|string|max:120',
            'phone' => ['required', 'regex:/^[0-9+\s-]{8,15}$/'],
            'address' => 'nullable|string|max:300', 'customer_gstin' => 'nullable|string|max:20',
            'vehicle_id' => 'nullable|exists:vehicles,id',
            'vehicle_discount' => 'nullable|numeric|min:0',
            'extras' => 'nullable|array', 'extras.*.description' => 'required|string|max:150',
            'extras.*.qty' => 'required|integer|min:1', 'extras.*.rate' => 'required|numeric|min:0',
            'extras.*.gst_rate' => 'required|numeric|min:0|max:40', 'extras.*.hsn' => 'nullable|string|max:10',
            'payment_mode' => 'required|in:cash,finance',
            'bank' => 'nullable|string|max:80', 'down_payment' => 'nullable|numeric|min:0',
            'interest_rate' => 'nullable|numeric|min:0|max:40', 'tenure_months' => 'nullable|integer|min:1|max:120',
        ]);
        if ($d['doc_type'] !== 'accessories' && empty($d['vehicle_id'])) {
            throw ValidationException::withMessages(['vehicle_id' => 'Choose a vehicle.']);
        }
        if ($d['doc_type'] === 'accessories' && empty($d['extras'])) {
            throw ValidationException::withMessages(['extras' => 'Add at least one accessory.']);
        }

        $doc = DB::transaction(fn () => $this->build($d, $r->user()->id));
        return response()->json($doc->load('vehicle'), 201);
    }

    /** Admin only: fix the customer's name, phone or address on an existing bill. */
    public function update(Request $r, Document $document)
    {
        if ($document->status === 'cancelled') {
            return response()->json(['message' => 'Cancelled bills cannot be edited.'], 422);
        }
        $d = $r->validate([
            'customer_name' => 'required|string|max:120',
            'phone' => ['required', 'regex:/^[0-9+\s-]{8,15}$/'],
            'address' => 'nullable|string|max:300',
        ]);
        $document->update($d);
        return $document->load('vehicle', 'creator:id,name');
    }

    /** Turn an open quotation into a final tax invoice. */
    public function convert(Request $r, Document $document)
    {
        $this->authorizeDoc($r, $document);
        if ($document->doc_type !== 'quotation' || $document->status !== 'open') {
            return response()->json(['message' => 'Only an open quotation can be converted.'], 422);
        }
        $inv = DB::transaction(function () use ($document, $r) {
            $veh = Vehicle::lockForUpdate()->find($document->vehicle_id);
            if (!$veh || $veh->status !== 'available') {
                throw ValidationException::withMessages(['vehicle_id' => 'This vehicle is no longer available.']);
            }
            $new = $document->replicate(['number', 'status']);
            $new->doc_type = 'invoice';
            $new->doc_date = now()->toDateString();
            $new->created_by = $r->user()->id;
            $new->status = 'open';
            $new->number = $this->nextNumber('invoice');
            $new->save();
            $veh->update(['status' => 'sold']);
            $document->update(['status' => 'converted']);
            return $new;
        });
        return $inv->load('vehicle');
    }

    public function cancel(Request $r, Document $document)
    {
        $this->authorizeDoc($r, $document);
        if ($document->doc_type !== 'quotation') return response()->json(['message' => 'Only quotations can be cancelled.'], 422);
        $document->update(['status' => 'cancelled']);
        return $document;
    }

    public function pdf(Request $r, Document $document)
    {
        $this->authorizeDoc($r, $document);
        $document->load('vehicle', 'creator:id,name');
        $shop = Setting::all_map();
        $titles = ['quotation' => 'QUOTATION', 'invoice' => 'TAX INVOICE', 'accessories' => 'ACCESSORIES BILL'];
        return Pdf::loadView('pdf.document', [
            'd' => $document, 'shop' => $shop, 'title' => $titles[$document->doc_type],
            'words' => Billing::inWords($document->total),
            'intra' => $this->sameState($shop, $document),
        ])->download($document->number . '.pdf');
    }

    // ---------------------------------------------------------------- helpers
    private function build(array $d, int $userId): Document
    {
        $shop = Setting::all_map();
        $items = [];
        $vehicleId = null;

        if (!empty($d['vehicle_id']) && $d['doc_type'] !== 'accessories') {
            $veh = Vehicle::with('model')->lockForUpdate()->find($d['vehicle_id']);
            if ($veh->status !== 'available') {
                throw ValidationException::withMessages(['vehicle_id' => 'This vehicle is already sold.']);
            }
            $m = $veh->model;
            $items[] = [
                'description' => trim("{$m->brand} {$m->name} {$m->color} (" . ucfirst($m->type) . ")")
                    . " | Chassis: {$veh->chassis_no}" . ($veh->motor_no ? " | Motor: {$veh->motor_no}" : '')
                    . ($veh->battery_no ? " | Battery: {$veh->battery_no}" : ''),
                'hsn' => $m->hsn, 'qty' => 1, 'rate' => $m->selling_price,
                'discount' => $d['vehicle_discount'] ?? 0, 'gst_rate' => $m->gst_rate,
            ];
            $vehicleId = $veh->id;
        }
        foreach ($d['extras'] ?? [] as $e) $items[] = $e + ['hsn' => '', 'discount' => 0];

        $tmp = new Document(['customer_gstin' => $d['customer_gstin'] ?? null]);
        $t = Billing::totals($items, $this->sameState($shop, $tmp));

        $loan = null; $emi = null;
        if ($d['payment_mode'] === 'finance') {
            $down = (float) ($d['down_payment'] ?? 0);
            if ($down > $t['total']) {
                throw ValidationException::withMessages(['down_payment' => 'Down payment is more than the bill total.']);
            }
            $loan = round($t['total'] - $down, 2);
            $emi = Billing::emi($loan, (float) ($d['interest_rate'] ?? 0), (int) ($d['tenure_months'] ?? 12));
        }

        $doc = Document::create([
            'doc_type' => $d['doc_type'], 'number' => $this->nextNumber($d['doc_type']),
            'doc_date' => now()->toDateString(), 'customer_name' => $d['customer_name'],
            'phone' => $d['phone'], 'address' => $d['address'] ?? null,
            'customer_gstin' => $d['customer_gstin'] ?? null, 'vehicle_id' => $vehicleId,
            'created_by' => $userId, 'items' => $t['items'], 'taxable' => $t['taxable'],
            'cgst' => $t['cgst'], 'sgst' => $t['sgst'], 'igst' => $t['igst'], 'total' => $t['total'],
            'payment_mode' => $d['payment_mode'], 'bank' => $d['bank'] ?? null,
            'down_payment' => $d['down_payment'] ?? null, 'loan_amount' => $loan,
            'interest_rate' => $d['interest_rate'] ?? null, 'tenure_months' => $d['tenure_months'] ?? null,
            'emi' => $emi,
        ]);
        if ($d['doc_type'] === 'invoice' && $vehicleId) $veh->update(['status' => 'sold']);
        return $doc;
    }

    private function nextNumber(string $type): string
    {
        $year = now()->year;
        $n = Document::where('doc_type', $type)->whereYear('doc_date', $year)->lockForUpdate()->count() + 1;
        return sprintf('%s-%d-%04d', self::PREFIX[$type], $year, $n);
    }

    /** Same state => CGST + SGST. Otherwise IGST (only possible when the customer GSTIN starts with another state code). */
    private function sameState(array $shop, Document $d): bool
    {
        $shopCode = substr($shop['gstin'] ?? '', 0, 2);
        $custCode = substr($d->customer_gstin ?? '', 0, 2);
        return !($shopCode && $custCode && $shopCode !== $custCode);
    }

    private function authorizeDoc(Request $r, Document $d): void
    {
        abort_unless($r->user()->role === 'admin' || $d->created_by === $r->user()->id, 403);
    }
}