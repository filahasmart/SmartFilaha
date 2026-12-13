<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductRequest;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function __construct(private ProductService $products)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['tags', 'seller:id,name,role'])
            ->where('is_active', true)
            ->latest();

        $category = $request->query('category');
        if (in_array($category, ['produit', 'annonce'], true)) {
            $query->where('category', $category);
        }

        if ($search = trim((string) $request->query('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%")
                    ->orWhere('city', 'ilike', "%{$search}%");
            });
        }

        return response()->json($query->paginate(12));
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load(['tags', 'seller:id,name,role']));
    }

    public function forDisease(Request $request): JsonResponse
    {
        $data = $request->validate(['disease_key' => ['required', 'string']]);

        return response()->json($this->products->forDisease($data['disease_key']));
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $data['image_url'] = '/storage/' . $path;
        }

        $product = $this->products->create($request->user(), $data);

        return response()->json($product, 201);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->role === 'admin' || $product->user_id === $user->id, 403);

        if ($product->image_url && Str::startsWith($product->image_url, '/storage/')) {
            Storage::disk('public')->delete(Str::after($product->image_url, '/storage/'));
        }

        $product->delete();

        return response()->json(['message' => 'Produit supprimé.']);
    }
}