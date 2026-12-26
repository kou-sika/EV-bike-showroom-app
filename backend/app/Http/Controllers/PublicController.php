<?php
namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\TestRide;
use App\Models\VehicleModel;
use Illuminate\Http\Request;

/** Open endpoints used by the customer landing page. No purchase prices here. */
class PublicController extends Controller
{
    public function home()
    {
        $models = VehicleModel::where('show_on_website', true)
            ->withCount(['vehicles as in_stock' => fn ($q) => $q->where('status', 'available')])
            ->orderBy('type')->get()
            ->map(fn ($m) => [
                'id' => $m->id, 'type' => $m->type, 'brand' => $m->brand, 'name' => $m->name,
                'color' => $m->color, 'range_km' => $m->range_km, 'top_speed' => $m->top_speed,
                'battery' => $m->battery, 'image_url' => $m->image_url, 'in_stock' => $m->in_stock,
                'price_with_gst' => round($m->selling_price * (1 + $m->gst_rate / 100)),
            ]);
        $s = Setting::all_map();
        return ['shop' => collect($s)->only(['shop_name', 'address', 'phone', 'email', 'hours']), 'models' => $models];
    }

    public function testRide(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:100',
            'phone' => ['required', 'regex:/^[0-9+\s-]{8,15}$/'],
            'vehicle_model_id' => 'nullable|exists:vehicle_models,id',
            'preferred_date' => 'nullable|date|after_or_equal:today',
            'kind' => 'nullable|in:test_ride,enquiry',
            'payment' => 'nullable|in:cash,emi',
            'note' => 'nullable|string|max:300',
        ]);
        $d['kind'] = $d['kind'] ?? 'test_ride';
        TestRide::create($d);
        return response()->json(['message' => $d['kind'] === 'enquiry'
            ? 'Thank you! Our sales team will call you soon about buying this vehicle.'
            : 'Thank you! We will call you to confirm your test ride.'], 201);
    }
}