<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['disease_key', 'crop_key', 'problem_key', 'is_healthy', 'name_en', 'name_fr', 'name_ar', 'name_darija'])]
class Disease extends Model
{
    protected function casts(): array
    {
        return ['is_healthy' => 'boolean'];
    }
}
