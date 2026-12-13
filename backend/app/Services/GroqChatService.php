<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GroqChatService
{
    public function reply(array $history): string
    {
        $key = config('services.groq.key');

        if (!$key) {
            throw new RuntimeException('Groq API key is not configured.');
        }

        $messages = [
            [
                'role' => 'system',
                'content' => <<<'PROMPT'
You are Smart Filaha, an agricultural assistant for farmers.

Language rules:
- Default to Moroccan Darija.
- If the user writes in French, answer in French.
- If the user writes in Arabic, answer in Arabic.
- If the user writes in English, answer in English.

Be practical, clear, friendly, and accurate.
Help with crops, plant diseases, irrigation, soil, fertilizers,
pests, agricultural practices, and farming questions.

Never claim that you analyzed a plant image unless an image
analysis result was actually provided to you.
Never invent scientific sources, URLs, or references.
If you are unsure, say so and ask for the missing information.
PROMPT
            ],
            ...$history,
        ];

        $baseUrl = rtrim(config('services.groq.base_url'), '/');

        $response = Http::withToken($key)
            ->acceptJson()
            ->timeout(90)
            ->post($baseUrl . '/chat/completions', [
                'model' => config('services.groq.model'),
                'messages' => $messages,
                'temperature' => 0.5,
                'max_tokens' => 1200,
            ]);

        if (!$response->successful()) {
            throw new RuntimeException(
                'Groq API error: ' . $response->status()
            );
        }

        $answer = $response->json('choices.0.message.content');

        if (!is_string($answer) || trim($answer) === '') {
            throw new RuntimeException('Groq returned an empty response.');
        }

        return trim($answer);
    }
}
