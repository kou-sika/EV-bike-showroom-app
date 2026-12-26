<?php
namespace Database\Seeders;

use App\Models\{User, VehicleModel, Vehicle, Setting};
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // CHANGE THESE PASSWORDS before real use
        User::updateOrCreate(['email' => 'admin@jk.com'], ['name' => 'Admin', 'role' => 'admin', 'password' => 'admin123']);
        User::updateOrCreate(['email' => 'sales@jk.com'], ['name' => 'Sales Person', 'role' => 'sales', 'password' => 'sales123']);

        foreach (Setting::DEFAULTS as $k => $v) Setting::firstOrCreate(['key' => $k], ['value' => $v]);

        if (VehicleModel::count()) return;
        // Made-up sample data so you can test. Delete it from the Models page and add your real models.
        $samples = [
            ['scooter', 'Sample', 'Glide S1', 'Pearl White', 8711, 5, 95000, 120, 80, '3 kWh', 2],
            ['scooter', 'Sample', 'Glide S1', 'Matte Grey', 8711, 5, 95000, 120, 80, '3 kWh', 1],
            ['motorcycle', 'Sample', 'Bolt R', 'Red', 8711, 5, 140000, 150, 100, '4 kWh', 1],
            ['e-cycle', 'Sample', 'City Pedal', 'Black', 8711, 5, 32000, 60, 25, '0.5 kWh', 1],
            ['auto', 'Sample', 'Cargo Rick', 'Yellow', 8703, 5, 320000, 110, 45, '8 kWh', 1],
        ];
        $n = 1;
        foreach ($samples as [$type, $brand, $name, $color, $hsn, $gst, $price, $range, $speed, $bat, $qty]) {
            $m = VehicleModel::create(compact('type', 'brand', 'name', 'color', 'hsn') + [
                'gst_rate' => $gst, 'selling_price' => $price, 'range_km' => $range, 'top_speed' => $speed, 'battery' => $bat]);
            for ($i = 0; $i < $qty; $i++, $n++) {
                Vehicle::create(['vehicle_model_id' => $m->id, 'chassis_no' => sprintf('SAMPLE%05d', $n),
                    'motor_no' => sprintf('M%05d', $n), 'battery_no' => sprintf('B%05d', $n),
                    'purchase_price' => round($price * 0.88), 'received_on' => now()->toDateString()]);
            }
        }
    }
}
