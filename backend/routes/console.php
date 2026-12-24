<?php

use App\Infrastructure\Storage\TransactionalStorage;
use App\Services\PropertyService;

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('properties:apply-schedules')->everyMinute()->withoutOverlapping();

Schedule::call(fn () => app(PropertyService::class)->retryDeletions())
    ->name('properties:retry-deletions')
    ->everyFiveMinutes()
    ->withoutOverlapping();

Schedule::call(fn () => app(TransactionalStorage::class)->retry())
    ->name('storage:retry-deletions')
    ->everyFiveMinutes()
    ->withoutOverlapping();
