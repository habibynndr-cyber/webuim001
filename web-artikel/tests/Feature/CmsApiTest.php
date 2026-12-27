<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\GatsbyWebhookService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use LaraZeus\Sky\Models\Faq;
use LaraZeus\Sky\Models\Library;
use LaraZeus\Sky\Models\Navigation;
use LaraZeus\Sky\Models\Post;
use LaraZeus\Sky\Models\Tag;
use Tests\TestCase;

class CmsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_cms_endpoints_return_published_content_with_locale_fallback(): void
    {
        config()->set('cms.api_key', null);
        config()->set('cms.locale', 'id');
        config()->set('cms.fallback_locale', 'en');

        $author = User::factory()->create(['name' => 'Editor Utama']);

        $category = Tag::create([
            'name' => ['id' => 'Teknologi', 'en' => 'Technology'],
            'type' => 'category',
        ]);

        // Published post (only English title -> should fallback to en)
        $publishedPost = Post::create([
            'user_id' => $author->id,
            'title' => ['en' => 'Published English Post'],
            'slug' => 'published-english-post',
            'description' => ['en' => 'Fallback description'],
            'content' => ['en' => '<p>Hello world</p>'],
            'post_type' => 'post',
            'status' => 'publish',
            'published_at' => now()->subDay(),
        ]);
        $publishedPost->syncTagsWithType([$category], 'category');

        // Draft post -> must NOT be exposed
        Post::create([
            'user_id' => $author->id,
            'title' => ['id' => 'Draf Rahasia'],
            'slug' => 'draf-rahasia',
            'description' => ['id' => 'Draf'],
            'content' => ['id' => '<p>Rahasia</p>'],
            'post_type' => 'post',
            'status' => 'draft',
            'published_at' => now()->subDay(),
        ]);

        // Published page (Indonesian)
        Post::create([
            'user_id' => $author->id,
            'title' => ['id' => 'Tentang Kami'],
            'slug' => 'tentang-kami',
            'description' => ['id' => 'Deskripsi tentang kami'],
            'content' => ['id' => '<p>Profil situs</p>'],
            'post_type' => 'page',
            'status' => 'publish',
            'published_at' => now()->subDay(),
        ]);

        Faq::create([
            'question' => ['id' => 'Apa ini?'],
            'answer' => ['id' => 'Ini adalah portal artikel.'],
        ]);

        Library::create([
            'slug' => 'panduan-pdf',
            'title' => ['id' => 'Panduan PDF'],
            'description' => ['id' => 'Dokumen panduan'],
            'type' => 'FILE',
            'file_path' => 'https://example.com/panduan.pdf',
        ]);

        Navigation::create([
            'name' => 'Utama',
            'handle' => 'home-nav',
            'items' => [
                'item-1' => [
                    'label' => 'Artikel',
                    'type' => 'app_link',
                    'data' => ['app_code' => 'blog'],
                    'children' => [],
                ],
            ],
        ]);

        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok');

        $this->getJson('/api/v1/posts')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'published-english-post')
            ->assertJsonPath('data.0.title', 'Published English Post')
            ->assertJsonPath('data.0.categories.0.name', 'Teknologi');

        $this->getJson('/api/v1/posts/draf-rahasia')
            ->assertNotFound();

        $this->getJson('/api/v1/pages')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'tentang-kami')
            ->assertJsonPath('data.0.title', 'Tentang Kami');

        $this->getJson('/api/v1/tags')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Teknologi')
            ->assertJsonPath('data.0.posts_count', 1);

        $this->getJson('/api/v1/faqs')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.question', 'Apa ini?');

        $this->getJson('/api/v1/libraries')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'panduan-pdf');

        $this->getJson('/api/v1/navigations')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.handle', 'home-nav')
            ->assertJsonPath('data.0.items.0.url', '/artikel');

        $this->getJson('/api/v1/sync')
            ->assertOk()
            ->assertJsonCount(1, 'data.posts')
            ->assertJsonCount(1, 'data.pages')
            ->assertJsonCount(1, 'data.tags')
            ->assertJsonCount(1, 'data.faqs')
            ->assertJsonCount(1, 'data.libraries')
            ->assertJsonCount(1, 'data.navigations');
    }

    public function test_optional_api_key_protects_cms_endpoints_when_configured(): void
    {
        config()->set('cms.api_key', 'secret-test-key');

        $this->getJson('/api/v1/health')
            ->assertUnauthorized();

        $this->withHeader('X-API-Key', 'wrong-key')
            ->getJson('/api/v1/health')
            ->assertUnauthorized();

        $this->withHeader('X-API-Key', 'secret-test-key')
            ->getJson('/api/v1/health')
            ->assertOk();

        $this->withToken('secret-test-key')
            ->getJson('/api/v1/health')
            ->assertOk();
    }

    public function test_gatsby_webhook_service_posts_with_secret_header(): void
    {
        Http::fake([
            'http://127.0.0.1:8001/__refresh' => Http::response(['ok' => true], 200),
        ]);

        config()->set('cms.gatsby_webhook_url', 'http://127.0.0.1:8001/__refresh');
        config()->set('cms.gatsby_webhook_secret', 'my-webhook-secret');

        $service = app(GatsbyWebhookService::class);
        $sent = $service->send([
            ['model' => 'Post', 'event' => 'saved', 'id' => 1],
        ]);

        $this->assertTrue($sent);

        Http::assertSent(function ($request) {
            return $request->url() === 'http://127.0.0.1:8001/__refresh'
                && $request->hasHeader('X-Webhook-Secret', 'my-webhook-secret')
                && $request['source'] === 'web-artikel';
        });
    }

    public function test_navigation_auto_populates_category_dropdown_and_resolves_numeric_ids(): void
    {
        config()->set('cms.api_key', null);
        config()->set('cms.locale', 'id');

        $author = User::factory()->create();

        $catB = Tag::create(['name' => ['id' => 'Fikih'], 'type' => 'category']);
        $catA = Tag::create(['name' => ['id' => 'Aqidah'], 'type' => 'category']);
        Tag::create(['name' => ['id' => 'Bukan Kategori'], 'type' => 'tag']);

        $page = Post::create([
            'user_id' => $author->id,
            'title' => ['id' => 'Profil'],
            'slug' => 'profil',
            'content' => ['id' => '<p>Profil</p>'],
            'post_type' => 'page',
            'status' => 'publish',
            'published_at' => now()->subDay(),
        ]);

        Navigation::create([
            'name' => 'Navigasi Utama',
            'handle' => 'home-nav',
            'items' => [
                'item-home' => [
                    'label' => 'Beranda',
                    'type' => 'app_link',
                    'data' => ['app_code' => 'home'],
                    'children' => [],
                ],
                'item-cat-auto' => [
                    'label' => 'Kategori',
                    'type' => 'category_dropdown',
                    'data' => ['sort' => 'name'],
                    'children' => [],
                ],
                'item-cat-single' => [
                    'label' => 'Fikih',
                    'type' => 'category_link',
                    'data' => ['category_id' => (string) $catB->id],
                    'children' => [],
                ],
                'item-page' => [
                    'label' => 'Profil',
                    'type' => 'page_link',
                    'data' => ['page_id' => (string) $page->id],
                    'children' => [],
                ],
            ],
        ]);

        $this->getJson('/api/v1/navigations')
            ->assertOk()
            ->assertJsonPath('data.0.items.0.url', '/')
            ->assertJsonPath('data.0.items.1.label', 'Kategori')
            ->assertJsonCount(2, 'data.0.items.1.children')
            ->assertJsonPath('data.0.items.1.children.0.label', 'Aqidah')
            ->assertJsonPath('data.0.items.1.children.0.url', '/kategori/' . $catA->slug)
            ->assertJsonPath('data.0.items.1.children.1.label', 'Fikih')
            ->assertJsonPath('data.0.items.1.children.1.url', '/kategori/' . $catB->slug)
            ->assertJsonPath('data.0.items.2.url', '/kategori/' . $catB->slug)
            ->assertJsonPath('data.0.items.3.url', '/halaman/profil');
    }
}
