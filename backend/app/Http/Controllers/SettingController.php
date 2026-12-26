<?php
namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function show() { return Setting::all_map(); }

    public function update(Request $r)
    {
        $d = $r->validate([
            'shop_name' => 'required|string|max:100', 'address' => 'required|string|max:300',
            'phone' => 'required|string|max:30', 'email' => 'nullable|email',
            'gstin' => ['nullable', 'regex:/^[0-9]{2}[A-Z0-9]{13}$/'],
            'state' => 'required|string|max:50', 'hours' => 'nullable|string|max:100',
            'terms' => 'nullable|string|max:1000',
        ]);
        foreach ($d as $k => $v) Setting::updateOrCreate(['key' => $k], ['value' => $v]);
        return Setting::all_map();
    }

    public function users() { return User::orderBy('role')->orderBy('name')->get(['id', 'name', 'email', 'role', 'phone']); }

    public function addUser(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:80', 'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6', 'phone' => 'nullable|string|max:20',
            'role' => 'required|in:admin,sales',
        ]);
        return response()->json(User::create($d)->only('id', 'name', 'email', 'role', 'phone'), 201);
    }

    public function removeUser(Request $r, User $user)
    {
        if ($user->id === $r->user()->id) return response()->json(['message' => 'You cannot delete yourself.'], 422);
        $user->tokens()->delete();
        $user->delete();
        return ['ok' => true];
    }
}
