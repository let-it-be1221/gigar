-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: gigar
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `products` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(120) NOT NULL,
  `icon` varchar(50) DEFAULT 'box',
  `title` varchar(200) NOT NULL,
  `tagline` varchar(300) DEFAULT NULL,
  `description` text NOT NULL,
  `long_description` text DEFAULT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `features` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`features`)),
  `in_sidebar` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'building-elevators','elevator','Building Elevators','Traction, hydraulic & MRL elevator systems','Traction elevators for mid/high-rise buildings, hydraulic elevators for low-rise installations, and machine-room-less (MRL) elevators for modern commercial buildings. All systems include steel ropes, counterweights, regenerative drives and emergency backup.','Gigar Trading is renowned for importing high-quality building elevators and equipping them with professional installation teams. We have successfully installed elevators for government agencies and private commercial buildings across Ethiopia, with full traffic analysis, load calculations and 24/7 emergency call-out support. Every installation is backed by a multi-year Annual Maintenance Contract and genuine OEM spare parts inventory.','https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80&auto=format&fit=crop','[\"Traction (6+ floors)\",\"Hydraulic (2-5 floors)\",\"MRL systems\",\"24\\/7 emergency support\"]',1,1,1,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(2,'building-lifts','lift','Building Lifts','Vertical mobility for any staircase','Stair lifts for elderly and mobility-impaired residents, curved and straight rail systems with custom 3D-measured rails. Includes seatbelts, obstruction sensors, swivel seats, battery backup and remote control call-and-send operation.','Gigar Trading supplies and installs stair lifts for residential and commercial buildings, restoring independent mobility for elderly and mobility-impaired residents. Every rail is custom 3D-measured to follow the exact geometry of your staircase — straight or curved, single-flight or multi-landing. Our team handles installation in a single day with no structural modifications, and every unit includes battery backup for power cuts, obstruction sensors, swivel seats and remote call-and-send operation.','https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop','[\"Straight-rail stair lifts\",\"Curved-rail stair lifts\",\"Battery backup\",\"Same-day installation\"]',1,1,2,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(3,'paint-booths','spray','Paint Booths','Dust-free, temperature-controlled spray booths','OMIA vehicle paint booths with advanced downdraft ventilation, precise temperature control (20-25°C) and humidity management for professional paint finishes. Full installation includes foundation, electrical, exhaust ducting and air-balance certification.','Gigar Trading supplies and installs OMIA paint booths for professional vehicle paint shops. Each booth features advanced downdraft ventilation that removes overspray and dust, precise temperature control (20-25°C) for optimal paint flow, and humidity management to eliminate defects. We handle the full installation — foundation preparation, electrical connections, exhaust ducting and final air-balance certification — so your booth is ready for production on day one. Every installation includes operator training and a preventive maintenance contract.','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&auto=format&fit=crop','[\"Downdraft ventilation\",\"Temperature control 20-25\\u00b0C\",\"Humidity management\",\"Air-balance certification\"]',1,1,3,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(4,'facility-equipment','ac','Facility Equipments','Air conditioning, washing machines & power systems','Fujitsu split, cassette and VRF air-conditioning systems, LGS duty washing machines for hotels/hospitals/laundromats, and complete facility equipment supply. Low water and energy consumption, with full preventive-maintenance contracts.','Gigar Trading equips hotels, hospitals, laundromats and office towers with the full spectrum of facility equipment — Fujitsu VRF and split air-conditioning systems, LGS heavy-duty industrial washing machines, backup generators and material-handling equipment. We design each installation around the customer\'s daily volume and energy budget, and back it with one annual maintenance contract that covers all equipment — simplified operations, lower total cost of ownership, and a single call-out number for everything.','https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80&auto=format&fit=crop','[\"Fujitsu VRF systems\",\"Industrial washing machines\",\"Energy efficient\",\"Full AMC available\"]',1,1,4,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(5,'vehicle-test-equipment','gauge','Vehicle Test Equipments','Brake, suspension, side-slip & headlight testing','VTEQ vehicle test lanes for inspection centers — brake testers (per-wheel force + imbalance), suspension testers, side-slip plates and headlight aligners. Complete installation includes mechanical, electrical, software commissioning and operator training.','Gigar Trading supplies and installs complete VTEQ vehicle test lanes for government and private inspection centers. Each lane includes four core measurement stations — brake testers (per-wheel force and imbalance), suspension testers, side-slip plates and headlight aligners — integrated through a unified software platform. Our engineers handle the full installation: mechanical foundations, electrical connections, software commissioning and operator training. The result is a test lane that delivers international-standard measurement accuracy under continuous daily use, with annual recertification support.','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','[\"Brake tester\",\"Suspension tester\",\"Side-slip plate\",\"Headlight aligner\"]',1,1,5,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(6,'car-lifts','lift','BendPak Car Lifts','Premium two-post & four-post vehicle lifts','Authorized distributor of BendPak vehicle lifts — heavy-duty steel construction rated up to 7,000 kg, dual-direct drive technology, automatic arm restraints and slack-cable safety systems. ASE-certified lift columns engineered for decades of daily use.',NULL,'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80&auto=format&fit=crop','[\"Two-post lifts\",\"Four-post lifts\",\"7,000 kg capacity\",\"5-year structural warranty\"]',0,1,6,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(7,'gps-speed-limit','speed','GPS & Speed Limit Devices','Fleet speed-limiting & GPS tracking','GPS-based speed-limiting devices certified by the Ethiopian Ministry of Transport. Real-time satellite positioning, context-aware speed control, live GPS tracking with route replay and driver-behavior scoring.',NULL,'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80&auto=format&fit=crop','[\"GPS speed-limiting\",\"Live tracking\",\"Driver scoring\",\"Compliance certified\"]',0,1,7,'2026-12-05 12:28:54','2026-12-05 12:28:54'),(8,'heavy-equipment','truck','Heavy Equipment','Construction & industrial machinery','Import and distribution of heavy machinery — excavators, loaders, generators and material-handling equipment with full after-sales support. Includes operator training and genuine spare parts inventory.',NULL,'https://picsum.photos/seed/heavy-equipment/1200/900','[\"Excavators\",\"Loaders\",\"Generators\",\"Material handling\"]',0,1,8,'2026-12-05 12:28:54','2026-12-05 12:28:54');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(120) NOT NULL,
  `icon` varchar(50) DEFAULT 'toolbox',
  `line` varchar(150) NOT NULL,
  `short_title` varchar(80) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `tagline` varchar(300) DEFAULT NULL,
  `description` text NOT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `highlights` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`highlights`)),
  `show_on_home` tinyint(1) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `services_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'supplying-and-installing','toolbox','Supplying & Installing Equipments','Supplying & Installing','Equipment Supply & Installation','Importing & commissioning world-class equipment','Gigar Trading imports and professionally installs a complete portfolio of industrial equipment — BendPak car lifts, building elevators & escalators, OMIA paint booths, VTEQ vehicle test lanes, Fujitsu air conditioners and LGS duty washing machines. Every project includes site survey, supply, installation, commissioning and operator training.','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','[\"Authorized distributor of BendPak, Fujitsu, OMIA, VTEQ and Electrolux\",\"Full turnkey installation by certified technicians\",\"5-year structural warranty on major equipment\",\"Operator training included with every install\"]',1,1,1,'2026-12-05 12:28:55','2026-12-05 12:28:55'),(2,'maintenance-service','wrench','Maintenance Service','Maintenance','Preventive & Emergency Maintenance','Certified technicians, 24/7 support','Annual maintenance contracts (AMC) and 24/7 emergency call-out support for every installation. Our certified technicians perform scheduled preventive maintenance, safety inspections, parts replacement and breakdown repairs — minimizing downtime and extending equipment lifespan.','https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop','[\"Annual Maintenance Contracts (AMC) with fixed response times\",\"24\\/7 emergency breakdown call-out across Addis Ababa\",\"Genuine OEM spare parts inventory\",\"Safety inspection & certification reports\",\"On-site preventive maintenance scheduling\",\"Quarterly service reports + performance metrics\"]',1,1,2,'2026-12-05 12:28:55','2026-12-05 12:28:55'),(3,'technical-consultancy','compass','Technical Consultancy','Technical Consultancy','Workshop & Facility Design Consultancy','Engineered from day one','Our engineers help you plan, design and optimize your workshop or facility before you buy. We provide load calculations, equipment sizing, layout design, capacity planning and project cost analysis — ensuring you invest in the right equipment the first time.','https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=80&auto=format&fit=crop','[\"Workshop layout & equipment sizing consultancy\",\"Elevator load & traffic analysis for buildings\",\"Project cost estimation & ROI analysis\",\"Compliance review with Ethiopian regulations\",\"Tender specifications & RFP support\",\"On-site engineering supervision\"]',1,1,3,'2026-12-05 12:28:55','2026-12-05 12:28:55'),(4,'vehicle-inspection-test','gauge','Vehicle Inspection Test','Vehicle Inspection Test','Vehicle Inspection Test','VTEQ test lanes, certified reports','Gigar Trading operates complete VTEQ vehicle test lanes for government and private inspection centers across Ethiopia. Our certified inspectors run brake, suspension, side-slip and headlight alignment tests for commercial fleets, pre-purchase assessments and annual recertifications — issuing government-compliant inspection reports on every vehicle.','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','[\"Complete VTEQ vehicle test lane operation\",\"Brake, suspension, side-slip & headlight alignment testing\",\"Government-certified inspection reports\",\"Fleet inspection contracts with bulk pricing\",\"Pre-purchase vehicle condition assessments\",\"Annual recertification for commercial vehicles\"]',0,1,4,'2026-12-05 12:28:55','2026-12-05 12:28:55');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 15:30:29
