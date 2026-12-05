<?php

namespace App\Services;

use App\Models\EmailSetting;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Mail;

class MailConfigService
{
    /**
     * Apply the database-backed email configuration to Laravel's runtime config
     * and purge cached mail transports so edits take effect immediately.
     */
    public static function apply(?EmailSetting $settings = null): EmailSetting
    {
        $settings = $settings ?: EmailSetting::current();

        $mailer = in_array($settings->mailer, ['smtp', 'sendmail', 'log'], true)
            ? $settings->mailer
            : (config('mail.default') ?: 'smtp');

        $encryption = match ($settings->smtp_encryption) {
            'tls', 'ssl' => $settings->smtp_encryption,
            'none', ''   => null,
            default      => config('mail.mailers.smtp.encryption'),
        };

        $host     = $settings->smtp_host ?: config('mail.mailers.smtp.host');
        $port     = $settings->smtp_port ?: config('mail.mailers.smtp.port', 587);
        $username = $settings->smtp_username !== null && $settings->smtp_username !== ''
            ? $settings->smtp_username
            : config('mail.mailers.smtp.username');
        $password = $settings->getDecryptedSmtpPassword() ?? config('mail.mailers.smtp.password');
        $fromAddr = $settings->from_address ?: config('mail.from.address', 'info@gigartrading.com');
        $fromName = $settings->from_name ?: config('mail.from.name', 'Gigar Trading & Technical Center');

        Config::set('mail.default', $mailer);
        Config::set('mail.mailers.smtp.host', $host);
        Config::set('mail.mailers.smtp.port', (int) $port);
        Config::set('mail.mailers.smtp.encryption', $encryption);
        Config::set('mail.mailers.smtp.username', $username);
        Config::set('mail.mailers.smtp.password', $password);
        Config::set('mail.from.address', $fromAddr);
        Config::set('mail.from.name', $fromName);

        // Force Laravel to rebuild the transport instance with the updated credentials.
        Mail::purge($mailer);
        if ($mailer !== 'smtp') {
            Mail::purge('smtp');
        }

        return $settings;
    }

    /**
     * Clean, validated recipient arrays from EmailSetting.
     */
    public static function resolveRecipients(EmailSetting $settings): array
    {
        $clean = fn (?array $list) => array_values(array_unique(array_filter(
            array_map('trim', $list ?? []),
            fn ($email) => filter_var($email, FILTER_VALIDATE_EMAIL) !== false
        )));

        $to  = $clean($settings->recipient_emails);
        $cc  = $clean($settings->cc_emails);
        $bcc = $clean($settings->bcc_emails);

        if (empty($to)) {
            $fallback = $settings->from_address ?: config('mail.from.address', 'info@gigartrading.com');
            if (filter_var($fallback, FILTER_VALIDATE_EMAIL)) {
                $to = [$fallback];
            }
        }

        return [
            'to'  => $to,
            'cc'  => $cc,
            'bcc' => $bcc,
        ];
    }

    /**
     * Send a plain-text notification to all configured corporate recipients.
     *
     * @return array{sent: bool, error: ?string, recipients: array}
     */
    public static function sendNotification(
        string $subject,
        string $body,
        ?string $replyToEmail = null,
        ?string $replyToName = null,
        ?EmailSetting $settings = null
    ): array {
        $settings   = self::apply($settings);
        $recipients = self::resolveRecipients($settings);

        if (! $settings->mail_enabled) {
            return [
                'sent'       => false,
                'error'      => 'Outgoing notification emails are currently paused in Admin Email Settings.',
                'recipients' => $recipients,
            ];
        }

        if (empty($recipients['to'])) {
            return [
                'sent'       => false,
                'error'      => 'No valid recipient email address is configured.',
                'recipients' => $recipients,
            ];
        }

        $prefix      = trim((string) $settings->subject_prefix);
        $fullSubject = $prefix !== '' ? "{$prefix} {$subject}" : $subject;

        try {
            Mail::raw($body, function ($m) use ($recipients, $fullSubject, $replyToEmail, $replyToName, $settings) {
                $m->to($recipients['to'])->subject($fullSubject);

                if (! empty($recipients['cc'])) {
                    $m->cc($recipients['cc']);
                }
                if (! empty($recipients['bcc'])) {
                    $m->bcc($recipients['bcc']);
                }
                if ($settings->reply_to_visitor && $replyToEmail && filter_var($replyToEmail, FILTER_VALIDATE_EMAIL)) {
                    $m->replyTo($replyToEmail, $replyToName ?: $replyToEmail);
                }
            });

            return [
                'sent'       => true,
                'error'      => null,
                'recipients' => $recipients,
            ];
        } catch (\Throwable $e) {
            return [
                'sent'       => false,
                'error'      => mb_substr($e->getMessage(), 0, 480),
                'recipients' => $recipients,
            ];
        }
    }
}
