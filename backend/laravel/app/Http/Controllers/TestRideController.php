<?php
namespace App\Http\Controllers;

use App\Models\TestRide;
use Illuminate\Http\Request;

class TestRideController extends Controller
{
    private const STATUSES = 'new,contacted,done,sold,lost';

    public function index()
    {
        // each enquiry also tells staff how many of that model are in stock right now
        return TestRide::with(['model' => fn ($q) => $q->select('id', 'brand', 'name', 'color')
            ->withCount(['vehicles as in_stock' => fn ($v) => $v->where('status', 'available')])])
            ->orderByDesc('id')->get();
    }

    public function update(Request $r, TestRide $testRide)
    {
        $testRide->update($r->validate(['status' => 'required|in:' . self::STATUSES]));
        return $testRide;
    }
}