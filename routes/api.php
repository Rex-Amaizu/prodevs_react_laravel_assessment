<?php

use App\Http\Controllers\ApplicationController;
use Illuminate\Support\Facades\Route;

Route::get('roles', [ApplicationController::class, 'roles']);
Route::get('roles/{role}/applications', [ApplicationController::class, 'index'])->whereNumber('role');
Route::patch('applications/{application}/status', [ApplicationController::class, 'update'])->whereNumber('application');
