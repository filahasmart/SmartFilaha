<?php

namespace App\Http\Controllers;

use App\Models\Publication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PublicationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Publication::with('user:id,name,role')->latest();

        $type = $request->query('type');
        if (in_array($type, ['conseil', 'actualite', 'question'], true)) {
            $query->where('type', $type);
        }

        if ($search = trim((string) $request->query('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', "%{$search}%")
                    ->orWhere('content', 'ilike', "%{$search}%");
            });
        }

        return response()->json($query->paginate(10));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'   => ['nullable', 'string', 'max:150'],
            'type'    => ['required', 'in:conseil,actualite,question'],
            'content' => ['required', 'string', 'max:5000'],
            'image'   => ['nullable', 'image', 'max:4096'],
        ]);

        $imageUrl = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('publications', 'public');
            $imageUrl = '/storage/' . $path; // مسار نسبي، الـ frontend كيزيد ليه العنوان
        }

        $publication = Publication::create([
            'user_id'   => $request->user()->id,
            'title'     => $data['title'] ?? null,
            'type'      => $data['type'],
            'content'   => $data['content'],
            'image_url' => $imageUrl,
        ]);

        return response()->json($publication->load('user:id,name,role'), 201);
    }

    public function destroy(Request $request, Publication $publication): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->role === 'admin' || $publication->user_id === $user->id, 403);

        if ($publication->image_url && Str::startsWith($publication->image_url, '/storage/')) {
            Storage::disk('public')->delete(Str::after($publication->image_url, '/storage/'));
        }

        $publication->delete();

        return response()->json(['message' => 'Publication supprimée.']);
    }
}