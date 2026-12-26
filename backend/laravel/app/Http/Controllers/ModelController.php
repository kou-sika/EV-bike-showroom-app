<?php
namespace App\Http\Controllers;

use App\Models\VehicleModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ModelController extends Controller
{
    private const TYPES = 'scooter,motorbike,e-cycle,moped,cargo';

    private function rules(): array
    {
        return [
            'type' => 'required|in:' . self::TYPES, 'brand' => 'required|string|max:80',
            'name' => 'required|string|max:80', 'color' => 'nullable|string|max:40',
            'hsn' => 'required|string|max:10', 'gst_rate' => 'required|numeric|min:0|max:40',
            'selling_price' => 'required|numeric|min:0', 'range_km' => 'nullable|integer|min:0',
            'top_speed' => 'nullable|integer|min:0', 'battery' => 'nullable|string|max:60',
            'show_on_website' => 'boolean', 'image' => 'nullable|image|max:4096',
        ];
    }

    // Stops the same type + brand + model + colour from being added twice.
    private function rejectDuplicate(array $d, ?int $ignoreId = null): void
    {
        $color = trim($d['color'] ?? '');
        $exists = VehicleModel::where('type', $d['type'])
            ->where('brand', trim($d['brand']))
            ->where('name', trim($d['name']))
            ->where(fn ($q) => $color === '' ? $q->whereNull('color')->orWhere('color', '') : $q->where('color', $color))
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();
        if ($exists) {
            throw ValidationException::withMessages([
                'name' => 'This vehicle already exists. Go to the Stock page and add stock to it.',
            ]);
        }
    }

    public function index()
    {
        return VehicleModel::withCount([
            'vehicles as in_stock' => fn ($q) => $q->where('status', 'available'),
            'vehicles as sold' => fn ($q) => $q->where('status', 'sold'),
        ])->orderBy('type')->orderBy('brand')->get();
    }

    public function store(Request $r)
    {
        $d = $r->validate($this->rules());
        $this->rejectDuplicate($d);
        if ($r->hasFile('image')) $d['image_path'] = $r->file('image')->store('bikes', 'public');
        unset($d['image']);
        return response()->json(VehicleModel::create($d), 201);
    }

    public function update(Request $r, VehicleModel $model)
    {
        $d = $r->validate($this->rules());
        $this->rejectDuplicate($d, $model->id);
        if ($r->hasFile('image')) {
            if ($model->image_path) Storage::disk('public')->delete($model->image_path);
            $d['image_path'] = $r->file('image')->store('bikes', 'public');
        }
        unset($d['image']);
        $model->update($d);
        return $model->fresh();
    }

    public function destroy(VehicleModel $model)
    {
        if ($model->vehicles()->where('status', 'sold')->exists()) {
            return response()->json(['message' => 'This model has sold vehicles, so it cannot be deleted.'], 422);
        }
        if ($model->image_path) Storage::disk('public')->delete($model->image_path);
        $model->delete();
        return ['ok' => true];
    }
}