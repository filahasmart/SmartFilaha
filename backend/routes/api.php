<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\DiseaseController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\PublicationController;
use App\Http\Controllers\ChatbotController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/diseases/options', [DiseaseController::class, 'options']);

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/for-disease', [ProductController::class, 'forDisease']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::delete('/products/{product}', [ProductController::class, 'destroy']);

    Route::get('/publications', [PublicationController::class, 'index']);
    Route::post('/publications', [PublicationController::class, 'store']);
    Route::delete('/publications/{publication}', [PublicationController::class, 'destroy']);

    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}/messages', [ConversationController::class, 'messages']);
    Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'send']);

    // AI Chatbot - مستقل عن Messages
    Route::get('/chatbot/conversations', [ChatbotController::class, 'index']);
    Route::post('/chatbot/conversations', [ChatbotController::class, 'store']);
    Route::get('/chatbot/conversations/{conversation}', [ChatbotController::class, 'show']);
    Route::post('/chatbot/conversations/{conversation}/messages', [ChatbotController::class, 'send']);
    Route::delete('/chatbot/conversations/{conversation}', [ChatbotController::class, 'destroy']);
});