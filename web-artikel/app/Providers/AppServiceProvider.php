<?php

namespace App\Providers;

use App\Observers\GatsbyRebuildObserver;
use App\Services\GatsbyWebhookService;
use Filament\Facades\Filament;
use Filament\Forms\Components\Select;
use Illuminate\Support\ServiceProvider;
use LaraZeus\Sky\Models\Faq;
use LaraZeus\Sky\Models\Library;
use LaraZeus\Sky\Models\Navigation;
use LaraZeus\Sky\Models\Post;
use LaraZeus\Sky\Models\Tag;
use LaraZeus\Sky\SkyPlugin;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(GatsbyWebhookService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        foreach ([Post::class, Tag::class, Faq::class, Library::class, Navigation::class] as $modelClass) {
            if (class_exists($modelClass)) {
                $modelClass::observe(GatsbyRebuildObserver::class);
            }
        }

        Filament::serving(function () {
            SkyPlugin::get()
                ->itemType(
                    __('App link'),
                    [
                        Select::make('app_code')
                            ->label(__('Select App'))
                            ->options([
                                'blog' => __('Blog homepage'),
                                'contact' => __('Contact us page'),
                                'faq' => __('Faq page'),
                                'libraries' => __('Libraries page'),
                                'forms' => __('Forms page'),
                            ]),
                    ],
                    'app_link'
                );
        });
    }
}
