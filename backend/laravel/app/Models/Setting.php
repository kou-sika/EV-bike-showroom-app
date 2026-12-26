<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public $timestamps = false;
    public $incrementing = false;
    protected $primaryKey = 'key';
    protected $keyType = 'string';
    protected $guarded = [];

    public const DEFAULTS = [
        'shop_name' => 'JK EV Bike Showroom',
        'address' => 'Your showroom address, City',
        'phone' => '+91 00000 00000',
        'email' => 'hello@example.com',
        'gstin' => '',
        'state' => 'Tamil Nadu',
        'hours' => 'Mon–Sat, 9:30 am – 7:30 pm',
        'terms' => "1. Prices include GST as shown.\n2. Registration, insurance and RTO charges are extra unless listed.\n3. Battery and motor warranty as per manufacturer.\n4. Goods once sold will not be taken back.",
    ];

    public static function all_map(): array
    {
        return array_merge(self::DEFAULTS, self::pluck('value', 'key')->toArray());
    }
}
