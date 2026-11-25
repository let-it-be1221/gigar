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
-- Table structure for table `carousel_slides`
--

DROP TABLE IF EXISTS `carousel_slides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `carousel_slides` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `media_type` varchar(20) NOT NULL DEFAULT 'image',
  `title` varchar(200) NOT NULL,
  `subtitle` varchar(300) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL,
  `video_poster` varchar(500) DEFAULT NULL,
  `cta_text` varchar(60) DEFAULT NULL,
  `cta_link` varchar(500) DEFAULT NULL,
  `badge` varchar(60) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `carousel_slides_is_active_sort_order_index` (`is_active`,`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carousel_slides`
--

LOCK TABLES `carousel_slides` WRITE;
/*!40000 ALTER TABLE `carousel_slides` DISABLE KEYS */;
INSERT INTO `carousel_slides` VALUES (11,'video','The Most Decorated Elevator','Elegant Design','http://localhost:8000/storage/posts/images/5u41bBYWVafVFH3yZ49BbxGswO1QbC8axpaS1kWC.jpg','http://localhost:8000/storage/posts/videos/3npEahW1A1uVEv9Amldkks8ofFv9Eu0VgJhXQkwh.mp4',NULL,'Learn more','/services','Featured Product','Elevators',1,0,'2026-11-23 08:49:42','2026-11-23 08:57:49');
/*!40000 ALTER TABLE `carousel_slides` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `customers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `logo_url` varchar(500) DEFAULT NULL,
  `cover_image` varchar(500) DEFAULT NULL,
  `sector` varchar(100) DEFAULT NULL,
  `location` varchar(120) DEFAULT NULL,
  `project_name` varchar(200) DEFAULT NULL,
  `year` year(4) DEFAULT NULL,
  `equipment_category` varchar(100) DEFAULT NULL,
  `units_installed` int(11) NOT NULL DEFAULT 1,
  `testimonial_author` varchar(120) DEFAULT NULL,
  `testimonial` text DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `customers_slug_unique` (`slug`),
  KEY `customers_is_active_sort_order_index` (`is_active`,`sort_order`),
  KEY `customers_equipment_category_index` (`equipment_category`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (1,'Hilton Addis Ababa','hilton-addis-ababa-I3a3AR','/images/customers/hilton.svg','https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80&auto=format&fit=crop','Hotel','Addis Ababa','Full VRF cooling + 14 elevators for the new tower wing',2023,'building-elevators',14,'Dawit Bekele, Facilities Manager','Gigar Trading delivered all 14 elevators and our full VRF cooling system on schedule. Their after-sales team responds within hours, not days.','<p>The Hilton Addis Ababa tower wing, completed in 2023, features 14 BendPak-traction elevators and a Fujitsu VRF air-conditioning system serving 220 guest rooms. Gigar Trading\'s team handled everything from load calculations to commissioning and operator training.</p><h3>What we delivered</h3><ul><li>14 traction elevators (6-passenger and 8-passenger configurations)</li><li>Fujitsu VRF system covering 18,000 m² across 12 floors</li><li>2-year Annual Maintenance Contract with quarterly preventive service</li><li>Operator training for 8 Hilton engineering staff</li></ul>',1,1,1,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(2,'St. Paul Hospital','st-paul-hospital-I2cdDP','/images/customers/st-paul.svg','https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1200&q=80&auto=format&fit=crop','Hospital','Addis Ababa','Sterile laundry facility + 6 elevators for the new medical wing',2022,'building-elevators',6,'Dr. Selamawit Tesfaye, Hospital Director','Sterile laundry is mission-critical for any hospital. The LGS washing machines Gigar installed have run 16 hours a day for two years without a single unplanned stop.','<p>St. Paul Hospital\'s new 9-floor medical wing opened in 2022 with 6 Gigar-supplied elevators and a full sterile-laundry facility powered by LGS duty washing machines. The system processes up to 1.2 tons of laundry per day — bedding, surgical gowns, and sterile drapes — meeting international hospital hygiene standards.</p><h3>Scope</h3><ul><li>6 MRL passenger + service elevators</li><li>4 LGS heavy-duty washing machines (50 kg each)</li><li>2 industrial dryers + 1 ironing line</li><li>5-year AMC with monthly preventive maintenance</li></ul>',1,1,2,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(3,'Bole Workshop Cooperative','bole-workshop-cooperative-gC6ide','/images/customers/bole-workshop.svg','https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=1200&q=80&auto=format&fit=crop','Workshop','Addis Ababa','Workshop fit-out with BendPak lifts + OMIA paint booth',2023,'car-lifts',8,'Yohannes G., Cooperative Chairman','We went from a small garage to a 12-bay workshop in 4 months. The BendPak lifts are rock-solid and the OMIA paint booth transformed our paint quality.','<p>Bole Workshop Cooperative represents 28 small garage owners who pooled resources to build a shared 12-bay service center. Gigar Trading designed the full fit-out: 8 BendPak two-post lifts, an OMIA paint booth, a VTEQ brake tester, and complete compressed-air and tool distribution.</p><h3>Project highlights</h3><ul><li>8 BendPak two-post lifts (4,500 kg each)</li><li>1 OMIA downdraft paint booth (8m × 5m)</li><li>1 VTEQ brake + suspension test lane</li><li>Full workshop tool & air system installation</li></ul>',1,1,3,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(4,'Federal Transport Authority','federal-transport-authority-EHmAgR','/images/customers/transport-authority.svg','https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1200&q=80&auto=format&fit=crop','Government','Addis Ababa','Nationwide GPS speed-limit device certification program',2023,'gps-speed-limit',4800,'Ato Bekele G., Compliance Department','Gigar\'s technicians installed GPS speed-limiters on 4,800 commercial vehicles across 6 regional depots — on time and on budget. Their certification reports passed every audit.','<p>As part of the national road-safety initiative, the Federal Transport Authority contracted Gigar Trading to design and execute a nationwide GPS speed-limit device certification program. The 18-month project covered 6 regional depots and 4,800+ commercial vehicles, with full compliance reporting to the Ministry of Transport.</p><h3>Program scope</h3><ul><li>4,800 GPS speed-limiters installed across 6 depots</li><li>Driver behavior scoring + fleet GPS tracking</li><li>Quarterly compliance reports to the Ministry</li><li>Annual recertification contracts</li></ul>',1,1,4,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(5,'Aya Real Estate','aya-real-estate-IaZaxl','/images/customers/aya-realestate.svg','https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80&auto=format&fit=crop','Real Estate','Addis Ababa','3 residential towers with curved-rail stair lifts + 9 elevators',2024,'building-lifts',18,'Ms. Hanna T., Project Manager','Our accessibility mandate meant every tower needed both elevators AND stair lifts. Gigar delivered both — on time, on budget, with great attention to detail.','<p>Aya Real Estate\'s three 14-floor residential towers in central Addis Ababa set a new accessibility standard for the city. Each tower has 3 MRL elevators and 3 curved-rail stair lifts for residents with mobility impairments — 18 installations in total — all supplied, installed and commissioned by Gigar Trading within 11 months.</p><h3>Scope</h3><ul><li>9 MRL elevators (3 per tower)</li><li>9 curved-rail stair lifts with 3D-measured rails</li><li>Battery backup + obstruction sensors</li><li>3-year AMC with 24/7 emergency call-out</li></ul>',1,1,5,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(6,'Mekelle Vehicle Inspection Center','mekelle-vehicle-inspection-center-OhI5CZ','/images/customers/mekelle-vic.svg','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','Government','Mekelle','Complete VTEQ vehicle test lane installation',2022,'vehicle-test-equipment',4,'Ato Tesfaye M., Center Director','Our VTEQ test lane has handled 200+ inspections per day for 2 years. The accuracy is excellent and Gigar\'s maintenance team keeps it running smoothly.','<p>The Mekelle Vehicle Inspection Center opened in 2022 with a complete VTEQ test lane supplied and installed by Gigar Trading. The center now processes 200+ vehicle inspections per day — brakes, suspension, side-slip, headlight alignment — with measurement accuracy meeting international standards.</p><h3>What was installed</h3><ul><li>Brake tester (per-wheel force + imbalance)</li><li>Suspension tester</li><li>Side-slip plate</li><li>Headlight aligner + control software</li></ul>',1,1,6,'2026-10-26 15:57:13','2026-11-23 10:01:43'),(7,'Addis Car Service','addis-car-service-JxxRwB','https://picsum.photos/seed/addis-car-service/240/120','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&auto=format&fit=crop','Workshop','Addis Ababa','Premium paint shop with OMIA booth + prep area',2023,'paint-booths',1,'Mr. Robel A., Owner','Our paint quality jumped from average to premium after installing the OMIA booth. Dust inclusions dropped to zero and customer satisfaction soared.','<p>Addis Car Service built a premium paint shop in 2023 to target insurance fleet contracts. The centerpiece is an OMIA downdraft paint booth with temperature and humidity control, supplied and installed by Gigar Trading. The shop now handles 30+ premium paint jobs per month with zero dust inclusions.</p><h3>Scope</h3><ul><li>OMIA downdraft paint booth (7m × 4m)</li><li>Prep area with compressed-air system</li><li>Foundation + exhaust ducting + air-balance certification</li><li>Operator training + 1-year AMC</li></ul>',0,1,7,'2026-10-26 15:57:13','2026-10-26 15:57:13'),(8,'Awash Hospital Laundry','awash-hospital-laundry-ZOKgry','https://picsum.photos/seed/awash-hospital/240/120','https://images.unsplash.com/photo-1626806787461-102c1b82f9ed?w=1200&q=80&auto=format&fit=crop','Hospital','Awash','Sterile laundry facility with LGS industrial machines',2024,'facility-equipment',6,'Sister Marta, Operations Lead','Reliable sterile laundry is non-negotiable for a hospital. Gigar\'s LGS machines have run 18 hours a day with zero unplanned downtime — exceptional equipment.','<p>Awash Hospital\'s new central laundry facility opened in 2024 with a full suite of LGS industrial washing machines supplied and installed by Gigar Trading. The facility processes 2.5 tons of hospital laundry daily — bedding, surgical gowns, sterile drapes — meeting international hospital hygiene standards.</p><h3>Scope</h3><ul><li>4 LGS washing machines (80 kg each)</li><li>2 industrial dryers (120 kg capacity)</li><li>1 ironing + folding line</li><li>2-year AMC with monthly preventive maintenance</li></ul>',0,1,8,'2026-10-26 15:57:13','2026-10-26 15:57:13'),(9,'Bole Tower Residences','bole-tower-residences-u21O4U','https://picsum.photos/seed/bole-tower/240/120','https://images.unsplash.com/photo-1486325212027-8081c485f223?w=1200&q=80&auto=format&fit=crop','Real Estate','Addis Ababa','6 MRL elevators for 18-floor residential tower',2023,'building-elevators',6,NULL,NULL,'<p>6 MRL elevators installed across the 18-floor Bole Tower Residences, with full commissioning and operator training.</p>',0,1,9,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(10,'Sarbet Office Complex','sarbet-office-complex-XCKH1L','https://picsum.photos/seed/sarbet/240/120','https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop','Commercial','Addis Ababa','4 traction elevators for 14-floor office complex',2022,'building-elevators',4,NULL,NULL,'<p>4 traction elevators installed for a Sarbet commercial office complex, with regenerative drives for energy efficiency.</p>',0,1,10,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(11,'Megenagna Plaza','megenagna-plaza-ojjM2i','https://picsum.photos/seed/megenagna/240/120','https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&q=80&auto=format&fit=crop','Commercial','Addis Ababa','3 hydraulic elevators for low-rise commercial plaza',2023,'building-elevators',3,NULL,NULL,'<p>3 hydraulic elevators installed at a Megenagna low-rise commercial plaza — simpler, more affordable system for 2-5 floor buildings.</p>',0,1,11,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(12,'Cascade Apartments','cascade-apartments-OumiN7','https://picsum.photos/seed/cascade/240/120','https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200&q=80&auto=format&fit=crop','Real Estate','Addis Ababa','2 curved-rail stair lifts for accessibility retrofit',2024,'building-lifts',2,NULL,NULL,'<p>2 curved-rail stair lifts installed at Cascade Apartments to restore independent mobility for elderly residents.</p>',0,1,12,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(13,'Lideta Senior Care','lideta-senior-care-VAQB3m','https://picsum.photos/seed/lideta/240/120','https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop','Healthcare','Addis Ababa','3 straight-rail stair lifts for senior care facility',2023,'building-lifts',3,NULL,NULL,'<p>3 straight-rail stair lifts installed across the Lideta Senior Care facility, completed in a single day per unit.</p>',0,1,13,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(14,'Piazza Body Shop','piazza-body-shop-hVJR4G','https://picsum.photos/seed/piazza-body/240/120','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&auto=format&fit=crop','Workshop','Addis Ababa','OMIA downdraft paint booth for body shop',2023,'paint-booths',1,NULL,NULL,'<p>OMIA downdraft paint booth installed at Piazza Body Shop, with foundation prep and air-balance certification.</p>',0,1,14,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(15,'Mercato Auto Paint','mercato-auto-paint-mtr2IW','https://picsum.photos/seed/mercato/240/120','https://images.unsplash.com/photo-1607860108856-3715d4e1c0a2?w=1200&q=80&auto=format&fit=crop','Workshop','Addis Ababa','OMIA paint booth + prep area',2022,'paint-booths',1,NULL,NULL,'<p>OMIA paint booth + full prep area installed for Mercato Auto Paint, a 3-bay workshop serving insurance fleet contracts.</p>',0,1,15,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(16,'Dire Dawa Inspection Center','dire-dawa-inspection-center-uPH6sK','https://picsum.photos/seed/dire-dawa/240/120','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','Government','Dire Dawa','VTEQ vehicle test lane installation',2023,'vehicle-test-equipment',4,NULL,NULL,'<p>Complete VTEQ test lane installed at the Dire Dawa Vehicle Inspection Center — brakes, suspension, side-slip, headlight alignment.</p>',0,1,16,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(17,'Adama VIC','adama-vic-9YpNk8','https://picsum.photos/seed/adama-vic/240/120','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop','Government','Adama','VTEQ test lane for Adama Vehicle Inspection Center',2024,'vehicle-test-equipment',4,NULL,NULL,'<p>VTEQ test lane installed at Adama VIC, processing 180+ vehicle inspections per day with international-standard accuracy.</p>',0,1,17,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(18,'Sheraton Addis','sheraton-addis-eKgFEE','https://picsum.photos/seed/sheraton/240/120','https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1200&q=80&auto=format&fit=crop','Hotel','Addis Ababa','Fujitsu VRF cooling + LGS laundry equipment',2024,'facility-equipment',12,NULL,NULL,'<p>Full facility equipment refresh at Sheraton Addis — 8 Fujitsu VRF indoor units and 4 LGS industrial washing machines for the central laundry.</p>',0,1,18,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(19,'Hayat Hospital','hayat-hospital-DidRcJ','https://picsum.photos/seed/hayat/240/120','https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&q=80&auto=format&fit=crop','Hospital','Addis Ababa','VRF air conditioning for medical wing',2023,'facility-equipment',18,NULL,NULL,'<p>Fujitsu VRF system installed across 18 indoor zones at Hayat Hospital new medical wing, with simultaneous heating and cooling for patient comfort.</p>',0,1,19,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(20,'Cascade Hotel Bahir Dar','cascade-hotel-bahir-dar-qWoBYY','https://picsum.photos/seed/cascade-bahirdar/240/120','https://images.unsplash.com/photo-1551882547-ff40c63feebb?w=1200&q=80&auto=format&fit=crop','Hotel','Bahir Dar','VRF AC + laundry facility',2024,'facility-equipment',10,NULL,NULL,'<p>6 Fujitsu VRF indoor units + 4 LGS washing machines installed at Cascade Hotel Bahir Dar, with full preventive-maintenance contract.</p>',0,1,20,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(21,'Gish Abay Tower','gish-abay-tower-Xt9hSn','https://picsum.photos/seed/gish-abay/240/120','https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80&auto=format&fit=crop','Real Estate','Addis Ababa','8 MRL elevators + lobby modernization',2024,'building-elevators',8,NULL,NULL,'<p>8 MRL elevators installed at Gish Abay Tower, a 22-floor mixed-use development in central Addis Ababa.</p>',0,1,21,'2026-10-31 07:57:24','2026-10-31 07:57:24'),(22,'Gotera Intersection Complex','gotera-intersection-complex-bzM1no','https://picsum.photos/seed/gotera/240/120','https://images.unsplash.com/photo-1517089592096-fd1a7ca5e7a2?w=1200&q=80&auto=format&fit=crop','Commercial','Addis Ababa','4 traction elevators + 2 service elevators',2023,'building-elevators',6,NULL,NULL,'<p>6 elevators installed at the Gotera Intersection Complex — 4 traction passenger units + 2 heavy-duty service elevators.</p>',0,1,22,'2026-10-31 07:57:24','2026-10-31 07:57:24');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2024_01_01_000001_create_users_table',1),(2,'2024_01_01_000002_create_posts_table',1),(3,'2024_01_01_000003_create_carousel_slides_table',1),(4,'2026_10_26_172239_create_personal_access_tokens_table',2),(5,'2024_01_01_000004_create_customers_table',3),(6,'2024_01_01_000005_add_video_fields_to_carousel_slides_table',4),(7,'2025_01_01_000001_add_video_url_to_carousel_slides',4),(8,'2026_11_20_000001_create_subscribers_table',5),(9,'2026_11_23_113636_make_image_url_nullable_on_carousel_slides',6),(10,'2026_11_23_145756_add_username_and_status_to_users_table',7),(11,'2026_11_24_094633_make_user_id_nullable_on_posts_table',8);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES ('gezahegnnigatuassefa1221@gmail.com','$2y$12$YU1bJ7ctMm8v0y0kZ/xi5eou7NG/BZDwwW/4JzLh6EV8MD65y0sLa','2026-11-24 11:57:58');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (11,'App\\Models\\User',1,'admin-token','18e70dc36e1c713ff4d27f883b64d39ce14b62eff44a675f94480249e41dfe90','[\"admin\"]','2026-10-26 15:09:40','2026-11-25 15:09:39','2026-10-26 15:09:39','2026-10-26 15:09:40'),(18,'App\\Models\\User',1,'admin-token','0c6ddad782f21a1343066d88f038711df0b7c1ba32e92cf8fc63b0544172357f','[\"admin\"]',NULL,'2026-12-23 11:17:25','2026-11-23 11:17:25','2026-11-23 11:17:25'),(20,'App\\Models\\User',1,'admin-token','b8087e1d3ceeb50d2125d5367ccf4fa327635ead0112d9e85021a90f554894eb','[\"admin\"]','2026-11-23 12:15:10','2026-12-23 12:15:08','2026-11-23 12:15:08','2026-11-23 12:15:10'),(21,'App\\Models\\User',1,'admin-token','29b3d4cd33b96e633fd4e5a05234aec33bf8084783fc14b5485d6313f7ed4ba8','[\"admin\"]','2026-11-23 12:16:05','2026-12-23 12:16:04','2026-11-23 12:16:04','2026-11-23 12:16:05'),(22,'App\\Models\\User',1,'admin-token','4422c4232b7b97c7affc35906e6c849a0d305c5069a1a50253f215cb81491dff','[\"admin\"]','2026-11-23 12:17:55','2026-12-23 12:17:54','2026-11-23 12:17:54','2026-11-23 12:17:55'),(23,'App\\Models\\User',1,'admin-token','f23b31d2b5add30ae1253558f4ec752c25ccd21c6f7eac63eb6ecf86d47d9d2b','[\"admin\"]','2026-11-23 12:18:12','2026-12-23 12:18:11','2026-11-23 12:18:11','2026-11-23 12:18:12'),(27,'App\\Models\\User',1,'auth-token','4ab79d9d567d274e1f20e9923529ce7549f10ff01da9af518dc30f22d32a5a41','[\"admin\",\"staff\"]','2026-11-24 07:41:30','2026-12-24 07:41:20','2026-11-24 07:41:20','2026-11-24 07:41:30'),(28,'App\\Models\\User',5,'auth-token','70285c09e5729e5cb6feecaac1ef7de9c1726dcbf4c37a8776e3eebef62c9c57','[\"staff\"]','2026-11-24 07:41:28','2026-12-24 07:41:25','2026-11-24 07:41:25','2026-11-24 07:41:28'),(32,'App\\Models\\User',6,'auth-token','69fb119cb14520817ae5810a805a8f3a6cf9c2b23cc19dfbe1d89377790f0d35','[\"staff\"]','2026-11-24 12:51:54','2026-12-24 08:37:45','2026-11-24 08:37:45','2026-11-24 12:51:54'),(33,'App\\Models\\User',1,'auth-token','d12c5a0a15d5a084445602b78be8ce7173fbdf0d9dc3c1e6cb0cafbf279c8dff','[\"admin\",\"staff\"]',NULL,'2026-12-24 08:54:57','2026-11-24 08:54:57','2026-11-24 08:54:57');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `posts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `excerpt` varchar(500) DEFAULT NULL,
  `description` longtext NOT NULL,
  `media_type` enum('image','video','youtube','none') NOT NULL DEFAULT 'none',
  `media_url` varchar(500) DEFAULT NULL,
  `media_poster` varchar(500) DEFAULT NULL,
  `category` varchar(120) DEFAULT NULL,
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`tags`)),
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `published_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `posts_slug_unique` (`slug`),
  KEY `posts_status_published_at_index` (`status`,`published_at`),
  KEY `posts_slug_index` (`slug`),
  KEY `posts_category_index` (`category`),
  KEY `posts_user_id_foreign` (`user_id`),
  CONSTRAINT `posts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES (2,1,'How GPS Speed-Limit Devices Are Transforming Ethiopian Fleet Safety','gps-speed-limit-fleet-safety','A deep dive into how GPS speed-limiting devices from Gigar Trading are helping transport operators cut accidents, save fuel and meet national compliance.','<p>Road safety is one of the most pressing challenges for Ethiopian transport operators. According to the Federal Transport Authority, speeding remains the single largest contributor to commercial fleet accidents. That\'s why Gigar Trading has invested in bringing certified <strong>GPS speed-limiting technology</strong> to the local market.</p><h3>How the technology works</h3><p>A GPS speed-limiter connects to the vehicle\'s engine management system and uses real-time satellite positioning to enforce a maximum speed set by the operator or regulator. Unlike mechanical limiters, GPS-based devices adapt to road class, location and time of day — enabling smarter, context-aware speed control.</p><h3>Why operators are upgrading</h3><ul><li><strong>Insurance premium reductions</strong> of up to 20% for fleets with certified limiters installed</li><li>Fuel savings of 8-12% by eliminating high-speed operation</li><li>Live GPS tracking with route replay and driver-behavior scoring</li><li>Full compliance with Ministry of Transport speed-limit regulations</li></ul><p>Our technicians install and calibrate each device on-site, and our after-sales team handles annual recertification. Get in touch to schedule a free fleet assessment.</p>','image','https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80&auto=format&fit=crop',NULL,'Safety','[\"GPS\",\"Speed Limit\",\"Fleet Management\",\"Safety\"]',1,'published','2026-10-24 08:05:26','2026-10-24 14:15:30','2026-10-31 08:05:26'),(4,1,'Building Elevators 101: Choosing the Right System for Your Building','building-elevators-101-guide','A practical buyer\'s guide to traction, hydraulic and MRL elevators — and how to choose the right system for your building in Ethiopia.','<p>Selecting the right elevator for a building is one of the most consequential decisions in any construction project. The wrong choice leads to higher energy bills, slower passenger flow and costly retrofits. Here\'s a practical overview of the three main elevator technologies we supply.</p><h3>1. Traction elevators</h3><p>Best for mid- to high-rise buildings (6+ floors). Traction systems use steel ropes and a counterweight, offering smooth rides and high energy efficiency when paired with regenerative drives.</p><h3>2. Hydraulic elevators</h3><p>Ideal for low-rise buildings (2-5 floors) where speed is less critical. Hydraulic systems are simpler, more affordable to install, and easier to maintain — perfect for residential villas and small clinics.</p><h3>3. Machine-Room-Less (MRL) elevators</h3><p>The modern compromise: MRL elevators combine the efficiency of traction systems with the space savings of not needing a separate machine room. Most new mid-rise commercial buildings today choose MRL.</p><p>Our elevator division supplies all three technologies with full installation, annual maintenance contracts and 24/7 emergency call-out support. Schedule a consultation with our engineers to find the right system for your building.</p>','image','https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80&auto=format&fit=crop',NULL,'Guides','[\"Elevators\",\"Building\",\"Guide\",\"Vertical Transport\"]',0,'published','2026-10-13 08:05:26','2026-10-24 14:15:30','2026-10-31 08:05:26'),(6,1,'VTEQ Vehicle Test Lanes: Inside Our Inspection Center Installation','vteq-vehicle-test-lanes-installation','A complete walkthrough of a VTEQ vehicle test lane installation — brakes, suspension, side-slip and headlight alignment.','<p>Gigar Trading recently completed the installation of a full VTEQ vehicle test lane for a regional inspection center. This project took three weeks from foundation pour to commissioning and demonstrates the breadth of our technical capabilities.</p><h3>What\'s in a VTEQ test lane?</h3><p>A complete test lane typically includes four core measurement stations:</p><ul><li><strong>Brake tester</strong> — measures braking force per wheel and calculates imbalance</li><li><strong>Suspension tester</strong> — evaluates shock absorber performance and ride stability</li><li><strong>Side-slip plate</strong> — detects wheel alignment issues through lateral movement</li><li><strong>Headlight aligner</strong> — checks beam intensity and aim</li></ul><h3>Why VTEQ</h3><p>VTEQ is one of the world\'s most established manufacturers of vehicle inspection equipment. Their test lanes are used by government inspection bodies and private fleets across more than 50 countries, and are renowned for measurement accuracy and reliability under continuous daily use.</p><p>Our engineers handle the full installation — mechanical, electrical, software commissioning and operator training. Contact us if you\'re planning a new inspection facility or upgrading an existing test lane.</p>','image','https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80&auto=format&fit=crop',NULL,'Projects','[\"VTEQ\",\"Vehicle Inspection\",\"Test Lane\",\"Installation\"]',0,'published','2026-10-03 08:05:26','2026-10-24 14:15:30','2026-10-31 08:05:26'),(7,1,'Stair Lifts for Accessibility: Bringing Mobility Home','stair-lifts-accessibility-mobility-home','How Gigar Trading\'s stair lift solutions are restoring independence for elderly and mobility-impaired residents across Ethiopia.','<p>For elderly and mobility-impaired individuals, a single flight of stairs can become a daily barrier — preventing access to bedrooms, bathrooms and even front doors. Gigar Trading\'s stair lift division designs and installs custom stair lift solutions that restore independence and keep people in the homes they love.</p><h3>Curved vs straight rail systems</h3><p>Stair lifts come in two main configurations:</p><ul><li><strong>Straight-rail</strong> — for simple, straight staircases. Faster to install, more affordable.</li><li><strong>Curved-rail</strong> — custom-built to follow any staircase geometry, including intermediate landings and spiral sections.</li></ul><p>Every installation begins with a 3D laser measurement of the staircase, which is sent to the factory to fabricate a precision-matched rail. The result is a smooth, silent ride that fits the home perfectly.</p><h3>Safety as standard</h3><p>All our stair lifts include seatbelts, obstruction sensors, swivel seats, battery backup for power cuts, and remote controls for call-and-send operation. Installation is typically completed in a single day.</p>','image','https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop',NULL,'Accessibility','[\"Stair Lifts\",\"Accessibility\",\"Mobility\",\"Home\"]',0,'published','2026-09-26 08:05:26','2026-10-24 14:15:30','2026-10-31 08:05:26'),(10,1,'Building Lifts & Stair Lifts: Restoring Mobility at Home','building-lifts-stair-lifts-mobility-home','Straight-rail and curved-rail stair lifts designed for any staircase geometry — installed in a single day with full battery backup and obstruction sensors.','<p>For elderly residents and people with mobility impairments, a single flight of stairs can mean the difference between independent living and a costly move. Gigar Trading\'s building lifts division designs and installs stair lift systems that fit any home — straight or curved, simple or complex.</p><h3>Two rail technologies</h3><ul><li><strong>Straight-rail</strong> — for straight staircases. Faster to install, more affordable, typically completed in half a day.</li><li><strong>Curved-rail</strong> — custom-fabricated using 3D laser measurement of the staircase. Follows any geometry including intermediate landings and spiral sections.</li></ul><h3>Safety as standard</h3><p>Every Gigar stair lift includes:</p><ul><li>Seatbelt and obstruction sensors that stop the lift automatically</li><li>Swivel seat for safe entry and exit at the top and bottom of the stairs</li><li>Battery backup that completes 5-10 trips even during a power cut</li><li>Remote controls for call-and-send operation from either floor</li></ul><p>Installation is typically completed in a single day, with no structural modifications to the home. Contact our accessibility team for a free in-home assessment.</p>','image','https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80&auto=format&fit=crop',NULL,'Products','[\"Building Lifts\",\"Stair Lifts\",\"Accessibility\",\"Mobility\"]',1,'published','2026-09-09 08:05:26','2026-10-24 14:15:30','2026-10-31 08:05:26'),(13,1,'Giagr Trading Announces Its New Range of Modern Passenger Elevators!','Elevating Comfort, Safety, and Performance!','Giagr Trading introduces modern passenger elevators featuring stylish designs, reliable performance, and advanced safety solutions for residential and commercial buildings. Contact us for a quotation!','Giagr Trading is pleased to announce the introduction of its new range of modern passenger elevators, designed to meet the evolving needs of residential buildings, commercial properties, hotels, and business centers.\n\nCombining contemporary design, advanced technology, energy efficiency, and reliable performance, our elevator solutions aim to deliver a smooth, comfortable, and efficient vertical transportation experience.\n\nWhether you are developing a new building or upgrading an existing property, Giagr Trading is committed to helping you explore elevator solutions tailored to your project requirements.','image','posts/images/YZ4KnWMYGsmx8Q1oHfsyS48W6TIfF1wCjsDPSanM.jpg',NULL,'Products','[]',1,'published','2026-10-26 15:14:00','2026-10-26 15:14:09','2026-10-26 15:14:09'),(14,1,'Gigar Trading Launches Next-Generation BendPak Car Lifts in Addis Ababa','bendpak-car-lifts-launch-addis','Authorized BendPak distributor Gigar Trading brings premium two-post and four-post vehicle lifts to Ethiopian workshops, with full installation and after-sales support.','<p>Gigar Trading &amp; Technical Center is proud to announce the official launch of our next-generation <strong>BendPak car lift</strong> lineup in Addis Ababa. As the authorized distributor of BendPak equipment in Ethiopia, we are bringing world-class workshop lifting technology to local garages, service centers and industrial workshops.</p><h3>What makes BendPak different</h3><p>BendPak lifts are engineered for durability and safety. Each unit features:</p><ul><li><strong>Heavy-duty steel construction</strong> rated for vehicles up to 7,000 kg</li><li>Dual-direct drive technology for smoother, quieter operation</li><li>Automatic arm restraints and slack-cable safety systems</li><li>ASE-certified lift columns engineered for decades of daily use</li></ul><p>Our certified installation team handles everything from site assessment to commissioning, and every BendPak lift sold by Gigar Trading is backed by a 5-year structural warranty.</p><h3>Why now?</h3><p>With the rapid growth of Ethiopia\'s automotive service industry, workshops are upgrading from outdated equipment to safer, more efficient lifts. BendPak\'s advanced engineering dramatically reduces vehicle turnaround time while improving technician safety — a critical priority for modern service centers.</p><p>Visit our technical center on Ledeta Street to see a working demonstration, or contact our team at <a href=\'mailto:info@gigartrading.com\'>info@gigartrading.com</a> for a custom workshop fit-out quotation.</p>','image','https://images.unsplash.com/photo-1486006920555-c77dcf2a718e?w=1200&q=80&auto=format&fit=crop','https://images.unsplash.com/photo-1486006920555-c77dcf2a718e?w=600&q=70&auto=format&fit=crop','Products','[\"BendPak\",\"Car Lifts\",\"Garage Equipment\",\"Addis Ababa\"]',1,'published','2026-10-28 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26'),(15,1,'Behind the Scenes: Installing a Fujitsu VRF Air-Conditioning System','fujitsu-vrf-installation-behind-the-scenes','Watch our certified technicians install a multi-zone Fujitsu VRF air-conditioning system for a commercial office in central Addis Ababa.','<p>This week our team completed a full Fujitsu VRF (Variable Refrigerant Flow) installation for a 4-storey commercial building in central Addis Ababa. The video walks you through every stage of the project — from load calculation and pipe routing to commissioning and refrigerant balancing.</p><h3>Why VRF?</h3><p>VRF systems offer precise temperature control for multi-zone buildings, simultaneous heating and cooling, and energy savings of up to 30% compared to conventional chillers. For commercial projects where comfort and energy efficiency are both critical, VRF is the modern standard.</p><h3>What\'s in the video</h3><ul><li>Initial site survey and load calculation</li><li>Refrigerant pipe installation and leak testing</li><li>Indoor unit mounting and ductwork</li><li>Outdoor condenser commissioning</li><li>Final airflow balancing and remote control setup</li></ul><p>Need a custom cooling solution for your office, hotel or hospital? Gigar Trading designs, supplies and installs complete Fujitsu air-conditioning systems across Ethiopia.</p>','youtube','https://www.youtube.com/embed/6stPkCqDG2w','https://images.unsplash.com/photo-1631545806609-39d6e6d8d8d4?w=1200&q=80&auto=format&fit=crop','Projects','[\"Fujitsu\",\"Air Conditioning\",\"VRF\",\"Installation\"]',1,'published','2026-10-19 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26'),(16,1,'OMIA Paint Booths: Why Dust-Free Finishes Matter for Modern Workshops','omia-paint-booths-dust-free-finishes','A look at how OMIA paint booths deliver dust-free, temperature-controlled spray environments for professional vehicle paint shops.','<p>For any vehicle paint shop, the single biggest determinant of finish quality is the booth. OMIA paint booths — supplied and installed by Gigar Trading — create the controlled environment needed for professional-grade paintwork.</p><h3>What a paint booth actually does</h3><p>A spray booth is more than just an enclosed space. It actively manages three critical variables:</p><ul><li><strong>Airflow</strong> — downdraft ventilation removes overspray and dust, keeping the surface clean while the paint cures</li><li><strong>Temperature</strong> — paint needs to be applied at 20-25°C for optimal flow and adhesion</li><li><strong>Humidity</strong> — high humidity causes paint defects; booths control moisture to a precise setpoint</li></ul><p>Without these controls, even the best paint and the most skilled painter will struggle to produce a flawless finish. OMIA booths bring industrial-grade control to any workshop.</p><h3>Our installation process</h3><p>Each booth is sized, supplied and commissioned by Gigar Trading\'s technical team. We handle foundation preparation, electrical connections, exhaust ducting and final air-balance certification — so your booth is ready for production on day one.</p>','image','https://images.unsplash.com/photo-1565043666747-526e43e1b75e?w=1200&q=80&auto=format&fit=crop',NULL,'Products','[\"OMIA\",\"Paint Booth\",\"Workshop\",\"Quality\"]',0,'published','2026-10-09 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26'),(17,1,'Heavy-Duty Washing Machines for Hotels, Hospitals & Laundromats','heavy-duty-washing-machines-hotels-hospitals','LGS duty washing machines deliver industrial laundry capacity with low water and energy consumption.','<p>Commercial laundries operate on tight margins — every liter of water and kilowatt-hour of electricity directly affects profitability. LGS duty washing machines, supplied by Gigar Trading, are engineered specifically for the high-volume, high-reliability demands of hotels, hospitals and laundromats.</p><h3>What sets industrial washing machines apart</h3><ul><li><strong>Stainless-steel drums</strong> rated for 10,000+ operating hours</li><li>Programmable wash cycles with up to 30 pre-set recipes</li><li>High-speed extraction (up to 1000 G-factor) reduces downstream drying time</li><li>Low water consumption per cycle (as low as 18 liters per kg of laundry)</li></ul><h3>Industries we serve</h3><p>From 25 kg capacity machines for boutique hotels to 120 kg units for industrial laundries, we offer the full LGS range. Our team sizes each installation to match daily laundry volume, and provides operator training plus preventive-maintenance contracts.</p>','image','https://images.unsplash.com/photo-1626806787461-102c1b82f9ed?w=1200&q=80&auto=format&fit=crop',NULL,'Products','[\"Washing Machines\",\"Industrial\",\"Hotels\",\"Hospitals\"]',0,'published','2026-09-19 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26'),(18,1,'Facility Equipment: Complete Cooling & Laundry Solutions for Hotels','facility-equipment-cooling-laundry-hotels','From Fujitsu VRF air conditioning to industrial washing machines — Gigar Trading equips hotels, hospitals and commercial facilities with energy-efficient facility equipment.','<p>Modern facilities — hotels, hospitals, laundromats, office towers — depend on a constellation of mechanical and electrical equipment that visitors never see, but everyone feels. Gigar Trading\'s facility equipment division supplies the cooling, laundry and power systems that keep these buildings running efficiently.</p><h3>What\'s in the facility portfolio</h3><ul><li><strong>Fujitsu VRF air-conditioning</strong> — multi-zone, simultaneous heating &amp; cooling, up to 30% energy savings</li><li><strong>LGS duty washing machines</strong> — 25-120 kg capacity, programmable cycles, low water use</li><li><strong>Backup generators</strong> — 10 kVA to 500 kVA for continuous operation during outages</li><li><strong>Material handling</strong> — pallet trucks, stackers and trolleys for facility logistics</li></ul><h3>One supplier, one service contract</h3><p>Facilities that source all of this equipment from a single supplier benefit from one maintenance contract, one call-out number and one annual safety inspection. That\'s the Gigar Trading value proposition for facility managers — simplified operations and lower total cost of ownership.</p>','image','https://images.unsplash.com/photo-1631545806609-39d6e6d8d8d4?w=1200&q=80&auto=format&fit=crop',NULL,'Products','[\"Facility Equipment\",\"VRF\",\"Washing Machines\",\"Hotels\"]',1,'published','2026-09-13 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26'),(19,1,'Why Preventive Maintenance Pays: A Case Study from Our AMC Customers','why-preventive-maintenance-pays-case-study','A real-world look at how an Annual Maintenance Contract saved a 12-lift workshop 38% in downtime costs over 18 months.','<p>Workshop managers often ask us: \'Is an Annual Maintenance Contract (AMC) really worth it, or should I just call you when something breaks?\' The honest answer — backed by our customer data — is that AMC customers consistently save money and experience far less unplanned downtime.</p><h3>The case</h3><p>A 12-lift vehicle service center in Addis Ababa signed up for an AMC with us in early 2023. In the 18 months since, here\'s what changed:</p><ul><li><strong>Unplanned downtime:</strong> down 38% compared to the previous 18 months (pay-per-call model)</li><li><strong>Emergency call-outs:</strong> down from 14 to 4 per quarter</li><li><strong>Lift availability:</strong> up from 91% to 98.4%</li><li><strong>Total maintenance spend:</strong> down 21% (counting emergency repair bills)</li></ul><h3>Why preventive works</h3><p>Most lift and equipment failures are preventable — they begin as small wear-and-tear issues that, if caught during a scheduled inspection, take 15 minutes and a small part to fix. If left until breakdown, the same issue cascades into motor damage, hydraulic fluid leaks, or column stress — each a multi-thousand-dollar repair.</p><p>AMC turns unpredictable emergency spend into a predictable monthly cost. For workshops that depend on their equipment every day, that predictability is worth its weight in gold.</p>','image','https://images.unsplash.com/photo-1486006920555-c77dcf2a718e?w=1200&q=80&auto=format&fit=crop',NULL,'Maintenance Service','[\"AMC\",\"Maintenance\",\"Workshop\",\"Case Study\"]',0,'published','2026-09-03 08:05:26','2026-10-31 07:57:24','2026-10-31 08:05:26');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscribers`
--

DROP TABLE IF EXISTS `subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `subscribers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'active',
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `subscribers_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscribers`
--

LOCK TABLES `subscribers` WRITE;
/*!40000 ALTER TABLE `subscribers` DISABLE KEYS */;
INSERT INTO `subscribers` VALUES (1,'subscriber_1795506090789@example.com','active','127.0.0.1','2026-11-24 07:41:31','2026-11-24 07:41:31');
/*!40000 ALTER TABLE `subscribers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `username` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'guest',
  `status` varchar(255) NOT NULL DEFAULT 'active',
  `banned_at` timestamp NULL DEFAULT NULL,
  `ban_reason` varchar(255) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_username_unique` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Gigar Admin','admin','admin@gigartrading.com',NULL,'$2y$12$Zsix2tpb0SkBU9.tPZ7uSu0b/eYxOE5lJnzDL3/sVM28a5TpDG.iq','admin','active',NULL,NULL,NULL,NULL,'2026-10-24 14:15:30','2026-11-24 08:54:24'),(6,'Gezahegn Nigatu Assefa','geze','gezahegnnigatuassefa1221@gmail.com',NULL,'$2y$12$5LPwrZBFGhwo/N7PnSWfFu8m.Ks.dX3ngOm6aSr0UZgvuAxJjBlIa','admin','active',NULL,NULL,NULL,NULL,'2026-11-24 08:06:26','2026-11-24 11:58:40');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 11:16:58
