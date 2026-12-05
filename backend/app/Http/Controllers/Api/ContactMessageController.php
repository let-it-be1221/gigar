<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Services\MailConfigService;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function index(Request $request)
    {
        $query = ContactMessage::query()->latest();

        if ($request->query('status') === 'unread') {
            $query->where('is_read', false);
        } elseif ($request->query('status') === 'read') {
            $query->where('is_read', true);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $messages = $query->limit(200)->get();

        return response()->json([
            'data'         => $messages,
            'total_count'  => ContactMessage::count(),
            'unread_count' => ContactMessage::where('is_read', false)->count(),
        ]);
    }

    public function toggleRead(ContactMessage $message)
    {
        $nextRead = ! $message->is_read;
        $message->update([
            'is_read' => $nextRead,
            'read_at' => $nextRead ? now() : null,
        ]);

        return response()->json(['data' => $message]);
    }

    public function markAllRead()
    {
        ContactMessage::where('is_read', false)->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['message' => 'All messages marked as read.']);
    }

    public function resend(ContactMessage $message)
    {
        $body = "Website contact enquiry (re-sent from Admin)\n\n"
            . "From: {$message->name} ({$message->email})\n"
            . 'Phone: ' . ($message->phone ?: 'n/a') . "\n"
            . 'Subject: ' . ($message->subject ?: 'n/a') . "\n\n"
            . $message->message;

        $result = MailConfigService::sendNotification(
            'New website enquiry: ' . ($message->subject ?: 'Contact'),
            $body,
            $message->email,
            $message->name
        );

        $message->update([
            'mail_sent'           => $result['sent'],
            'mail_error'          => $result['error'],
            'recipients_snapshot' => $result['recipients'],
        ]);

        if (! $result['sent']) {
            return response()->json([
                'message' => $result['error'] ?: 'Email delivery failed.',
                'data'    => $message,
            ], 422);
        }

        return response()->json([
            'message' => 'Enquiry forwarded to configured recipients.',
            'data'    => $message,
        ]);
    }

    public function destroy(ContactMessage $message)
    {
        $message->delete();

        return response()->json(['message' => 'Message deleted.']);
    }
}
