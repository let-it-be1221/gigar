<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;

class EmailSetting extends Model
{
    protected $fillable = [
        'mail_enabled',
        'recipient_emails',
        'cc_emails',
        'bcc_emails',
        'mailer',
        'smtp_host',
        'smtp_port',
        'smtp_encryption',
        'smtp_username',
        'smtp_password',
        'from_address',
        'from_name',
        'reply_to_visitor',
        'subject_prefix',
    ];

    protected $casts = [
        'mail_enabled'     => 'boolean',
        'reply_to_visitor' => 'boolean',
        'smtp_port'        => 'integer',
        'recipient_emails' => 'array',
        'cc_emails'        => 'array',
        'bcc_emails'       => 'array',
    ];

    protected $hidden = [
        'smtp_password',
    ];

    /**
     * Encrypt SMTP password on assignment; blank leaves existing intact when handled by controller.
     */
    public function setPlainSmtpPassword(?string $plain): void
    {
        $this->smtp_password = ($plain !== null && $plain !== '')
            ? Crypt::encryptString($plain)
            : null;
    }

    /**
     * Safely decrypt the stored SMTP password (returns null if unset or key mismatch).
     */
    public function getDecryptedSmtpPassword(): ?string
    {
        if (! $this->smtp_password) {
            return null;
        }
        try {
            return Crypt::decryptString($this->smtp_password);
        } catch (\Throwable $e) {
            return null;
        }
    }

    public function hasStoredPassword(): bool
    {
        return ! empty($this->smtp_password);
    }

    /**
     * Return the singleton settings record, bootstrapping defaults from .env on first access.
     */
    public static function current(): self
    {
        $record = static::first();
        if ($record) {
            return $record;
        }

        $envRecipient = env('CONTACT_RECIPIENT_EMAIL') ?: config('mail.from.address', 'info@gigartrading.com');
        $recipients = array_values(array_filter(array_map('trim', explode(',', (string) $envRecipient))));

        $defaultPort = (int) config('mail.mailers.smtp.port', 587);
        $defaultEnc  = config('mail.mailers.smtp.encryption', 'tls') ?: 'none';

        return static::create([
            'mail_enabled'     => true,
            'recipient_emails' => $recipients ?: ['info@gigartrading.com'],
            'cc_emails'        => [],
            'bcc_emails'       => [],
            'mailer'           => config('mail.default', 'smtp') ?: 'smtp',
            'smtp_host'        => config('mail.mailers.smtp.host') ?: '',
            'smtp_port'        => $defaultPort ?: 587,
            'smtp_encryption'  => $defaultEnc,
            'smtp_username'    => config('mail.mailers.smtp.username') ?: '',
            'from_address'     => config('mail.from.address', 'info@gigartrading.com') ?: '',
            'from_name'        => config('mail.from.name', 'Gigar Trading & Technical Center') ?: 'Gigar Trading & Technical Center',
            'reply_to_visitor' => true,
            'subject_prefix'   => '[Gigar Website]',
        ]);
    }
}
