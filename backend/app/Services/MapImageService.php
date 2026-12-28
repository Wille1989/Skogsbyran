<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

use Symfony\Component\Process\Exception\ProcessTimedOutException;
use Symfony\Component\Process\Process;

final class MapImageService
{
    public function generate(string $designation): string
    {
        // Begränsa minnesåtgången till en webbläsare åt gången.
        $lock = Cache::lock('admin-map-images', 110);

        if (! $lock->get()) {
            abort(429, 'En karta skapas redan. Försök igen om en stund.');
        }

        try {
            // Låt processens tidsgräns löpa ut innan PHP avslutar anropet.
            set_time_limit(105);
            $process = new Process(['node', resource_path('minkarta/kartbilder.cjs'), $designation]);
            $process->setTimeout(100);
            $process->run();

            if ($process->getExitCode() === 2) {
                throw ValidationException::withMessages([
                    'designation' => 'Kunde inte bekräfta en exakt träff. Kontrollera kommun och fastighetsbeteckning.',
                ]);
            }

            if (! $process->isSuccessful() || ! json_validate($process->getOutput())) {
                Log::warning('Kartbilder kunde inte skapas', [
                    'error' => mb_substr($process->getErrorOutput(), 0, 500),
                ]);
                abort(502, 'Kartan kunde inte hämtas från Min karta. Försök igen senare.');
            }

            return $process->getOutput();
        } catch (ProcessTimedOutException) {
            abort(504, 'Det tog för lång tid att hämta kartan. Försök igen.');
        } finally {
            $lock->release();
        }
    }
}
