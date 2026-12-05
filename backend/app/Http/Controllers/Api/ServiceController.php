<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ServiceController extends Controller
{
    /** Admin: list all service lines ordered by sort_order. */
    public function index()
    {
        return response()->json([
            'data' => Service::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    /** Admin: create a new service line. */
    public function store(Request $request)
    {
        $data = $this->validatePayload($request);
        $data['slug'] = ! empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['line'] ?? $data['title']);

        if (Service::where('slug', $data['slug'])->exists()) {
            $data['slug'] .= '-' . Str::lower(Str::random(4));
        }

        $service = Service::create($data);
        PublicController::clearCatalogCache();

        return response()->json([
            'message' => 'Service created.',
            'service' => $service,
        ], 201);
    }

    /** Admin: update an existing service line. */
    public function update(Request $request, Service $service)
    {
        $data = $this->validatePayload($request, $service->id);

        if (isset($data['slug']) && $data['slug'] !== '') {
            $data['slug'] = Str::slug($data['slug']);
        } else {
            unset($data['slug']);
        }

        $service->update($data);
        PublicController::clearCatalogCache();

        return response()->json([
            'message' => 'Service updated.',
            'service' => $service->fresh(),
        ]);
    }

    /** Admin: delete a service line. */
    public function destroy(Service $service)
    {
        $service->delete();
        PublicController::clearCatalogCache();

        return response()->json(['message' => 'Service deleted.']);
    }

    /** Admin: toggle active visibility. */
    public function toggleActive(Service $service)
    {
        $service->update(['is_active' => ! $service->is_active]);
        PublicController::clearCatalogCache();

        return response()->json([
            'message'   => $service->is_active ? 'Service activated.' : 'Service deactivated.',
            'is_active' => $service->is_active,
        ]);
    }

    protected function validatePayload(Request $request, ?int $ignoreId = null): array
    {
        $isUpdate = $ignoreId !== null;
        $reqRule  = $isUpdate ? ['sometimes', 'required'] : ['required'];

        return $request->validate([
            'slug'         => [
                'nullable', 'string', 'max:120',
                Rule::unique('services', 'slug')->ignore($ignoreId),
            ],
            'icon'         => ['nullable', 'string', 'max:50'],
            'line'         => [...$reqRule, 'string', 'max:150'],
            'short_title'  => ['nullable', 'string', 'max:80'],
            'title'        => [...$reqRule, 'string', 'max:200'],
            'tagline'      => ['nullable', 'string', 'max:300'],
            'description'  => [...$reqRule, 'string', 'max:5000'],
            'cover_image'  => ['nullable', 'string', 'max:500'],
            'highlights'   => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:300'],
            'show_on_home' => ['boolean'],
            'is_active'    => ['boolean'],
            'sort_order'   => ['integer'],
        ]);
    }
}
