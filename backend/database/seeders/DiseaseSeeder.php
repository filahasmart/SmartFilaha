<?php

namespace Database\Seeders;

use App\Models\Disease;
use Illuminate\Database\Seeder;

class DiseaseSeeder extends Seeder
{
    public function run(): void
    {
        $path = base_path('../ia-service/model/class_names_v2.json');

        if (! file_exists($path)) {
            $this->command->error("Fichier introuvable : $path");
            return;
        }

        $classes = array_values(json_decode(file_get_contents($path), true) ?? []);

        foreach ($classes as $key) {
            [$crop, $problem] = array_pad(explode('___', $key, 2), 2, null);
            $isHealthy = $problem !== null && strtolower(trim($problem)) === 'healthy';

            Disease::updateOrCreate(
                ['disease_key' => $key],
                [
                    'crop_key'    => $this->slug($crop),
                    'problem_key' => ($isHealthy || $problem === null) ? null : $this->slug($problem),
                    'is_healthy'  => $isHealthy,
                    'name_en'     => $this->pretty($crop)
                        . ($isHealthy ? ' - Healthy' : ' - ' . $this->pretty($problem)),
                ]
            );
        }

        $this->command->info(count($classes) . ' maladies importées.');
    }

    private function slug(string $text): string
    {
        $text = preg_replace('/\(.*?\)/', '', $text);
        $text = strtolower($text);
        $text = preg_replace('/[^a-z0-9]+/', '_', $text);

        return trim($text, '_');
    }

    private function pretty(?string $text): string
    {
        return trim(str_replace('_', ' ', (string) $text));
    }
}