<?php
use App\Models\VehicleModel;
use Illuminate\Support\Facades\DB;

$groups = VehicleModel::orderBy('id')->get()->groupBy(
    fn ($m) => strtolower(trim($m->type . '|' . $m->brand . '|' . $m->name . '|' . ($m->color ?? '')))
);
foreach ($groups as $g) {
    if ($g->count() < 2) continue;
    $keep = $g->first();
    foreach ($g->skip(1) as $dup) {
        DB::table('vehicles')->where('vehicle_model_id', $dup->id)->update(['vehicle_model_id' => $keep->id]);
        DB::table('test_rides')->where('vehicle_model_id', $dup->id)->update(['vehicle_model_id' => $keep->id]);
        $dup->delete();
        echo "Merged row {$dup->id} into row {$keep->id}: {$keep->brand} {$keep->name} {$keep->color}\n";
    }
}
echo "Done\n";