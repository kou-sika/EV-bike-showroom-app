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
        // Prices are placeholders (before GST). Edit them on the Models page.
        // type, brand, model, colour, hsn, gst, price, units
        $samples = [
            ['scooter', 'Ola Electric', 'S1 Pro', 'Jet Black', 8711, 5, 130000, 2],
            ['scooter', 'Ather', 'Rizta', 'Pearl White', 8711, 5, 120000, 2],
            ['scooter', 'TVS', 'iQube', 'Titanium Grey', 8711, 5, 115000, 2],
            ['scooter', 'Bajaj', 'Chetak', 'Brooklyn Black', 8711, 5, 120000, 2],
            ['scooter', 'Honda', 'Activa e:', 'Pearl Serenity Blue', 8711, 5, 120000, 1],
            ['scooter', 'Hero', 'Vida V2', 'Matte White', 8711, 5, 100000, 1],
            ['motorcycle', 'Revolt', 'RV400', 'Rebel Red', 8711, 5, 125000, 1],
            ['motorcycle', 'Ultraviolette', 'F77', 'Shadow', 8711, 5, 300000, 1],
            ['e-cycle', 'Hero Lectro', 'C6', 'Black', 8711, 5, 30000, 2],
            ['auto', 'Mahindra', 'Treo', 'Yellow', 8703, 5, 300000, 1],
            ['goods', 'Tata', 'Ace EV', 'White', 8704, 5, 800000, 1],
            ['car', 'Tata', 'Nexon.ev', 'Daytona Grey', 8703, 5, 1200000, 1],
            ['bus', 'Tata', 'Starbus EV', 'White', 8702, 5, 7500000, 1],
        ];
        $n = 1;
        foreach ($samples as [$type, $brand, $name, $color, $hsn, $gst, $price, $qty]) {
            $m = VehicleModel::create(compact('type', 'brand', 'name', 'color', 'hsn') + ['gst_rate' => $gst, 'selling_price' => $price]);
            for ($i = 0; $i < $qty; $i++, $n++) {
                Vehicle::create(['vehicle_model_id' => $m->id, 'chassis_no' => sprintf('DEMO%05d', $n),
                    'motor_no' => sprintf('M%05d', $n), 'battery_no' => sprintf('B%05d', $n),
                    'purchase_price' => round($price * 0.88), 'received_on' => now()->toDateString()]);
            }
        }
    }
}