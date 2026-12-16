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

    public function formatNavigation(Navigation $navigation): array
    {
        $items = is_array($navigation->items) ? $navigation->items : [];

        return [
            'id' => $navigation->id,
            'name' => $navigation->name,
            'handle' => $navigation->handle,
            'items' => $this->normalizeNavigationItems($items),
            'updated_at' => $navigation->updated_at?->toIso8601String(),
        ];
    }

    protected function normalizeNavigationItems(array $items): array
    {
        $normalized = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $type = $item['type'] ?? 'external-link';
            $data = is_array($item['data'] ?? null) ? $item['data'] : [];
            $children = is_array($item['children'] ?? null)
                ? $this->normalizeNavigationItems($item['children'])
                : [];

            $normalized[] = [
                'label' => (string) ($item['label'] ?? ''),
                'type' => $type,
                'url' => $this->resolveNavigationUrl($type, $data),
                'target' => (string) ($data['target'] ?? '_self'),
                'children' => $children,
            ];
        }

        return $normalized;
    }

    protected function resolveNavigationUrl(string $type, array $data): string
    {
        return match ($type) {
            'page-link' => isset($data['page_id']) ? '/halaman/' . ltrim((string) $data['page_id'], '/') : '/artikel',
            'post-link' => isset($data['post_id']) ? '/artikel/' . ltrim((string) $data['post_id'], '/') : '/artikel',
            'category-link' => isset($data['category_id']) ? '/kategori/' . ltrim((string) $data['category_id'], '/') : '/artikel',
            'library-link' => '/library',
            'app_link' => match ($data['app_code'] ?? '') {
                'blog' => '/artikel',
                'faq' => '/faq',
                'libraries' => '/library',
                default => '/',
            },
            default => (string) ($data['url'] ?? '/'),
        };
    }
}
