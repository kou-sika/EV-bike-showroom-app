<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VehicleModel extends Model
{
    protected $guarded = [];
    protected $casts = ['show_on_website' => 'boolean'];
    protected $appends = ['image_url'];

    public function vehicles() { return $this->hasMany(Vehicle::class); }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path ? asset('storage/' . $this->image_path) : null;
    }
}
