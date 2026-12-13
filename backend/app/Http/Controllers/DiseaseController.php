<?php

namespace App\Http\Controllers;

use App\Models\Disease;
use Illuminate\Http\JsonResponse;

class DiseaseController extends Controller
{
    public function options(): JsonResponse
    {
        $label = fn (string $key) => ucfirst(str_replace('_', ' ', $key));

        $crops = Disease::query()->distinct()->orderBy('crop_key')->pluck('crop_key')
            ->map(fn ($k) => ['key' => $k, 'label' => $label($k)])->values();

        $problems = Disease::query()->whereNotNull('problem_key')->distinct()->orderBy('problem_key')
            ->pluck('problem_key')
            ->map(fn ($k) => ['key' => $k, 'label' => $label($k)])->values();

        return response()->json(['crops' => $crops, 'problems' => $problems]);
    }
}