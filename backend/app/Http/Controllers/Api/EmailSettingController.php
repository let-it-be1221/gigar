<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailSetting;
use App\Services\MailConfigService;
use Illuminate\Http\Request;

class EmailSettingController extends Controller
{
    public function show()
    {
        $settings = EmailSetting::current();

        return response()->json([
            'data' => $this->serializeSettings($settings),
        ]);
    }

    public function update(Request $request)
    {
        $data = $this->validateSettings($request);
        $settings = EmailSetting::current();

        $payload = [
            'mail_enabled'     => $data['mail_enabled'],
            'recipient_emails' => $data['recipient_emails'],
            'cc_emails'        => $data['cc_emails'] ?? [],
            'bcc_emails'       => $data['bcc_emails'] ?? [],
            'mailer'           => $data['mailer'],
            'smtp_host'        => $data['smtp_host'] ?? '',
            'smtp_port'        => $data['smtp_port'] ?? 587,
            'smtp_encryption'  => $data['smtp_encryption'] ?? 'tls',
            'smtp_username'    => $data['smtp_username'] ?? '',
            'from_address'     => $data['from_address'] ?? '',
            'from_name'        => $data['from_name'] ?? 'Gigar Trading & Technical Center',
            'reply_to_visitor' => $data['reply_to_visitor'],
            'subject_prefix'   => $data['subject_prefix'] ?? '',
        ];

        $settings->fill($payload);

        if ($request->boolean('clear_password')) {
            $settings->setPlainSmtpPassword(null);
        } elseif (! empty($data['smtp_password'])) {
            $settings->setPlainSmtpPassword($data['smtp_password']);
        }

        $settings->save();
        MailConfigService::apply($settings);

        return response()->json([
            'message' => 'Email configuration saved.',
            'data'    => $this->serializeSettings($settings->fresh()),
        ]);
    }

    public function sendTest(Request $request)
    {
        $validated = $request->validate([
            'test_email'       => ['nullable', 'email', 'max:255'],
            'mail_enabled'     => ['sometimes', 'boolean'],
            'recipient_emails' => ['sometimes', 'array'],
            'recipient_emails.*' => ['email', 'max:255'],
            'cc_emails'        => ['sometimes', 'array'],
            'cc_emails.*'      => ['email', 'max:255'],
            'bcc_emails'       => ['sometimes', 'array'],
            'bcc_emails.*'     => ['email', 'max:255'],
            'mailer'           => ['sometimes', 'in:smtp,sendmail,log'],
            'smtp_host'        => ['nullable', 'string', 'max:255'],
            'smtp_port'        => ['nullable', 'integer', 'min:1', 'max:65535'],
            'smtp_encryption'  => ['nullable', 'in:tls,ssl,none'],
            'smtp_username'    => ['nullable', 'string', 'max:255'],
            'smtp_password'    => ['nullable', 'string', 'max:255'],
            'from_address'     => ['nullable', 'email', 'max:255'],
            'from_name'        => ['nullable', 'string', 'max:255'],
            'reply_to_visitor' => ['sometimes', 'boolean'],
            'subject_prefix'   => ['nullable', 'string', 'max:120'],
        ]);

        // Clone stored settings and apply any unsaved draft edits in-memory for testing.
        $settings = EmailSetting::current()->replicate();
        $settings->smtp_password = EmailSetting::current()->smtp_password;

        foreach ([
            'recipient_emails', 'cc_emails', 'bcc_emails', 'mailer', 'smtp_host',
            'smtp_port', 'smtp_encryption', 'smtp_username', 'from_address',
            'from_name', 'reply_to_visitor', 'subject_prefix',
        ] as $key) {
            if (array_key_exists($key, $validated)) {
                $settings->{$key} = $validated[$key];
            }
        }
        $settings->mail_enabled = true;

        if (! empty($validated['smtp_password'])) {
            $settings->setPlainSmtpPassword($validated['smtp_password']);
        }
        if (! empty($validated['test_email'])) {
            $settings->recipient_emails = [$validated['test_email']];
            $settings->cc_emails        = [];
            $settings->bcc_emails       = [];
        }

        $body = "This is a configuration test email sent from Gigar Trading Admin.\n\n"
            . "Mailer: {$settings->mailer}\n"
            . "Host: " . ($settings->smtp_host ?: config('mail.mailers.smtp.host')) . "\n"
            . "Port: " . ($settings->smtp_port ?: config('mail.mailers.smtp.port')) . "\n"
            . "From: " . ($settings->from_address ?: config('mail.from.address')) . "\n"
            . 'Timestamp: ' . now()->toDateTimeString() . "\n";

        $result = MailConfigService::sendNotification(
            'SMTP Configuration Test',
            $body,
            null,
            null,
            $settings
        );

        if (! $result['sent']) {
            return response()->json([
                'message'    => $result['error'] ?: 'Test email failed.',
                'recipients' => $result['recipients'],
            ], 422);
        }

        return response()->json([
            'message'    => 'Test email sent successfully to ' . implode(', ', $result['recipients']['to']) . '.',
            'recipients' => $result['recipients'],
        ]);
    }

    private function validateSettings(Request $request): array
    {
        return $request->validate([
            'mail_enabled'       => ['required', 'boolean'],
            'recipient_emails'   => ['required', 'array', 'min:1'],
            'recipient_emails.*' => ['required', 'email', 'max:255'],
            'cc_emails'          => ['nullable', 'array'],
            'cc_emails.*'        => ['email', 'max:255'],
            'bcc_emails'         => ['nullable', 'array'],
            'bcc_emails.*'       => ['email', 'max:255'],
            'mailer'             => ['required', 'in:smtp,sendmail,log'],
            'smtp_host'          => ['nullable', 'string', 'max:255'],
            'smtp_port'          => ['nullable', 'integer', 'min:1', 'max:65535'],
            'smtp_encryption'    => ['nullable', 'in:tls,ssl,none'],
            'smtp_username'      => ['nullable', 'string', 'max:255'],
            'smtp_password'      => ['nullable', 'string', 'max:255'],
            'from_address'       => ['nullable', 'email', 'max:255'],
            'from_name'          => ['nullable', 'string', 'max:255'],
            'reply_to_visitor'   => ['required', 'boolean'],
            'subject_prefix'     => ['nullable', 'string', 'max:120'],
        ]);
    }

    private function serializeSettings(EmailSetting $settings): array
    {
        return [
            'id'               => $settings->id,
            'mail_enabled'     => (bool) $settings->mail_enabled,
            'recipient_emails' => $settings->recipient_emails ?? [],
            'cc_emails'        => $settings->cc_emails ?? [],
            'bcc_emails'       => $settings->bcc_emails ?? [],
            'mailer'           => $settings->mailer ?: 'smtp',
            'smtp_host'        => $settings->smtp_host ?? '',
            'smtp_port'        => $settings->smtp_port ?? 587,
            'smtp_encryption'  => $settings->smtp_encryption ?: 'tls',
            'smtp_username'    => $settings->smtp_username ?? '',
            'has_password'     => $settings->hasStoredPassword(),
            'from_address'     => $settings->from_address ?? '',
            'from_name'        => $settings->from_name ?? '',
            'reply_to_visitor' => (bool) $settings->reply_to_visitor,
            'subject_prefix'   => $settings->subject_prefix ?? '[Gigar Website]',
            'updated_at'       => $settings->updated_at,
        ];
    }
}
