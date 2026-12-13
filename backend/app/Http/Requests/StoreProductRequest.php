<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    // الفورم كيبعت tags كـ JSON string (حيت فيه تصويرة)، كنحولوها لـ array
    protected function prepareForValidation(): void
    {
        $tags = $this->input('tags');

        if (is_string($tags)) {
            $decoded = json_decode($tags, true);
            $this->merge(['tags' => is_array($decoded) ? $decoded : []]);
        }
    }

    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price'       => ['nullable', 'numeric', 'min:0'],
            'unit'        => ['nullable', 'string', 'max:20'],
            'category'    => ['required', 'in:produit,annonce'],
            'in_stock'    => ['nullable', 'boolean'],
            'city'        => ['nullable', 'string', 'max:100'],
            'image'       => ['nullable', 'image', 'max:4096'],
            'tags'        => ['nullable', 'array', 'max:20'],
            'tags.*.crop_key'    => ['nullable', 'string', 'max:100', 'exists:diseases,crop_key'],
            'tags.*.problem_key' => ['nullable', 'string', 'max:150', 'exists:diseases,problem_key'],
        ];
    }
}