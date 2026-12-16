<?php

return [
    'api_key' => env('CMS_API_KEY'),

    'locale' => env('APP_LOCALE', 'id'),

    'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),

    'gatsby_webhook_url' => env('GATSBY_WEBHOOK_URL'),

    'gatsby_webhook_secret' => env('GATSBY_WEBHOOK_SECRET'),

    'webhook_timeout' => (int) env('GATSBY_WEBHOOK_TIMEOUT', 5),
];
