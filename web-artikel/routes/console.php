<?php

use App\Services\GatsbyWebhookService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

Artisan::command('cms:trigger-webhook', function (GatsbyWebhookService $webhook) {
    $url = config('cms.gatsby_webhook_url');
    if (! is_string($url) || trim($url) === '') {
        $this->warn('GATSBY_WEBHOOK_URL belum dikonfigurasi pada .env.');

        return self::FAILURE;
    }

    $ok = $webhook->send([
        ['model' => 'Manual', 'event' => 'artisan', 'id' => null],
    ]);

    if ($ok) {
        $this->info("Webhook Gatsby berhasil dipicu ke {$url}");

        return self::SUCCESS;
    }

    $this->error("Gagal mengirim webhook ke {$url} (cek storage/logs/laravel.log).");

    return self::FAILURE;
})->purpose('Memicu webhook rebuild/refresh Gatsby secara manual');
