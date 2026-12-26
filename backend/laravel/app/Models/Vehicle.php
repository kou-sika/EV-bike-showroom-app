<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    protected $guarded = [];
    public function model() { return $this->belongsTo(VehicleModel::class, 'vehicle_model_id'); }
}
