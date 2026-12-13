<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function register(array $data): array
    {
        $isAdvisor = $data['role'] === 'conseiller';

        $user = User::create([
            'name'        => $data['name'],
            'email'       => $data['email'],
            'password'    => $data['password'], // الـ cast 'hashed' كيشفرو بوحدو
            'role'        => $data['role'],
            'language'    => $data['language'] ?? 'fr',
            'is_approved' => ! $isAdvisor, // المستشار كيتسنى موافقة admin
        ]);

        // المستشار ما كياخدش token حتى يوافق عليه admin
        $token = $isAdvisor ? null : $user->createToken('auth')->plainTextToken;

        return [$user, $token];
    }

    public function login(string $email, string $password): array
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email ou mot de passe incorrect.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Compte désactivé.'],
            ]);
        }

        if ($user->role === 'conseiller' && ! $user->is_approved) {
            throw ValidationException::withMessages([
                'email' => ['Votre compte conseiller est en attente de validation.'],
            ]);
        }

        return [$user, $user->createToken('auth')->plainTextToken];
    }
}