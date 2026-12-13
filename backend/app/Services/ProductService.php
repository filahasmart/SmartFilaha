<?php

namespace App\Services;

use App\Models\Disease;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ProductService
{
    public function create(User $user, array $data): Product
    {
        return DB::transaction(function () use ($user, $data) {
            $product = Product::create([
                'user_id'     => $user->id,
                'name'        => $data['name'],
                'description' => $data['description'] ?? null,
                'price'       => $data['price'] ?? null,
                'unit'        => $data['unit'] ?? null,
                'category'    => $data['category'] ?? 'produit',
                'in_stock'    => $data['in_stock'] ?? true,
                'image_url'   => $data['image_url'] ?? null,
                'city'        => $data['city'] ?? null,
            ]);

            foreach ($data['tags'] ?? [] as $tag) {
                $product->tags()->create([
                    'crop_key'    => $tag['crop_key'] ?? null,
                    'problem_key' => $tag['problem_key'] ?? null,
                ]);
            }

            return $product->load(['tags', 'seller:id,name,role']);
        });
    }

    /** المنتوجات المناسبة لمرض، مرتبة من الأنسب للأقل */
    public function forDisease(string $diseaseKey): Collection
    {
        $disease = Disease::where('disease_key', $diseaseKey)->first();

        // نبات سليم أو مرض ما عندناش فـ القاموس: ما كاين والو نبينو
        if (! $disease || $disease->is_healthy) {
            return collect();
        }

        return Product::with(['tags', 'seller:id,name,role'])
            ->where('is_active', true)
            ->whereHas('tags', function ($q) use ($disease) {
                $q->where(function ($w) use ($disease) {
                    $w->where('crop_key', $disease->crop_key);
                    if ($disease->problem_key) {
                        $w->orWhere('problem_key', $disease->problem_key);
                    }
                });
            })
            ->get()
            ->each(fn (Product $p) => $p->setAttribute('match_score', $this->score($p, $disease)))
            ->filter(fn (Product $p) => $p->match_score > 0)
            ->sortByDesc('match_score')
            ->values();
    }

    private function score(Product $product, Disease $d): int
    {
        $best = 0;

        foreach ($product->tags as $tag) {
            $cropMatch    = $tag->crop_key === $d->crop_key;
            $problemMatch = $d->problem_key && $tag->problem_key === $d->problem_key;

            $score = match (true) {
                $cropMatch && $problemMatch              => 3,
                $cropMatch && $tag->problem_key === null => 2,
                $problemMatch && $tag->crop_key === null => 2,
                $problemMatch                            => 1,
                default                                  => 0,
            };

            $best = max($best, $score);
        }

        return $best;
    }
}