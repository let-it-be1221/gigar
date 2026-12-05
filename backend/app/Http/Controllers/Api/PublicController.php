<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\Customer;
use App\Models\Post;
use App\Models\Product;
use App\Models\Service;
use App\Services\MailConfigService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PublicController extends Controller
{
    /**
     * Combined home-page payload — replaces the 4 parallel calls the home
     * page used to make (services, products, featuredPosts, customerStats).
     * One HTTP round-trip instead of four. Cached for 5 minutes.
     */
    public function home()
    {
        $data = Cache::remember('public.home', 300, function () {
            return [
                'services'           => $this->servicesArray(true),
                'products'           => $this->productsArray(),
                'featured_posts'     => Post::published()
                    ->where('is_featured', true)
                    ->latest('published_at')
                    ->limit(6)
                    ->get(['id','title','slug','excerpt','media_type','media_url','media_poster','category','tags','is_featured','published_at','created_at']),
                'carousel'           => \App\Models\CarouselSlide::active()->get(),
                'customer_stats'     => $this->customerStatsArray(),
                'featured_customers' => Customer::active()->where('is_featured', true)->limit(8)->get(),
            ];
        });

        return response()->json($data);
    }

    /**
     * Paginated list of published blog posts (guest view).
     */
    public function index(Request $request)
    {
        $query = Post::published()
            ->latest('published_at')
            ->select([
                'id', 'title', 'slug', 'excerpt', 'media_type',
                'media_url', 'media_poster', 'category', 'tags',
                'is_featured', 'published_at', 'created_at',
            ]);

        if ($category = $request->get('category')) {
            $query->where('category', $category);
        }

        if ($search = $request->get('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate($request->get('per_page', 9)));
    }

    /**
     * Single published post by slug.
     */
    public function show(string $slug)
    {
        $post = Post::published()->where('slug', $slug)->firstOrFail();

        $related = Post::published()
            ->where('id', '!=', $post->id)
            ->when($post->category, fn ($q) => $q->where('category', $post->category))
            ->latest('published_at')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'excerpt', 'media_url', 'media_poster', 'published_at']);

        return response()->json([
            'post'    => $post,
            'related' => $related,
        ]);
    }

    /**
     * Featured posts for the homepage hero / spotlight.
     */
    public function featured()
    {
        $posts = Post::published()
            ->where('is_featured', true)
            ->latest('published_at')
            ->limit(6)
            ->get();

        return response()->json($posts);
    }

    public function stats()
    {
        return response()->json([
            'posts_total' => Post::published()->count(),
            'featured'   => Post::published()->where('is_featured', true)->count(),
            'categories'  => Post::published()
                ->whereNotNull('category')
                ->distinct()
                ->pluck('category')
                ->values(),
        ]);
    }

    /**
     * List of service lines from the database.
     */
    public function services()
    {
        return response()->json(['services' => $this->servicesArray(false)]);
    }

    /**
     * Service lines array — loaded from the services table and cached 5 min.
     */
    protected function servicesArray(bool $homeOnly = false)
    {
        $cacheKey = $homeOnly ? 'public.services.home' : 'public.services';

        return Cache::remember($cacheKey, 300, function () use ($homeOnly) {
            return Service::active()
                ->when($homeOnly, fn ($q) => $q->where('show_on_home', true))
                ->get()
                ->map(fn (Service $s) => [
                    'id'           => $s->slug,
                    'db_id'        => $s->id,
                    'icon'         => $s->icon,
                    'line'         => $s->line,
                    'short_title'  => $s->short_title ?: $s->line,
                    'title'        => $s->title,
                    'tagline'      => $s->tagline,
                    'description'  => $s->description,
                    'cover_image'  => $s->cover_image,
                    'highlights'   => $s->highlights ?? [],
                    'show_on_home' => $s->show_on_home,
                ])
                ->all();
        });
    }

    /**
     * Product catalog — loaded from the products table in MySQL.
     */
    public function products()
    {
        return response()->json(['products' => $this->productsArray()]);
    }

    /**
     * Product catalog array — also used by /home. Cached 5 min.
     */
    protected function productsArray()
    {
        return Cache::remember('public.products', 300, function () {
            return Product::active()
                ->get()
                ->map(fn (Product $p) => [
                    'id'               => $p->slug,
                    'db_id'            => $p->id,
                    'icon'             => $p->icon,
                    'title'            => $p->title,
                    'tagline'          => $p->tagline,
                    'description'      => $p->description,
                    'long_description' => $p->long_description,
                    'cover_image'      => $p->cover_image,
                    'features'         => $p->features ?? [],
                    'in_sidebar'       => (bool) $p->in_sidebar,
                ])
                ->all();
        });
    }

    /**
     * Clear cached catalog responses when admin updates products or services.
     */
    public static function clearCatalogCache(): void
    {
        Cache::forget('public.home');
        Cache::forget('public.services');
        Cache::forget('public.services.home');
        Cache::forget('public.products');
    }

    /**
     * Per-category customer stats (clients count + units installed).
     * Used by /home + the /public/customers/stats endpoint.
     */
    protected function customerStatsArray()
    {
        return Cache::remember('public.customer_stats', 300, function () {
            $rows = Customer::active()
                ->whereNotNull('equipment_category')
                ->selectRaw('equipment_category, COUNT(*) as clients, SUM(units_installed) as units')
                ->groupBy('equipment_category')
                ->get();

            return $rows->mapWithKeys(fn ($r) => [
                $r->equipment_category => [
                    'clients' => (int) $r->clients,
                    'units'   => (int) $r->units,
                ],
            ])->toArray();
        });
    }

    /**
     * Contact form — stores message and emails the team.
     */
    public function contact(Request $request)
    {
        $data = $request->validate([
            'name'    => ['required', 'string', 'max:120'],
            'email'   => ['required', 'email'],
            'phone'   => ['nullable', 'string', 'max:30'],
            'subject' => ['nullable', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        // Persist message to the database first so enquiries are never lost.
        $contactMessage = ContactMessage::create([
            'name'    => $data['name'],
            'email'   => $data['email'],
            'phone'   => $data['phone'] ?? null,
            'subject' => $data['subject'] ?? null,
            'message' => $data['message'],
            'is_read' => false,
        ]);

        // SAST FIX (CWE-532): Log only non-sensitive fields (name + subject),
        // NOT the email, phone, or message body which are PII.
        logger()->info('Contact form submission', [
            'id'      => $contactMessage->id,
            'name'    => $data['name'],
            'subject' => $data['subject'] ?? '(none)',
        ]);

        // Send using dynamic admin-configured recipients and SMTP settings.
        $body = "New contact message from {$data['name']} ({$data['email']})\n\n"
            . 'Phone: ' . ($data['phone'] ?? 'n/a') . "\n"
            . 'Subject: ' . ($data['subject'] ?? 'n/a') . "\n\n"
            . $data['message'];

        $mailResult = MailConfigService::sendNotification(
            'New website enquiry: ' . ($data['subject'] ?? 'Contact'),
            $body,
            $data['email'],
            $data['name']
        );

        $contactMessage->update([
            'mail_sent'           => $mailResult['sent'],
            'mail_error'          => $mailResult['error'],
            'recipients_snapshot' => $mailResult['recipients'],
        ]);

        return response()->json(['message' => 'Thank you for contacting us. We will reply within 24 hours.']);
    }

    /**
     * Newsletter signup — persists to subscribers table and emails the team.
     */
    public function newsletter(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:200'],
        ]);

        $normalizedEmail = strtolower(trim($data['email']));

        // Persist subscriber record
        \App\Models\Subscriber::firstOrCreate(
            ['email' => $normalizedEmail],
            [
                'status'     => 'active',
                'ip_address' => $request->ip(),
            ]
        );

        // SAST FIX (CWE-532): Don't log the actual email address —
        // log a truncated/hashed version to avoid storing PII in logs.
        logger()->info('Newsletter signup', ['email_hash' => sha1($normalizedEmail)]);

        MailConfigService::sendNotification(
            'New newsletter subscriber',
            "New newsletter signup: {$normalizedEmail}",
            $normalizedEmail
        );

        return response()->json(['message' => 'Thanks for subscribing! Watch your inbox for updates.']);
    }
}
