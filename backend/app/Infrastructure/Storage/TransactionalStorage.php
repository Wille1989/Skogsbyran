<?php

declare(strict_types=1);

namespace App\Infrastructure\Storage;

use Illuminate\Support\Facades\DB;

use RuntimeException;
use Throwable;

final class TransactionalStorage
{
    public function __construct(private readonly ObjectStorage $storage)
    {
    }

    /** Upload only to a newly generated key, so rollback never removes an existing file. */
    public function upload(string $disk, string $key, string $path): void
    {
        $stream = fopen($path, 'rb');

        if ($stream === false) {
            throw new RuntimeException('Unable to open file for upload.');
        }

        try {
            $this->cleanUpOnRollback($disk, $key);
            $this->storage->putStream($disk, $key, $stream);
        } finally {
            fclose($stream);
        }
    }

    private function cleanUpOnRollback(string $disk, string $key): void
    {
        $cleanup = function () use ($disk, $key): void {
            static $removed = false;

            if ($removed) {
                return;
            }

            try {
                $this->storage->delete($disk, $key);
                $removed = true;
            } catch (Throwable $exception) {
                report($exception);
                rescue(fn () => $this->enqueue($disk, [$key]));
            }
        };

        // Laravel drops a committed savepoint's rollback callbacks. The parent can still fail.
        $transactions = app('db.transactions')->callbackApplicableTransactions();

        foreach ($transactions as $transaction) {
            if ($transaction->connection === DB::connection()->getName()) {
                $transaction->addCallbackForRollback($cleanup);
            }
        }
    }

    /** @param list<string> $keys */
    public function deleteAfterCommit(string $disk, array $keys): void
    {
        if ($keys === []) {
            return;
        }

        // Persist the work with the database change so a failed request cannot lose it.
        $this->enqueue($disk, $keys);
        DB::afterCommit(fn () => $this->remove($disk, $keys));
    }

    /** @param list<string> $keys */
    private function enqueue(string $disk, array $keys): void
    {
        DB::table('pending_file_deletions')->insert(array_map(
            static fn (string $key): array => ['disk' => $disk, 'storage_key' => $key],
            $keys
        ));
    }

    /** @param list<string> $keys */
    private function remove(string $disk, array $keys): void
    {
        try {
            $this->storage->delete($disk, $keys);

            DB::table('pending_file_deletions')->where('disk', $disk)->whereIn('storage_key', $keys)->delete();
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    public function retry(): void
    {
        // Retry individually so one unavailable file cannot block the rest of a batch.
        $pending = DB::table('pending_file_deletions')
            ->where('created_at', '<=', now()->subMinutes(5))
            ->lazyById();

        foreach ($pending as $file) {
            $this->remove($file->disk, [$file->storage_key]);
        }
    }
}
