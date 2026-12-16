<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use LaraZeus\Sky\Models\Navigation;
use LaraZeus\Sky\Models\Post;

class CmsSetupSeeder extends Seeder
{
    public function run(): void
    {
        // Pastikan admin utama memiliki role super_admin untuk akses penuh Filament.
        $admin = User::query()->where('email', 'info@larazeus.com')->first();
        if ($admin && method_exists($admin, 'assignRole') && ! $admin->hasRole('super_admin')) {
            $admin->assignRole('super_admin');
        }

        // Contoh halaman statis (Page) berbahasa Indonesia agar /halaman/tentang-kami langsung tersedia.
        Post::query()->firstOrCreate(
            ['slug' => 'tentang-kami', 'post_type' => 'page'],
            [
                'user_id' => $admin?->id ?? 1,
                'title' => [
                    'id' => 'Tentang Kami',
                    'en' => 'About Us',
                ],
                'description' => [
                    'id' => 'Profil singkat portal artikel yang dikelola melalui Lara Zeus CMS dan disajikan secara statis dengan Gatsby.',
                    'en' => 'Brief profile of the article portal managed with Lara Zeus CMS and served statically via Gatsby.',
                ],
                'content' => [
                    'id' => '<h2>Portal Artikel Headless CMS</h2><p>Situs ini menggunakan <strong>Laravel + Lara Zeus Sky</strong> sebagai sistem manajemen konten (CMS) dan <strong>Gatsby 5 + Bootstrap 5</strong> sebagai frontend statis yang cepat dan ramah SEO.</p><p>Anda dapat menyunting halaman ini atau menambah halaman statis baru langsung dari panel admin Filament di <code>/admin</code>.</p>',
                    'en' => '<h2>Headless CMS Article Portal</h2><p>This site uses <strong>Laravel + Lara Zeus Sky</strong> as the content management system and <strong>Gatsby 5 + Bootstrap 5</strong> as a fast, SEO-friendly static frontend.</p>',
                ],
                'status' => 'publish',
                'published_at' => now(),
                'ordering' => 1,
            ]
        );

        // Contoh navigasi default (home-nav) agar Navbar dinamis di Gatsby langsung tampil.
        Navigation::query()->firstOrCreate(
            ['handle' => 'home-nav'],
            [
                'name' => 'Navigasi Utama',
                'items' => [
                    'nav-artikel' => [
                        'label' => 'Artikel',
                        'type' => 'app_link',
                        'data' => ['app_code' => 'blog'],
                        'children' => [],
                    ],
                    'nav-tentang' => [
                        'label' => 'Tentang Kami',
                        'type' => 'page-link',
                        'data' => ['page_id' => 'tentang-kami'],
                        'children' => [],
                    ],
                    'nav-faq' => [
                        'label' => 'FAQ',
                        'type' => 'app_link',
                        'data' => ['app_code' => 'faq'],
                        'children' => [],
                    ],
                    'nav-library' => [
                        'label' => 'Library',
                        'type' => 'app_link',
                        'data' => ['app_code' => 'libraries'],
                        'children' => [],
                    ],
                ],
            ]
        );
    }
}
