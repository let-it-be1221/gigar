<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    /** Admin: list all products ordered by sort_order. */
    public function index()
    {
        return response()->json([
            'data' => Product::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    /** Admin: create a new product category. */
    public function store(Request $request)
    {
        $data = $this->validatePayload($request);
        $data['slug'] = ! empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['title']);

        if (Product::where('slug', $data['slug'])->exists()) {
            $data['slug'] .= '-' . Str::lower(Str::random(4));
        }

        $product = Product::create($data);
        PublicController::clearCatalogCache();

        return response()->json([
            'message' => 'Product created.',
            'product' => $product,
        ], 201);
    }

    /** Admin: update an existing product. */
    public function update(Request $request, Product $product)
    {
        $data = $this->validatePayload($request, $product->id);

        if (isset($data['slug']) && $data['slug'] !== '') {
            $data['slug'] = Str::slug($data['slug']);
        } else {
            unset($data['slug']);
        }

        $product->update($data);
        PublicController::clearCatalogCache();

        return response()->json([
            'message' => 'Product updated.',
            'product' => $product->fresh(),
        ]);
    }

    /** Admin: delete a product. */
    public function destroy(Product $product)
    {
        $product->delete();
        PublicController::clearCatalogCache();

        return response()->json(['message' => 'Product deleted.']);
    }

    /** Admin: toggle active visibility. */
    public function toggleActive(Product $product)
    {
        $product->update(['is_active' => ! $product->is_active]);
        PublicController::clearCatalogCache();

        return response()->json([
            'message'   => $product->is_active ? 'Product activated.' : 'Product deactivated.',
            'is_active' => $product->is_active,
        ]);
    }

    protected function validatePayload(Request $request, ?int $ignoreId = null): array
    {
        $isUpdate = $ignoreId !== null;
        $reqRule  = $isUpdate ? ['sometimes', 'required'] : ['required'];

        return $request->validate([
            'slug'             => [
                'nullable', 'string', 'max:120',
                Rule::unique('products', 'slug')->ignore($ignoreId),
            ],
            'icon'             => ['nullable', 'string', 'max:50'],
            'title'            => [...$reqRule, 'string', 'max:200'],
            'tagline'          => ['nullable', 'string', 'max:300'],
            'description'      => [...$reqRule, 'string', 'max:5000'],
            'long_description' => ['nullable', 'string', 'max:10000'],
            'cover_image'      => ['nullable', 'string', 'max:500'],
            'features'         => ['nullable', 'array'],
            'features.*'       => ['string', 'max:200'],
            'in_sidebar'       => ['boolean'],
            'is_active'        => ['boolean'],
            'sort_order'       => ['integer'],
        ]);
    }
}
