<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $guarded = [];
    protected $casts = ['items' => 'array', 'doc_date' => 'date:Y-m-d'];
    public function vehicle() { return $this->belongsTo(Vehicle::class)->with('model'); }
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
}
