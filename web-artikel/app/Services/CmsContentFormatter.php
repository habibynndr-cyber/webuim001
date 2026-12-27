<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use LaraZeus\Sky\Models\Faq;
use LaraZeus\Sky\Models\Library;
use LaraZeus\Sky\Models\Navigation;
use LaraZeus\Sky\Models\Post;
use LaraZeus\Sky\Models\Tag;

class CmsContentFormatter
{
    public function locale(?string $requested = null): string
    {
        return $requested && trim($requested) !== ''
            ? trim($requested)
            : (string) config('cms.locale', 'id');
    }

    public function fallbackLocale(): string
    {
        return (string) config('cms.fallback_locale', 'en');
    }

    public function translate(Model $model, string $attribute, ?string $locale = null): string
    {
        $primary = $this->locale($locale);
        $fallback = $this->fallbackLocale();

        if (
            method_exists($model, 'isTranslatableAttribute')
            && $model->isTranslatableAttribute($attribute)
            && method_exists($model, 'getTranslation')
        ) {
            $value = $model->getTranslation($attribute, $primary, false);
            if (is_string($value) && trim($value) !== '') {
                return $value;
            }

            if ($fallback !== $primary) {
                $fallbackValue = $model->getTranslation($attribute, $fallback, false);
                if (is_string($fallbackValue) && trim($fallbackValue) !== '') {
                    return $fallbackValue;
                }
            }

            if (method_exists($model, 'getTranslations')) {
                $translations = $model->getTranslations($attribute);
                if (is_array($translations)) {
                    foreach ($translations as $candidate) {
                        if (is_string($candidate) && trim($candidate) !== '') {
                            return $candidate;
                        }
                    }
                }
            }
        }

        $raw = $model->getAttribute($attribute);

        return is_string($raw) ? $raw : '';
    }

    public function resolveMediaUrl(?string $path): ?string
    {
        if (! is_string($path) || trim($path) === '') {
            return null;
        }

        $trimmed = trim($path);
        if (Str::startsWith($trimmed, ['http://', 'https://', 'data:'])) {
            return $trimmed;
        }

        if (Str::startsWith($trimmed, '/')) {
            return url($trimmed);
        }

        if (Str::startsWith($trimmed, 'storage/')) {
            return asset($trimmed);
        }

        return asset('storage/' . ltrim($trimmed, '/'));
    }

    public function formatPost(Post $post, ?string $locale = null, bool $includeContent = true): array
    {
        $resolvedLocale = $this->locale($locale);
        $title = $this->translate($post, 'title', $resolvedLocale);
        $description = $this->translate($post, 'description', $resolvedLocale);
        $rawContent = $this->translate($post, 'content', $resolvedLocale);

        $contentHtml = '';
        if ($includeContent) {
            $editorClass = config('zeus-sky.editor');
            if (is_string($editorClass) && class_exists($editorClass) && method_exists($editorClass, 'render')) {
                $rendered = $editorClass::render($rawContent);
                $contentHtml = is_string($rendered) ? $rendered : $rawContent;
            } else {
                $contentHtml = $rawContent;
            }
        }

        $excerpt = $description !== ''
            ? $description
            : Str::limit(trim(strip_tags($contentHtml !== '' ? $contentHtml : $rawContent)), 180);

        $imageRaw = $post->image();
        $featuredImage = is_string($imageRaw) ? $this->resolveMediaUrl($imageRaw) : null;

        $allTags = $post->tags ?? collect();
        $categories = $allTags
            ->filter(fn ($tag) => ($tag->type ?? null) === 'category')
            ->values()
            ->map(fn ($tag) => $this->formatTagSummary($tag, $resolvedLocale))
            ->all();

        $tags = $allTags
            ->filter(fn ($tag) => ($tag->type ?? null) !== 'category')
            ->values()
            ->map(fn ($tag) => $this->formatTagSummary($tag, $resolvedLocale))
            ->all();

        $isSticky = $post->sticky_until !== null && $post->sticky_until->isFuture();

        return [
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $title,
            'description' => $description,
            'excerpt' => $excerpt,
            'content_html' => $contentHtml,
            'featured_image' => $featuredImage,
            'post_type' => $post->post_type,
            'status' => is_object($post->status) && property_exists($post->status, 'value')
                ? $post->status->value
                : (string) $post->status,
            'is_sticky' => $isSticky,
            'ordering' => (int) ($post->ordering ?? 0),
            'published_at' => $post->published_at?->toIso8601String(),
            'updated_at' => $post->updated_at?->toIso8601String(),
            'author' => $post->author ? [
                'id' => $post->author->id,
                'name' => $post->author->name,
            ] : null,
            'categories' => $categories,
            'tags' => $tags,
        ];
    }

    public function formatPage(Post $page, ?string $locale = null, bool $includeContent = true): array
    {
        $data = $this->formatPost($page, $locale, $includeContent);
        $data['parent_id'] = $page->parent_id;
        $data['parent_slug'] = $page->parent?->slug;

        return $data;
    }

    public function formatTagSummary(Model $tag, ?string $locale = null): array
    {
        $resolvedLocale = $this->locale($locale);
        $name = $this->translate($tag, 'name', $resolvedLocale);
        $slug = $this->translate($tag, 'slug', $resolvedLocale);

        if ($slug === '') {
            $slug = Str::slug($name);
        }

        return [
            'id' => $tag->id,
            'name' => $name,
            'slug' => $slug,
            'type' => $tag->type ?? 'tag',
        ];
    }

    public function formatTag(Tag $tag, ?string $locale = null, ?int $postsCount = null): array
    {
        $resolvedLocale = $this->locale($locale);
        $summary = $this->formatTagSummary($tag, $resolvedLocale);
        $summary['description'] = $this->translate($tag, 'description', $resolvedLocale);
        $summary['posts_count'] = $postsCount ?? (int) ($tag->posts_published_count ?? 0);

        return $summary;
    }

    public function formatFaq(Faq $faq, ?string $locale = null): array
    {
        $resolvedLocale = $this->locale($locale);
        $tags = ($faq->tags ?? collect())
            ->values()
            ->map(fn ($tag) => $this->formatTagSummary($tag, $resolvedLocale))
            ->all();

        return [
            'id' => $faq->id,
            'question' => $this->translate($faq, 'question', $resolvedLocale),
            'answer' => $this->translate($faq, 'answer', $resolvedLocale),
            'tags' => $tags,
            'updated_at' => $faq->updated_at?->toIso8601String(),
        ];
    }

    public function formatLibrary(Library $library, ?string $locale = null): array
    {
        $resolvedLocale = $this->locale($locale);
        $tags = ($library->tags ?? collect())
            ->values()
            ->map(fn ($tag) => $this->formatTagSummary($tag, $resolvedLocale))
            ->all();

        $fileUrl = $this->resolveMediaUrl($library->theFile());
        $files = $library->getFiles()
            ->map(fn ($media) => [
                'id' => $media->id,
                'name' => $media->file_name,
                'mime_type' => $media->mime_type,
                'size' => $media->size,
                'url' => $this->resolveMediaUrl($media->getUrl()),
            ])
            ->values()
            ->all();

        return [
            'id' => $library->id,
            'slug' => $library->slug,
            'title' => $this->translate($library, 'title', $resolvedLocale),
            'description' => $this->translate($library, 'description', $resolvedLocale),
            'type' => $library->type,
            'file_url' => $fileUrl,
            'files' => $files,
            'tags' => $tags,
            'updated_at' => $library->updated_at?->toIso8601String(),
        ];
    }

    public function formatNavigation(Navigation $navigation, ?string $locale = null): array
    {
        $locale = $this->locale($locale);
        $items = is_array($navigation->items) ? $navigation->items : [];

        return [
            'id' => $navigation->id,
            'name' => $navigation->name,
            'handle' => $navigation->handle,
            'items' => $this->normalizeNavigationItems($items, $locale),
            'updated_at' => $navigation->updated_at?->toIso8601String(),
        ];
    }

    protected function normalizeNavigationItems(array $items, ?string $locale = null): array
    {
        $locale = $this->locale($locale);
        $normalized = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $type = $item['type'] ?? 'external-link';
            $data = is_array($item['data'] ?? null) ? $item['data'] : [];
            $manualChildren = is_array($item['children'] ?? null)
                ? $this->normalizeNavigationItems($item['children'], $locale)
                : [];

            $children = $type === 'category_dropdown'
                ? $this->buildCategoryDropdownChildren($data, $locale, $manualChildren)
                : $manualChildren;

            $normalized[] = [
                'label' => (string) ($item['label'] ?? ''),
                'type' => $type,
                'url' => $this->resolveNavigationUrl($type, $data, $locale),
                'target' => trim((string) ($data['target'] ?? '')) ?: '_self',
                'children' => $children,
            ];
        }

        return $normalized;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, array<string, mixed>>  $manualChildren
     * @return array<int, array<string, mixed>>
     */
    protected function buildCategoryDropdownChildren(array $data, string $locale, array $manualChildren = []): array
    {
        $sort = (string) ($data['sort'] ?? 'name');

        $tags = Tag::query()
            ->where('type', 'category')
            ->orderBy('order_column')
            ->orderBy('id')
            ->get();

        $seenSlugs = [];
        $categories = [];

        foreach ($tags as $tag) {
            $slug = trim($this->translate($tag, 'slug', $locale));
            if ($slug === '' || isset($seenSlugs[$slug])) {
                continue;
            }

            $seenSlugs[$slug] = true;
            $name = trim($this->translate($tag, 'name', $locale));

            $categories[] = [
                'label' => $name !== '' ? $name : $slug,
                'type' => 'category_link',
                'url' => '/kategori/' . ltrim($slug, '/'),
                'target' => '_self',
                'children' => [],
            ];
        }

        if ($sort === 'name') {
            usort($categories, fn (array $a, array $b) => strcasecmp($a['label'], $b['label']));
        }

        foreach ($manualChildren as $child) {
            $childUrl = (string) ($child['url'] ?? '');
            $alreadyExists = false;
            foreach ($categories as $existing) {
                if ($existing['url'] === $childUrl) {
                    $alreadyExists = true;
                    break;
                }
            }
            if (! $alreadyExists) {
                $categories[] = $child;
            }
        }

        return $categories;
    }

    protected function resolveNavigationUrl(string $type, array $data, ?string $locale = null): string
    {
        $locale = $this->locale($locale);

        return match ($type) {
            'page_link', 'page-link' => $this->resolvePostOrPageUrl($data['page_id'] ?? null, '/halaman/', '/artikel'),
            'post_link', 'post-link' => $this->resolvePostOrPageUrl($data['post_id'] ?? null, '/artikel/', '/artikel'),
            'category_link', 'category-link' => $this->resolveCategoryUrl($data['category_id'] ?? null, $locale),
            'category_dropdown' => '#',
            'library_link', 'library-link' => '/library',
            'app_link' => match ($data['app_code'] ?? '') {
                'home' => '/',
                'blog' => '/artikel',
                'faq' => '/faq',
                'libraries' => '/library',
                default => '/',
            },
            default => trim((string) ($data['url'] ?? '')) !== '' ? (string) $data['url'] : '/',
        };
    }

    protected function resolvePostOrPageUrl(mixed $identifier, string $prefix, string $fallback): string
    {
        if ($identifier === null || trim((string) $identifier) === '') {
            return $fallback;
        }

        $value = trim((string) $identifier);
        if (ctype_digit($value)) {
            $slug = Post::query()->whereKey((int) $value)->value('slug');
            if (is_string($slug) && trim($slug) !== '') {
                return $prefix . ltrim($slug, '/');
            }
        }

        return $prefix . ltrim($value, '/');
    }

    protected function resolveCategoryUrl(mixed $identifier, string $locale): string
    {
        if ($identifier === null || trim((string) $identifier) === '') {
            return '/artikel';
        }

        $value = trim((string) $identifier);
        if (ctype_digit($value)) {
            $tag = Tag::query()->find((int) $value);
            if ($tag instanceof Tag) {
                $slug = trim($this->translate($tag, 'slug', $locale));
                if ($slug !== '') {
                    return '/kategori/' . ltrim($slug, '/');
                }
            }
        }

        return '/kategori/' . ltrim($value, '/');
    }
}
