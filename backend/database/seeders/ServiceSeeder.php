<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'slug'         => 'supplying-and-installing',
                'icon'         => 'toolbox',
                'line'         => 'Supplying & Installing Equipments',
                'short_title'  => 'Supplying & Installing',
                'title'        => 'Equipment Supply & Installation',
                'tagline'      => 'Importing & commissioning world-class equipment',
                'description'  => 'Gigar Trading imports and professionally installs a complete portfolio of industrial equipment — BendPak car lifts, building elevators & escalators, OMIA paint booths, VTEQ vehicle test lanes, Fujitsu air conditioners and LGS duty washing machines. Every project includes site survey, supply, installation, commissioning and operator training.',
                'cover_image'  => 'https://images.pexels.com/photos/7019609/pexels-photo-7019609.jpeg?auto=compress&cs=tinysrgb&w=1200',
                'highlights'   => [
                    'Authorized distributor of BendPak, Fujitsu, OMIA, VTEQ and Electrolux',
                    'Full turnkey installation by certified technicians',
                    '5-year structural warranty on major equipment',
                    'Operator training included with every install',
                ],
                'show_on_home' => true,
                'is_active'    => true,
                'sort_order'   => 1,
            ],
            [
                'slug'         => 'maintenance-service',
                'icon'         => 'wrench',
                'line'         => 'Maintenance Service',
                'short_title'  => 'Maintenance',
                'title'        => 'Preventive & Emergency Maintenance',
                'tagline'      => 'Certified technicians, 24/7 support',
                'description'  => 'Annual maintenance contracts (AMC) and 24/7 emergency call-out support for every installation. Our certified technicians perform scheduled preventive maintenance, safety inspections, parts replacement and breakdown repairs — minimizing downtime and extending equipment lifespan.',
                'cover_image'  => 'https://images.pexels.com/photos/3855223/pexels-photo-3855223.jpeg?auto=compress&cs=tinysrgb&w=1200',
                'highlights'   => [
                    'Annual Maintenance Contracts (AMC) with fixed response times',
                    '24/7 emergency breakdown call-out across Addis Ababa',
                    'Genuine OEM spare parts inventory',
                    'Safety inspection & certification reports',
                    'On-site preventive maintenance scheduling',
                    'Quarterly service reports + performance metrics',
                ],
                'show_on_home' => true,
                'is_active'    => true,
                'sort_order'   => 2,
            ],
            [
                'slug'         => 'technical-consultancy',
                'icon'         => 'compass',
                'line'         => 'Technical Consultancy',
                'short_title'  => 'Technical Consultancy',
                'title'        => 'Workshop & Facility Design Consultancy',
                'tagline'      => 'Engineered from day one',
                'description'  => 'Our engineers help you plan, design and optimize your workshop or facility before you buy. We provide load calculations, equipment sizing, layout design, capacity planning and project cost analysis — ensuring you invest in the right equipment the first time.',
                'cover_image'  => 'https://images.pexels.com/photos/6615086/pexels-photo-6615086.jpeg?auto=compress&cs=tinysrgb&w=1200',
                'highlights'   => [
                    'Workshop layout & equipment sizing consultancy',
                    'Elevator load & traffic analysis for buildings',
                    'Project cost estimation & ROI analysis',
                    'Compliance review with Ethiopian regulations',
                    'Tender specifications & RFP support',
                    'On-site engineering supervision',
                ],
                'show_on_home' => true,
                'is_active'    => true,
                'sort_order'   => 3,
            ],
            [
                'slug'         => 'vehicle-inspection-test',
                'icon'         => 'gauge',
                'line'         => 'Vehicle Inspection Test',
                'short_title'  => 'Vehicle Inspection Test',
                'title'        => 'Vehicle Inspection Test',
                'tagline'      => 'VTEQ test lanes, certified reports',
                'description'  => 'Gigar Trading operates complete VTEQ vehicle test lanes for government and private inspection centers across Ethiopia. Our certified inspectors run brake, suspension, side-slip and headlight alignment tests for commercial fleets, pre-purchase assessments and annual recertifications — issuing government-compliant inspection reports on every vehicle.',
                'cover_image'  => 'https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=1200&q=80&auto=format&fit=crop',
                'highlights'   => [
                    'Complete VTEQ vehicle test lane operation',
                    'Brake, suspension, side-slip & headlight alignment testing',
                    'Government-certified inspection reports',
                    'Fleet inspection contracts with bulk pricing',
                    'Pre-purchase vehicle condition assessments',
                    'Annual recertification for commercial vehicles',
                ],
                'show_on_home' => false,
                'is_active'    => true,
                'sort_order'   => 4,
            ],
        ];

        foreach ($services as $item) {
            Service::updateOrCreate(['slug' => $item['slug']], $item);
        }
    }
}
