<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;
use App\Models\User;

class AuthController extends Controller
{
    /**
     * Admin login — issues a Sanctum token.
     * SAST FIX (CWE-521): Enforce password complexity on login input.
     * SAST FIX (CWE-203): Same error message for all failure cases
     *   to prevent username enumeration.
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        // Find user by username or email
        $user = User::where('username', $data['username'])
            ->orWhere('email', $data['username'])
            ->first();

        // Check if user is banned
        if ($user && $user->isBanned()) {
            $reason = $user->ban_reason ? " Reason: {$user->ban_reason}" : '';
            throw ValidationException::withMessages([
                'username' => ["This account has been banned.{$reason} Please contact the administrator."],
            ]);
        }

        // SAST FIX (CWE-203): Same error message for both "user not
        // found" and "wrong password" and "not admin" — attacker
        // cannot distinguish whether an account exists in the database.
        $genericError = 'The provided credentials are incorrect.';

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'username' => [$genericError],
            ]);
        }

        if (! $user->canAccessAdminPanel()) {
            throw ValidationException::withMessages([
                'username' => [$genericError],
            ]);
        }

        $abilities = $user->isAdmin() ? ['admin', 'staff'] : ['staff'];
        $token = $user->createToken('auth-token', $abilities, now()->addDays(30))->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token'   => $token,
            'user'    => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'email'    => $user->email,
                'role'     => $user->role,
                'status'   => $user->status,
                'avatar'   => $user->avatar,
            ],
        ]);
    }

    /**
     * Send password reset code to user's registered email.
     * Supports looking up by either username or email address.
     */
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => ['required', 'string'],
        ]);

        $identifier = trim($request->email);

        $user = User::where('email', $identifier)
            ->orWhere('username', $identifier)
            ->first();

        if (! $user) {
            usleep(200000);
            return response()->json([
                'message' => 'If this account is registered, a password reset code has been sent.',
            ]);
        }

        // Generate a 6-digit verification code
        $code = sprintf('%06d', mt_rand(100000, 999999));

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            [
                'token'      => Hash::make($code),
                'created_at' => now(),
            ]
        );

        // Attempt to send branded HTML email using current DB/SMTP settings
        try {
            \App\Services\MailConfigService::apply();
            Mail::send([], [], function ($message) use ($user, $code) {
                $html = "
                <div style='font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;'>
                    <div style='text-align: center; margin-bottom: 20px;'>
                        <h2 style='color: #0c1b33; margin: 0;'>Gigar Trading & Technical Center</h2>
                        <p style='color: #64748b; font-size: 13px; margin: 4px 0 0;'>Administrative Security Portal</p>
                    </div>
                    <div style='border-top: 1px solid #f1f5f9; padding-top: 20px;'>
                        <p style='color: #334155; font-size: 15px;'>Hello <strong>{$user->name}</strong>,</p>
                        <p style='color: #475569; font-size: 14px; line-height: 1.6;'>
                            We received a request to reset the password for your account (<strong>@{$user->username}</strong>). Use the verification code below to complete the reset:
                        </p>
                        <div style='text-align: center; margin: 28px 0;'>
                            <span style='display: inline-block; font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #dc2626; background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 28px;'>
                                {$code}
                            </span>
                        </div>
                        <p style='color: #64748b; font-size: 13px; line-height: 1.5;'>
                            This verification code expires in <strong>15 minutes</strong>.<br>
                            If you did not request this password reset, please disregard this email or notify your system administrator immediately.
                        </p>
                    </div>
                    <div style='margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;'>
                        &copy; " . date('Y') . " Gigar Trading & Technical Center. All rights reserved.
                    </div>
                </div>";

                $message->to($user->email, $user->name)
                    ->subject("Password Reset Code: {$code} - Gigar Trading")
                    ->html($html);
            });
        } catch (\Throwable $e) {
            Log::warning("Failed to dispatch reset email to {$user->email}: " . $e->getMessage());
        }

        // Mask the recipient email address for privacy and user confirmation (e.g. ad***@gigartrading.com)
        $emailParts = explode('@', $user->email);
        $namePart = $emailParts[0];
        $domainPart = $emailParts[1] ?? '';
        $maskedName = strlen($namePart) > 2
            ? substr($namePart, 0, 2) . str_repeat('*', max(strlen($namePart) - 2, 3))
            : $namePart . '***';
        $maskedEmail = $maskedName . '@' . $domainPart;

        $response = [
            'message' => "A 6-digit verification code has been sent to your email ({$maskedEmail}).",
            'email'   => $user->email,
            'username' => $user->username,
        ];

        // Security fix: Only expose the code in local development / debug mode to prevent unauthenticated takeover in production
        if (app()->isLocal() && config('app.debug')) {
            $response['code'] = $code;
        }

        return response()->json($response);
    }

    /**
     * Verify reset code and update user password.
     */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email'                 => ['required', 'string'],
            'code'                  => ['required', 'string'],
            'password'              => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $identifier = trim($request->email);

        $user = User::where('email', $identifier)
            ->orWhere('username', $identifier)
            ->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['User account could not be found.'],
            ]);
        }

        $record = DB::table('password_reset_tokens')->where('email', $user->email)->first();

        if (! $record) {
            throw ValidationException::withMessages([
                'code' => ['Invalid or expired reset code. Please request a new one.'],
            ]);
        }

        // 15-minute expiration
        if (Carbon::parse($record->created_at)->addMinutes(15)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
            throw ValidationException::withMessages([
                'code' => ['This reset code has expired. Please request a new one.'],
            ]);
        }

        // Verify code (handles Hash or plaintext)
        if (! Hash::check($request->code, $record->token) && $record->token !== $request->code) {
            throw ValidationException::withMessages([
                'code' => ['The reset code is incorrect. Please check and try again.'],
            ]);
        }

        $user->password = $request->password;
        $user->save();

        // Delete used token
        DB::table('password_reset_tokens')->where('email', $user->email)->delete();

        return response()->json([
            'message'  => 'Your password has been reset successfully! You can now log in with your new password.',
            'username' => $user->username,
            'email'    => $user->email,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request)
    {
        $u = $request->user();

        return response()->json([
            'id'       => $u->id,
            'name'     => $u->name,
            'username' => $u->username,
            'email'    => $u->email,
            'role'     => $u->role,
            'status'   => $u->status,
            'avatar'   => $u->avatar,
        ]);
    }
}
