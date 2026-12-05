<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'slug'             => 'building-elevators',
                'icon'             => 'elevator',
                'title'            => 'Building Elevators',
                'tagline'          => 'Traction, hydraulic & MRL elevator systems',
                'description'      => 'Traction elevators for mid/high-rise buildings, hydraulic elevators for low-rise installations, and machine-room-less (MRL) elevators for modern commercial buildings. All systems include steel ropes, counterweights, regenerative drives and emergency backup.',
                'long_description' => 'Gigar Trading is renowned for importing high-quality building elevators and equipping them with professional installation teams. We have successfully installed elevators for government agencies and private commercial buildings across Ethiopia, with full traffic analysis, load calculations and 24/7 emergency call-out support. Every installation is backed by a multi-year Annual Maintenance Contract and genuine OEM spare parts inventory.',
                'cover_image'      => 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Traction (6+ floors)', 'Hydraulic (2-5 floors)', 'MRL systems', '24/7 emergency support'],
                'in_sidebar'       => true,
                'is_active'        => true,
                'sort_order'       => 1,
            ],
            [
                'slug'             => 'building-lifts',
                'icon'             => 'lift',
                'title'            => 'Building Lifts',
                'tagline'          => 'Vertical mobility for any staircase',
                'description'      => 'Stair lifts for elderly and mobility-impaired residents, curved and straight rail systems with custom 3D-measured rails. Includes seatbelts, obstruction sensors, swivel seats, battery backup and remote control call-and-send operation.',
                'long_description' => 'Gigar Trading supplies and installs stair lifts for residential and commercial buildings, restoring independent mobility for elderly and mobility-impaired residents. Every rail is custom 3D-measured to follow the exact geometry of your staircase — straight or curved, single-flight or multi-landing. Our team handles installation in a single day with no structural modifications, and every unit includes battery backup for power cuts, obstruction sensors, swivel seats and remote call-and-send operation.',
                'cover_image'      => 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Straight-rail stair lifts', 'Curved-rail stair lifts', 'Battery backup', 'Same-day installation'],
                'in_sidebar'       => true,
                'is_active'        => true,
                'sort_order'       => 2,
            ],
            [
                'slug'             => 'paint-booths',
                'icon'             => 'spray',
                'title'            => 'Paint Booths',
                'tagline'          => 'Dust-free, temperature-controlled spray booths',
                'description'      => 'OMIA vehicle paint booths with advanced downdraft ventilation, precise temperature control (20-25°C) and humidity management for professional paint finishes. Full installation includes foundation, electrical, exhaust ducting and air-balance certification.',
                'long_description' => 'Gigar Trading supplies and installs OMIA paint booths for professional vehicle paint shops. Each booth features advanced downdraft ventilation that removes overspray and dust, precise temperature control (20-25°C) for optimal paint flow, and humidity management to eliminate defects. We handle the full installation — foundation preparation, electrical connections, exhaust ducting and final air-balance certification — so your booth is ready for production on day one. Every installation includes operator training and a preventive maintenance contract.',
                'cover_image'      => 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Downdraft ventilation', 'Temperature control 20-25°C', 'Humidity management', 'Air-balance certification'],
                'in_sidebar'       => true,
                'is_active'        => true,
                'sort_order'       => 3,
            ],
            [
                'slug'             => 'facility-equipment',
                'icon'             => 'ac',
                'title'            => 'Facility Equipments',
                'tagline'          => 'Air conditioning, washing machines & power systems',
                'description'      => 'Fujitsu split, cassette and VRF air-conditioning systems, LGS duty washing machines for hotels/hospitals/laundromats, and complete facility equipment supply. Low water and energy consumption, with full preventive-maintenance contracts.',
                'long_description' => 'Gigar Trading equips hotels, hospitals, laundromats and office towers with the full spectrum of facility equipment — Fujitsu VRF and split air-conditioning systems, LGS heavy-duty industrial washing machines, backup generators and material-handling equipment. We design each installation around the customer\'s daily volume and energy budget, and back it with one annual maintenance contract that covers all equipment — simplified operations, lower total cost of ownership, and a single call-out number for everything.',
                'cover_image'      => 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Fujitsu VRF systems', 'Industrial washing machines', 'Energy efficient', 'Full AMC available'],
                'in_sidebar'       => true,
                'is_active'        => true,
                'sort_order'       => 4,
            ],
            [
                'slug'             => 'vehicle-test-equipment',
                'icon'             => 'gauge',
                'title'            => 'Vehicle Test Equipments',
                'tagline'          => 'Brake, suspension, side-slip & headlight testing',
                'description'      => 'VTEQ vehicle test lanes for inspection centers — brake testers (per-wheel force + imbalance), suspension testers, side-slip plates and headlight aligners. Complete installation includes mechanical, electrical, software commissioning and operator training.',
                'long_description' => 'Gigar Trading supplies and installs complete VTEQ vehicle test lanes for government and private inspection centers. Each lane includes four core measurement stations — brake testers (per-wheel force and imbalance), suspension testers, side-slip plates and headlight aligners — integrated through a unified software platform. Our engineers handle the full installation: mechanical foundations, electrical connections, software commissioning and operator training. The result is a test lane that delivers international-standard measurement accuracy under continuous daily use, with annual recertification support.',
                'cover_image'      => 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Brake tester', 'Suspension tester', 'Side-slip plate', 'Headlight aligner'],
                'in_sidebar'       => true,
                'is_active'        => true,
                'sort_order'       => 5,
            ],
            [
                'slug'             => 'car-lifts',
                'icon'             => 'lift',
                'title'            => 'BendPak Car Lifts',
                'tagline'          => 'Premium two-post & four-post vehicle lifts',
                'description'      => 'Authorized distributor of BendPak vehicle lifts — heavy-duty steel construction rated up to 7,000 kg, dual-direct drive technology, automatic arm restraints and slack-cable safety systems. ASE-certified lift columns engineered for decades of daily use.',
                'long_description' => null,
                'cover_image'      => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['Two-post lifts', 'Four-post lifts', '7,000 kg capacity', '5-year structural warranty'],
                'in_sidebar'       => false,
                'is_active'        => true,
                'sort_order'       => 6,
            ],
            [
                'slug'             => 'gps-speed-limit',
                'icon'             => 'speed',
                'title'            => 'GPS & Speed Limit Devices',
                'tagline'          => 'Fleet speed-limiting & GPS tracking',
                'description'      => 'GPS-based speed-limiting devices certified by the Ethiopian Ministry of Transport. Real-time satellite positioning, context-aware speed control, live GPS tracking with route replay and driver-behavior scoring.',
                'long_description' => null,
                'cover_image'      => 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80&auto=format&fit=crop',
                'features'         => ['GPS speed-limiting', 'Live tracking', 'Driver scoring', 'Compliance certified'],
                'in_sidebar'       => false,
                'is_active'        => true,
                'sort_order'       => 7,
            ],
            [
                'slug'             => 'heavy-equipment',
                'icon'             => 'truck',
                'title'            => 'Heavy Equipment',
                'tagline'          => 'Construction & industrial machinery',
                'description'      => 'Import and distribution of heavy machinery — excavators, loaders, generators and material-handling equipment with full after-sales support. Includes operator training and genuine spare parts inventory.',
                'long_description' => null,
                'cover_image'      => 'https://picsum.photos/seed/heavy-equipment/1200/900',
                'features'         => ['Excavators', 'Loaders', 'Generators', 'Material handling'],
                'in_sidebar'       => false,
                'is_active'        => true,
                'sort_order'       => 8,
            ],
        ];

        foreach ($products as $item) {
            Product::updateOrCreate(['slug' => $item['slug']], $item);
        }
    }
}
