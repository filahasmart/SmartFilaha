<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    /** لائحة المحادثات ديالي (اللي فيها على الأقل ميساج) */
    public function index(Request $request): JsonResponse
    {
        $me = (int) $request->user()->id;

        $items = Conversation::with(['userOne:id,name,role', 'userTwo:id,name,role'])
            ->where(fn ($q) => $q->where('user_one_id', $me)->orWhere('user_two_id', $me))
            ->whereNotNull('last_message_at')
            ->orderByRaw('last_message_at desc nulls last')
            ->get()
            ->map(function (Conversation $c) use ($me) {
                $last = $c->messages()->latest('id')->first();

                return [
                    'id'              => $c->id,
                    'other'           => $c->otherUser($me),
                    'last_message'    => $last ? [
                        'body'       => $last->body,
                        'sender_id'  => $last->sender_id,
                        'created_at' => $last->created_at,
                    ] : null,
                    'last_message_at' => $c->last_message_at,
                    'unread'          => $c->messages()
                        ->where('sender_id', '!=', $me)
                        ->whereNull('read_at')
                        ->count(),
                ];
            })
            ->values();

        return response()->json($items);
    }

    /** نلقاو المحادثة مع شخص، ولا نصايبوها */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $me    = (int) $request->user()->id;
        $other = (int) $data['user_id'];

        abort_if($other === $me, 422, 'Vous ne pouvez pas vous écrire à vous-même.');

        [$a, $b] = $me < $other ? [$me, $other] : [$other, $me];

        $conversation = Conversation::firstOrCreate([
            'user_one_id' => $a,
            'user_two_id' => $b,
        ]);

        return response()->json(['id' => $conversation->id]);
    }

    /** الميساجات ديال محادثة (وكنعلمو اللي توصلو بـ "مقروء") */
    public function messages(Request $request, Conversation $conversation): JsonResponse
    {
        $me = (int) $request->user()->id;
        abort_unless($conversation->hasParticipant($me), 403);

        $conversation->messages()
            ->where('sender_id', '!=', $me)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $messages = $conversation->messages()
            ->with('product:id,name,price,image_url')
            ->latest('id')
            ->limit(200)
            ->get()
            ->reverse()
            ->values();

        $conversation->load(['userOne:id,name,role', 'userTwo:id,name,role']);

        return response()->json([
            'other'    => $conversation->otherUser($me),
            'messages' => $messages,
        ]);
    }

    public function send(Request $request, Conversation $conversation): JsonResponse
    {
        $me = (int) $request->user()->id;
        abort_unless($conversation->hasParticipant($me), 403);

        $data = $request->validate([
            'body'       => ['required', 'string', 'max:2000'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
        ]);

        $message = $conversation->messages()->create([
            'sender_id'  => $me,
            'product_id' => $data['product_id'] ?? null,
            'body'       => $data['body'],
        ]);

        $conversation->update(['last_message_at' => now()]);

        return response()->json($message->load('product:id,name,price,image_url'), 201);
    }
}