<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\CmsContentFormatter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use LaraZeus\Sky\Models\Faq;
use LaraZeus\Sky\Models\Library;
use LaraZeus\Sky\Models\Navigation;
use LaraZeus\Sky\Models\Post;
use LaraZeus\Sky\Models\Tag;

class CmsController extends Controller
{
    public function __construct(
        protected CmsContentFormatter $formatter
    ) {}

    public function health(): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'app' => config('app.name'),
            'locale' => $this->formatter->locale(),
            'fallback_locale' => $this->formatter->fallbackLocale(),
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    public function sync(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $posts = Post::published()
            ->with(['author', 'tags', 'media'])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Post $post) => $this->formatter->formatPost($post, $locale))
            ->values();

        $pages = Post::page()
            ->where('status', 'publish')
            ->where(function ($q) {
                $q->whereNull('published_at')
                    ->orWhereDate('published_at', '<=', now());
            })
            ->with(['author', 'tags', 'media', 'parent'])
            ->orderBy('ordering')
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (Post $page) => $this->formatter->formatPage($page, $locale))
            ->values();

        $tags = Tag::query()
            ->withCount('postsPublished')
            ->orderBy('order_column')
            ->orderBy('id')
            ->get()
            ->map(fn (Tag $tag) => $this->formatter->formatTag($tag, $locale))
            ->values();

        $faqs = Faq::query()
            ->with('tags')
            ->orderBy('id')
            ->get()
            ->map(fn (Faq $faq) => $this->formatter->formatFaq($faq, $locale))
            ->values();

        $libraries = Library::query()
            ->with(['tags', 'media'])
            ->orderByDesc('id')
            ->get()
            ->map(fn (Library $library) => $this->formatter->formatLibrary($library, $locale))
            ->values();

        $navigations = Navigation::query()
            ->orderBy('id')
            ->get()
            ->map(fn (Navigation $nav) => $this->formatter->formatNavigation($nav, $locale))
            ->values();

        return response()->json([
            'data' => [
                'posts' => $posts,
                'pages' => $pages,
                'tags' => $tags,
                'faqs' => $faqs,
                'libraries' => $libraries,
                'navigations' => $navigations,
            ],
            'meta' => [
                'counts' => [
                    'posts' => $posts->count(),
                    'pages' => $pages->count(),
                    'tags' => $tags->count(),
                    'faqs' => $faqs->count(),
                    'libraries' => $libraries->count(),
                    'navigations' => $navigations->count(),
                ],
                'locale' => $locale,
                'fallback_locale' => $this->formatter->fallbackLocale(),
                'generated_at' => now()->toIso8601String(),
            ],
        ]);
    }

    public function posts(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $query = Post::published()
            ->with(['author', 'tags', 'media'])
            ->orderByDesc('published_at')
            ->orderByDesc('id');

        if ($category = $request->query('category')) {
            $query->whereHas('tags', function ($q) use ($category, $locale) {
                $fallback = $this->formatter->fallbackLocale();
                $q->where('type', 'category')
                    ->where(function ($slugQ) use ($category, $locale, $fallback) {
                        $slugQ->where("slug->{$locale}", $category)
                            ->orWhere("slug->{$fallback}", $category);
                    });
            });
        }

        if ($tag = $request->query('tag')) {
            $query->whereHas('tags', function ($q) use ($tag, $locale) {
                $fallback = $this->formatter->fallbackLocale();
                $q->where(function ($slugQ) use ($tag, $locale, $fallback) {
                    $slugQ->where("slug->{$locale}", $tag)
                        ->orWhere("slug->{$fallback}", $tag);
                });
            });
        }

        if ($search = $request->query('search')) {
            $query->search((string) $search);
        }

        $posts = $query->get();

        return response()->json([
            'data' => $posts->map(fn (Post $post) => $this->formatter->formatPost($post, $locale))->values(),
            'meta' => $this->meta($posts->count(), $locale),
        ]);
    }

    public function post(Request $request, string $slug): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $post = Post::published()
            ->with(['author', 'tags', 'media'])
            ->where('slug', $slug)
            ->first();

        if (! $post) {
            return response()->json(['message' => 'Post not found.'], 404);
        }

        return response()->json([
            'data' => $this->formatter->formatPost($post, $locale),
            'meta' => $this->meta(1, $locale),
        ]);
    }

    public function pages(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $pages = Post::page()
            ->where('status', 'publish')
            ->where(function ($q) {
                $q->whereNull('published_at')
                    ->orWhereDate('published_at', '<=', now());
            })
            ->with(['author', 'tags', 'media', 'parent'])
            ->orderBy('ordering')
            ->orderByDesc('published_at')
            ->get();

        return response()->json([
            'data' => $pages->map(fn (Post $page) => $this->formatter->formatPage($page, $locale))->values(),
            'meta' => $this->meta($pages->count(), $locale),
        ]);
    }

    public function page(Request $request, string $slug): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $page = Post::page()
            ->where('status', 'publish')
            ->where(function ($q) {
                $q->whereNull('published_at')
                    ->orWhereDate('published_at', '<=', now());
            })
            ->with(['author', 'tags', 'media', 'parent'])
            ->where('slug', $slug)
            ->first();

        if (! $page) {
            return response()->json(['message' => 'Page not found.'], 404);
        }

        return response()->json([
            'data' => $this->formatter->formatPage($page, $locale),
            'meta' => $this->meta(1, $locale),
        ]);
    }

    public function tags(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $query = Tag::query()
            ->withCount('postsPublished')
            ->orderBy('order_column')
            ->orderBy('id');

        if ($type = $request->query('type')) {
            $query->where('type', (string) $type);
        }

        $tags = $query->get();

        return response()->json([
            'data' => $tags->map(fn (Tag $tag) => $this->formatter->formatTag($tag, $locale))->values(),
            'meta' => $this->meta($tags->count(), $locale),
        ]);
    }

    public function faqs(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $faqs = Faq::query()
            ->with('tags')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $faqs->map(fn (Faq $faq) => $this->formatter->formatFaq($faq, $locale))->values(),
            'meta' => $this->meta($faqs->count(), $locale),
        ]);
    }

    public function libraries(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $libraries = Library::query()
            ->with(['tags', 'media'])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'data' => $libraries->map(fn (Library $library) => $this->formatter->formatLibrary($library, $locale))->values(),
            'meta' => $this->meta($libraries->count(), $locale),
        ]);
    }

    public function navigations(Request $request): JsonResponse
    {
        $locale = $this->formatter->locale($request->query('locale'));

        $navigations = Navigation::query()
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $navigations->map(fn (Navigation $nav) => $this->formatter->formatNavigation($nav, $locale))->values(),
            'meta' => $this->meta($navigations->count(), $locale),
        ]);
    }

    protected function meta(int $total, string $locale): array
    {
        return [
            'total' => $total,
            'locale' => $locale,
            'fallback_locale' => $this->formatter->fallbackLocale(),
            'generated_at' => now()->toIso8601String(),
        ];
    }
}
