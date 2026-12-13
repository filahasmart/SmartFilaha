<?php

namespace App\Http\Controllers;

use App\Models\ChatbotConversation;
use App\Services\GroqChatService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class ChatbotController extends Controller
{
    private function cleanExpiredConversations(): void
    {
        $hours = (int) env('CHAT_HISTORY_TTL_HOURS', 24);

        ChatbotConversation::where(
            'updated_at',
            '<',
            now()->subHours($hours)
        )->delete();
    }

    public function index(Request $request)
    {
        $this->cleanExpiredConversations();

        return ChatbotConversation::where('user_id', $request->user()->id)
            ->with(['messages' => function ($query) {
                $query->latest()->limit(1);
            }])
            ->orderByDesc('updated_at')
            ->get()
            ->map(fn ($conversation) => [
                'id' => $conversation->id,
                'title' => $conversation->title,
                'updated_at' => $conversation->updated_at,
                'last_message' => $conversation->messages->first()?->content,
            ]);
    }

    public function store(Request $request)
    {
        $this->cleanExpiredConversations();

        $conversation = ChatbotConversation::create([
            'user_id' => $request->user()->id,
            'title' => 'Nouvelle conversation',
        ]);

        return response()->json($conversation, 201);
    }

    public function show(Request $request, ChatbotConversation $conversation)
    {
        $this->cleanExpiredConversations();

        abort_unless(
            $conversation->user_id === $request->user()->id,
            404
        );

        return response()->json([
            'id' => $conversation->id,
            'title' => $conversation->title,
            'messages' => $conversation->messages()
                ->orderBy('created_at')
                ->get(['id', 'role', 'content', 'created_at']),
        ]);
    }

    public function send(
        Request $request,
        ChatbotConversation $conversation,
        GroqChatService $groq
    ) {
        $this->cleanExpiredConversations();

        abort_unless(
            $conversation->user_id === $request->user()->id,
            404
        );

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:10000'],
        ]);

        $userMessage = trim($validated['message']);

        try {
            $answer = DB::transaction(function () use (
                $conversation,
                $userMessage,
                $groq
            ) {
                $conversation->messages()->create([
                    'role' => 'user',
                    'content' => $userMessage,
                ]);

                $history = $conversation->messages()
                    ->orderByDesc('id')
                    ->limit(12)
                    ->get()
                    ->reverse()
                    ->map(fn ($message) => [
                        'role' => $message->role,
                        'content' => $message->content,
                    ])
                    ->values()
                    ->all();

                $reply = $groq->reply($history);

                $conversation->messages()->create([
                    'role' => 'assistant',
                    'content' => $reply,
                ]);

                if ($conversation->messages()->count() <= 2) {
                    $conversation->update([
                        'title' => Str::limit($userMessage, 50),
                    ]);
                }

                $conversation->touch();

                return $reply;
            });

            return response()->json([
                'success' => true,
                'reply' => $answer,
            ]);

        } catch (Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Le chatbot est momentanément indisponible. Réessaie dans quelques instants.',
            ], 503);
        }
    }

    public function destroy(Request $request, ChatbotConversation $conversation)
    {
        abort_unless(
            $conversation->user_id === $request->user()->id,
            404
        );

        $conversation->delete();

        return response()->json([
            'message' => 'Conversation supprimée.',
        ]);
    }
}
