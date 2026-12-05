-- Migration SQL for Plesk / phpMyAdmin deployment:
-- Creates `contact_messages` and `email_settings` tables for Gigar Trading Admin

CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject` varchar(220) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` timestamp NULL DEFAULT NULL,
  `mail_sent` tinyint(1) NOT NULL DEFAULT '0',
  `mail_error` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recipients_snapshot` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contact_messages_is_read_index` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `email_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `mail_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `recipient_emails` json DEFAULT NULL,
  `cc_emails` json DEFAULT NULL,
  `bcc_emails` json DEFAULT NULL,
  `mailer` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'smtp',
  `smtp_host` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `smtp_port` smallint unsigned DEFAULT '587',
  `smtp_encryption` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'tls',
  `smtp_username` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `smtp_password` text COLLATE utf8mb4_unicode_ci,
  `from_address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `from_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reply_to_visitor` tinyint(1) NOT NULL DEFAULT '1',
  `subject_prefix` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT '[Gigar Website]',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
