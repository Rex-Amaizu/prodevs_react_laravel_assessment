<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ApplicationController extends Controller
{
    public function roles()
    {
        return DB::table('roles')->orderBy('id')->get(['id', 'title']);
    }

    public function index(Request $request, int $role)
    {
        $request->validate(['status' => ['sometimes', 'string', 'in:New,Shortlisted,Declined']]);
        abort_unless(DB::table('roles')->where('id', $role)->exists(), 404);

        return DB::table('applications')->where('role_id', $role)
            ->when($request->status, fn ($query, $status) => $query->where('status', $status))
            ->orderBy('id')->get(['id', 'role_id', 'name', 'status']);
    }

    public function update(Request $request, int $application)
    {
        $status = $request->validate(['status' => ['required', 'string', 'in:Shortlisted,Declined']])['status'];

        // Check and write together so a second click cannot overwrite a decision.
        $saved = DB::table('applications')->where('id', $application)->where('status', 'New')
            ->update(['status' => $status, 'updated_at' => now()]);

        if (!$saved) {
            abort_unless(DB::table('applications')->where('id', $application)->exists(), 404);
            abort(409, 'Already reviewed. Refresh to see the saved decision.');
        }

        return response()->json(['id' => $application, 'status' => $status]);
    }
}
