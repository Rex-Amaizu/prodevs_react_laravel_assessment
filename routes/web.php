<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'queue');
Route::prefix('api')->group(__DIR__.'/api.php');
