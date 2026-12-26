<?php
namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function index(Request $r)
    {
        $q = Vehicle::with('model')->orderByDesc('id');
        if ($r->filled('status')) $q->where('status', $r->status);
        if ($r->filled('type')) $q->whereHas('model', fn ($m) => $m->where('type', $r->type));
        if ($r->filled('search')) {
            $s = '%' . $r->search . '%';
            $q->where(fn ($w) => $w->where('chassis_no', 'like', $s)->orWhere('motor_no', 'like', $s)
                ->orWhereHas('model', fn ($m) => $m->where('name', 'like', $s)->orWhere('brand', 'like', $s)));
        }
        $rows = $q->get();
        // sales people must never see what the showroom paid
        if ($r->user()->role !== 'admin') {
            $rows->each->makeHidden('purchase_price');
        } else {
            // admin only: profit = selling price before GST minus purchase price
            $invoices = Document::where('doc_type', 'invoice')
                ->whereIn('vehicle_id', $rows->where('status', 'sold')->pluck('id'))
                ->get()->keyBy('vehicle_id');
            $rows->each(function ($v) use ($invoices) {
                $inv = $invoices->get($v->id);
                if ($inv) {
                    $sold = (float) (collect($inv->items)->first()['taxable'] ?? 0);
                    $v->setAttribute('profit', round($sold - $v->purchase_price, 2));
                }
            });
        }
        return $rows;
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'vehicle_model_id' => 'required|exists:vehicle_models,id',
            'chassis_no' => 'required|string|max:40|unique:vehicles,chassis_no',
            'motor_no' => 'nullable|string|max:40', 'battery_no' => 'nullable|string|max:40',
            'purchase_price' => 'required|numeric|min:0', 'received_on' => 'nullable|date',
        ]);
        return response()->json(Vehicle::create($d)->load('model'), 201);
    }

    public function update(Request $r, Vehicle $vehicle)
    {
        if ($vehicle->status === 'sold') return response()->json(['message' => 'Sold vehicles cannot be edited.'], 422);
        $d = $r->validate([
            'vehicle_model_id' => 'required|exists:vehicle_models,id',
            'chassis_no' => 'required|string|max:40|unique:vehicles,chassis_no,' . $vehicle->id,
            'motor_no' => 'nullable|string|max:40', 'battery_no' => 'nullable|string|max:40',
            'purchase_price' => 'required|numeric|min:0', 'received_on' => 'nullable|date',
        ]);
        $vehicle->update($d);
        return $vehicle->load('model');
    }

    public function destroy(Vehicle $vehicle)
    {
        if ($vehicle->status === 'sold') return response()->json(['message' => 'Sold vehicles cannot be deleted.'], 422);
        $vehicle->delete();
        return ['ok' => true];
    }
}