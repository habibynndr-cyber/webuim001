<?php

namespace App\Observers;

use App\Services\GatsbyWebhookService;
use Illuminate\Database\Eloquent\Model;

class GatsbyRebuildObserver
{
    public function __construct(
        protected GatsbyWebhookService $webhook
    ) {}

    public function saved(Model $model): void
    {
        $this->webhook->queueTrigger(class_basename($model), 'saved', $model->getKey());
    }

    public function deleted(Model $model): void
    {
        $this->webhook->queueTrigger(class_basename($model), 'deleted', $model->getKey());
    }

    public function restored(Model $model): void
    {
        $this->webhook->queueTrigger(class_basename($model), 'restored', $model->getKey());
    }
}
