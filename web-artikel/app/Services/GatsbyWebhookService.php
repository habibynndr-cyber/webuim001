<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GatsbyWebhookService
{
    protected bool $scheduled = false;

    /** @var array<int, array{model: string, event: string, id: mixed}> */
    protected array $pendingEvents = [];

    public function queueTrigger(string $model, string $event, mixed $id = null): void
    {
        $url = config('cms.gatsby_webhook_url');
        if (! is_string($url) || trim($url) === '') {
            return;
        }

        // Skip automatic webhook firing during artisan migrate/seed commands.
        if (app()->runningInConsole() && ! app()->runningUnitTests()) {
            return;
        }

        $this->pendingEvents[] = [
            'model' => $model,
            'event' => $event,
            'id' => $id,
        ];

        if (! $this->scheduled) {
            $this->scheduled = true;
            app()->terminating(function () {
                $events = $this->pendingEvents;
                $this->pendingEvents = [];
                $this->scheduled = false;
                $this->send($events);
            });
        }
    }

    /**
     * @param  array<int, array{model: string, event: string, id: mixed}>  $events
     */
    public function send(array $events = []): bool
    {
        $url = config('cms.gatsby_webhook_url');
        if (! is_string($url) || trim($url) === '') {
            return false;
        }

        $headers = [
            'Accept' => 'application/json',
        ];

        $secret = config('cms.gatsby_webhook_secret');
        if (is_string($secret) && trim($secret) !== '') {
            $headers['X-Webhook-Secret'] = $secret;
        }

        try {
            $response = Http::timeout((int) config('cms.webhook_timeout', 5))
                ->withHeaders($headers)
                ->post($url, [
                    'source' => 'web-artikel',
                    'triggered_at' => now()->toIso8601String(),
                    'events' => $events,
                ]);

            if (! $response->successful()) {
                Log::warning('Gatsby webhook returned non-success status.', [
                    'url' => $url,
                    'status' => $response->status(),
                ]);

                return false;
            }

            return true;
        } catch (\Throwable $e) {
            Log::warning('Failed to trigger Gatsby webhook (Gatsby may be offline).', [
                'url' => $url,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }
}
