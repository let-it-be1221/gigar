<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $query = Post::latest('created_at');

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        return response()->json($query->paginate($request->get('per_page', 12)));
    }

    public function show(Post $post)
    {
        return response()->json($post);
    }

    public function store(StorePostRequest $request)
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()?->id ?? auth('sanctum')->id() ?? 1;

        // Auto-generate slug if not provided
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']) . '-' . Str::random(6);
        }

        $post = Post::create($data);
        $this->flushPublicCache();

        return response()->json([
            'message' => 'Post created successfully.',
            'post'    => $post,
        ], 201);
    }

    public function update(UpdatePostRequest $request, Post $post)
    {
        $post->update($request->validated());
        $this->flushPublicCache();

        return response()->json([
            'message' => 'Post updated successfully.',
            'post'    => $post->fresh(),
        ]);
    }

    public function destroy(Post $post)
    {
        $post->delete();
        $this->flushPublicCache();

        return response()->json(['message' => 'Post deleted successfully.']);
    }

    /**
     * Flush the cached public responses that depend on posts — called
     * after any create/update/delete so the next visitor gets fresh data.
     */
    protected function flushPublicCache(): void
    {
        Cache::forget('public.home');
        Cache::forget('public.stats');
    }

    public function toggleFeature(Post $post)
    {
        $post->update(['is_featured' => ! $post->is_featured]);
        $this->flushPublicCache();

        return response()->json([
            'message'      => 'Feature toggled.',
            'is_featured'  => $post->is_featured,
        ]);
    }

    /**
     * Upload an image or video file. Returns the storage path used in
     * `media_url` / `media_poster` fields when creating/updating a post.
     */
    public function uploadMedia(Request $request)
    {
        // Enforce safe raster image formats and video formats (excluding SVG to prevent stored XSS via XML/scripts)
        $request->validate([
            'file' => [
                'required',
                File::types([
                    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
                    'video/mp4', 'video/webm', 'video/quicktime',
                ])->max(50 * 1024),
            ],
        ], [
            'file.types' => 'The uploaded file must be a JPEG, PNG, WebP, GIF, MP4, or WebM file. SVG files are not permitted for security reasons.',
        ]);

        $file     = $request->file('file');
        $isVideo  = str_starts_with($file->getMimeType(), 'video/');
        $dir      = $isVideo ? 'posts/videos' : 'posts/images';
        $path     = $file->store($dir, 'public');
        $fullUrl  = asset('storage/' . $path);

        return response()->json([
            'message' => 'File uploaded successfully.',
            'path'    => $path,
            'url'     => $fullUrl,
            'type'    => $isVideo ? 'video' : 'image',
        ], 201);
    }

    public function deleteMedia(Request $request, ?string $path = null)
    {
        $path = $path ?: $request->query('path');
        if (! $path) {
            return response()->json(['message' => 'No path provided.'], 422);
        }

        // Check if file is currently referenced in posts, customers, or carousel slides
        $force = filter_var($request->query('force', false), FILTER_VALIDATE_BOOLEAN);
        if (! $force) {
            $inUseByPost = Post::where('media_url', $path)
                ->orWhere('media_poster', $path)
                ->orWhere('media_url', 'like', "%{$path}%")
                ->exists();

            $inUseByCustomer = \App\Models\Customer::where('logo_url', $path)
                ->orWhere('cover_image', $path)
                ->orWhere('logo_url', 'like', "%{$path}%")
                ->orWhere('cover_image', 'like', "%{$path}%")
                ->exists();

            $inUseByCarousel = \App\Models\CarouselSlide::where('image_url', $path)
                ->orWhere('video_url', $path)
                ->orWhere('video_poster', $path)
                ->orWhere('image_url', 'like', "%{$path}%")
                ->exists();

            $inUseByProduct = \App\Models\Product::where('cover_image', $path)
                ->orWhere('cover_image', 'like', "%{$path}%")
                ->exists();

            $inUseByService = \App\Models\Service::where('cover_image', $path)
                ->orWhere('cover_image', 'like', "%{$path}%")
                ->exists();

            if ($inUseByPost || $inUseByCustomer || $inUseByCarousel || $inUseByProduct || $inUseByService) {
                return response()->json([
                    'message' => 'File is currently linked to content on your site (posts, customers, carousel, products, or services). To delete anyway, add force=true.',
                    'in_use'  => true,
                ], 422);
            }
        }

        // CRITICAL FIX (CWE-22): Validate the resolved path stays within
        // the public storage directory. Without this check, an attacker
        // could pass ../../etc/passwd or ../../.env to delete arbitrary
        // files on the server.
        $publicDir = realpath(storage_path('app/public'));
        $full = realpath(storage_path('app/public/' . ltrim($path, '/')));

        if ($full === false || $publicDir === false) {
            return response()->json(['message' => 'File not found.'], 404);
        }

        // Ensure the resolved path is inside the public storage directory
        if (! str_starts_with($full, $publicDir . DIRECTORY_SEPARATOR)) {
            return response()->json(['message' => 'Invalid path.'], 403);
        }

        if (is_file($full)) {
            unlink($full);
        }

        return response()->json(['message' => 'File deleted.']);
    }

    /**
     * Admin dashboard summary.
     */
    public function dashboard()
    {
        $carouselCount = \App\Models\CarouselSlide::count();
        $customerCount = \App\Models\Customer::count();
        $productCount  = \App\Models\Product::count();
        $serviceCount  = \App\Models\Service::count();
        $userCount     = \App\Models\User::count();
        $activeUsers   = \App\Models\User::where('status', 'active')->count();
        $msgCount      = \App\Models\ContactMessage::count();
        $unreadCount   = \App\Models\ContactMessage::where('is_read', false)->count();

        return response()->json([
            'total_posts'      => Post::count(),
            'published_posts'  => Post::where('status', 'published')->count(),
            'draft_posts'      => Post::where('status', 'draft')->count(),
            'featured_posts'   => Post::where('is_featured', true)->count(),
            'carousel_slides'  => $carouselCount,
            'customers'        => $customerCount,
            'products'         => $productCount,
            'services'         => $serviceCount,
            'contact_messages' => $msgCount,
            'unread_messages'  => $unreadCount,
            'total_users'      => $userCount,
            'active_users'     => $activeUsers,
            'recent_posts'     => Post::latest()->limit(5)->get(['id', 'title', 'status', 'is_featured', 'created_at']),
        ]);
    }
}
