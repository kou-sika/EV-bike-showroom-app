<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminOnly
{
    public function handle(Request $request, Closure $next)
    {
        if (($request->user()->role ?? null) !== 'admin') {
            return response()->json(['message' => 'Only the admin can do this.'], 403);
        }
        return $next($request);
    }
}
