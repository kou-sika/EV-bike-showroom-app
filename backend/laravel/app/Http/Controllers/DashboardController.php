<?php
namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\TestRide;
use App\Models\Vehicle;

class DashboardController extends Controller
{
    public function index()
    {
        $vehicles = Vehicle::with('model')->get();
        $avail = $vehicles->where('status', 'available');
        $invoices = Document::where('doc_type', 'invoice')->with('vehicle')->get();

        // profit = what the vehicle sold for (before GST) minus what it cost (before GST)
        $profit = 0;
        foreach ($invoices as $inv) {
            if (!$inv->vehicle) continue;
            $line = collect($inv->items)->first();
            $profit += ($line['taxable'] ?? 0) - $inv->vehicle->purchase_price;
        }
        $accessoriesSales = Document::where('doc_type', 'accessories')->sum('taxable');

        $byType = $vehicles->groupBy(fn ($v) => $v->model->type)->map(fn ($g, $type) => [
            'type' => $type, 'total' => $g->count(),
            'available' => $g->where('status', 'available')->count(),
            'sold' => $g->where('status', 'sold')->count(),
            'stock_cost' => round($g->where('status', 'available')->sum('purchase_price'), 2),
        ])->values();

        $byModel = $vehicles->groupBy('vehicle_model_id')->map(fn ($g) => [
            'model' => trim($g[0]->model->brand . ' ' . $g[0]->model->name . ' ' . $g[0]->model->color),
            'type' => $g[0]->model->type, 'total' => $g->count(),
            'available' => $g->where('status', 'available')->count(),
            'sold' => $g->where('status', 'sold')->count(),
        ])->values();

        return [
            'total' => $vehicles->count(), 'available' => $avail->count(),
            'received_this_month' => $vehicles->filter(fn ($v) => str_starts_with((string) $v->received_on, now()->format('Y-m')))->count(),
            'received_value_this_month' => round($vehicles->filter(fn ($v) => str_starts_with((string) $v->received_on, now()->format('Y-m')))->sum('purchase_price'), 2),
            'sold' => $vehicles->where('status', 'sold')->count(),
            'stock_cost' => round($avail->sum('purchase_price'), 2),
            'stock_selling' => round($avail->sum(fn ($v) => $v->model->selling_price), 2),
            'vehicle_sales' => round($invoices->sum(fn ($i) => collect($i->items)->first()['taxable'] ?? 0), 2),
            'accessories_sales' => round($accessoriesSales, 2),
            'profit' => round($profit, 2),
            'gst_collected' => round($invoices->sum(fn ($i) => $i->cgst + $i->sgst + $i->igst), 2),
            'open_quotations' => Document::where('doc_type', 'quotation')->where('status', 'open')->count(),
            'new_test_rides' => TestRide::where('status', 'new')->count(),
            'by_type' => $byType, 'by_model' => $byModel,
        ];
    }
}