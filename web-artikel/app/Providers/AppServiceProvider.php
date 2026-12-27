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
            if (! app('filament')->hasPlugin('zeus-sky')) {
                return;
            }

            SkyPlugin::get()
                ->itemType(
                    'Halaman Utama Situs',
                    [
                        Select::make('app_code')
                            ->label('Pilih Halaman')
                            ->options([
                                'home' => 'Beranda (/)',
                                'blog' => 'Daftar Artikel (/artikel)',
                                'faq' => 'FAQ (/faq)',
                                'libraries' => 'Library (/library)',
                            ])
                            ->required(),
                    ],
                    'app_link'
                )
                ->itemType(
                    'Dropdown Kategori (Otomatis dari Tags)',
                    [
                        Select::make('sort')
                            ->label('Urutan Kategori')
                            ->options([
                                'name' => 'Berdasarkan Nama (A-Z)',
                                'order' => 'Berdasarkan Urutan di CMS',
                            ])
                            ->default('name')
                            ->selectablePlaceholder(false)
                            ->helperText('Otomatis mengambil seluruh kategori (Tags bertipe Category) sebagai submenu dropdown di navbar.'),
                    ],
                    'category_dropdown'
                )
                ->itemType(
                    'Kategori Tertentu',
                    [
                        Select::make('category_id')
                            ->label('Pilih Kategori')
                            ->searchable()
                            ->options(fn () => Tag::query()
                                ->where('type', 'category')
                                ->orderBy('order_column')
                                ->orderBy('id')
                                ->get()
                                ->mapWithKeys(fn (Tag $tag) => [
                                    $tag->slug => $tag->name,
                                ])
                                ->all())
                            ->required(),
                    ],
                    'category_link'
                );
        });
    }
}
