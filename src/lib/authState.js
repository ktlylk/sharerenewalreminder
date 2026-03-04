/**
 * Auth State — Session management, 2FA flow, account management
 * Uses Supabase Auth built-in
 * 
 * 2FA Flow: signInWithPassword() → sign out → signInWithOtp() → verifyOtp()
 * 
 * IMPORTANT: _suppressEvents flag prevents onAuthStateChange from
 * interfering during the multi-step login flow (password verify → sign out → OTP)
 */
import { supabase } from '../api.js';

// ============================================
// State
// ============================================
let authState = {
    user: null,       // { id, email, user_metadata }
    session: null,    // Supabase session object
    loading: true,    // true during initial session check
    error: null,      // error message string
    pendingEmail: null,  // email awaiting OTP verification (2FA step 2)
    step: 'credentials', // 'credentials' | 'otp' | 'authenticated'
};

const listeners = new Set();

// Flag to suppress onAuthStateChange during login flow
let _suppressEvents = false;

// ============================================
// Pub/Sub
// ============================================
export function onAuthChange(callback) {
    listeners.add(callback);
    // Immediately fire with current state so late subscribers don't miss initial auth
    if (!authState.loading) {
        callback({ ...authState });
    }
    return () => listeners.delete(callback);
}

function notify() {
    listeners.forEach(fn => fn({ ...authState }));
}

// ============================================
// Initialize Auth
// ============================================
export function initAuth() {
    // Listen for auth state changes (login, logout, token refresh)
    supabase.auth.onAuthStateChange((event, session) => {
        // Skip events during login flow to prevent race conditions
        if (_suppressEvents) {
            console.log('[Auth] Suppressed event:', event);
            return;
        }

        authState = {
            ...authState,
            user: session?.user ?? null,
            session: session,
            loading: false,
            error: null,
            step: session ? 'authenticated' : authState.step,
            pendingEmail: session ? null : authState.pendingEmail,
        };
        notify();
    });

    // Check existing session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
        authState = {
            ...authState,
            user: session?.user ?? null,
            session: session,
            loading: false,
            step: session ? 'authenticated' : 'credentials',
        };
        notify();
    });
}

// ============================================
// Sign In — Step 1: Password verification
// ============================================
export async function signIn(email, password) {
    authState = { ...authState, loading: true, error: null };
    notify();

    try {
        // Check if 2FA is enabled from DB settings
        const { data: settingRows } = await supabase
            .from('settings')
            .select('value')
            .eq('key', 'two_factor_enabled')
            .maybeSingle();

        const twoFactorEnabled = settingRows?.value !== false;

        if (!twoFactorEnabled) {
            // === Password-only login (2FA disabled) ===
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) {
                authState = { ...authState, loading: false, error: translateError(error.message) };
                notify();
                logLoginAttempt(email, 'failed');
                return { error: authState.error };
            }

            authState = {
                ...authState,
                loading: false,
                error: null,
                pendingEmail: null,
                step: 'authenticated',
                user: data.user,
                session: data.session,
            };
            notify();
            logLoginAttempt(email, 'success');
            return { error: null };
        }

        // === 2FA flow (default) ===
        // Suppress auth events during the login flow
        // (signInWithPassword triggers SIGNED_IN, signOut triggers SIGNED_OUT)
        _suppressEvents = true;

        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            _suppressEvents = false;
            authState = { ...authState, loading: false, error: translateError(error.message) };
            notify();
            logLoginAttempt(email, 'failed');
            return { error: authState.error };
        }

        // Password valid → sign out immediately (we don't want auto-login)
        // then send OTP for 2FA
        await supabase.auth.signOut();

        // Re-enable events before sending OTP
        _suppressEvents = false;

        // Send OTP email (6-digit code)
        const { error: otpError } = await supabase.auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: false,
            }
        });

        if (otpError) {
            authState = { ...authState, loading: false, error: translateError(otpError.message) };
            notify();
            return { error: authState.error };
        }

        // Move to OTP step
        authState = {
            ...authState,
            loading: false,
            error: null,
            pendingEmail: email,
            step: 'otp',
            user: null,
            session: null,
        };
        notify();
        return { error: null };
    } catch (err) {
        _suppressEvents = false;
        authState = { ...authState, loading: false, error: 'Đã xảy ra lỗi, vui lòng thử lại' };
        notify();
        return { error: authState.error };
    }
}

// ============================================
// Verify OTP — Step 2: 2FA
// ============================================
export async function verifyOtp(token) {
    if (!authState.pendingEmail) {
        return { error: 'Không có email chờ xác minh' };
    }

    authState = { ...authState, loading: true, error: null };
    notify();

    try {
        const { data, error } = await supabase.auth.verifyOtp({
            email: authState.pendingEmail,
            token: token,
            type: 'email',
        });

        if (error) {
            authState = { ...authState, loading: false, error: translateError(error.message) };
            notify();
            return { error: authState.error };
        }

        // Successfully verified — set authenticated state
        authState = {
            ...authState,
            loading: false,
            error: null,
            pendingEmail: null,
            step: 'authenticated',
            user: data.user,
            session: data.session,
        };
        notify();
        logLoginAttempt(data.user?.email || authState.pendingEmail, 'success');
        return { error: null };
    } catch (err) {
        authState = { ...authState, loading: false, error: 'Mã OTP không hợp lệ' };
        notify();
        return { error: authState.error };
    }
}

// ============================================
// Resend OTP
// ============================================
export async function resendOtp() {
    if (!authState.pendingEmail) return { error: 'Không có email chờ xác minh' };

    try {
        const { error } = await supabase.auth.signInWithOtp({
            email: authState.pendingEmail,
            options: { shouldCreateUser: false },
        });

        if (error) return { error: translateError(error.message) };
        return { error: null };
    } catch {
        return { error: 'Không thể gửi lại mã, vui lòng thử lại' };
    }
}

// ============================================
// Sign Out
// ============================================
export async function signOut() {
    await supabase.auth.signOut();
    authState = {
        user: null,
        session: null,
        loading: false,
        error: null,
        pendingEmail: null,
        step: 'credentials',
    };
    notify();
}

// ============================================
// Account Management
// ============================================

/**
 * Verify current password — uses signInWithPassword to check
 * @param {string} password
 */
export async function verifyPassword(password) {
    try {
        const user = getUser();
        if (!user?.email) return { error: 'Chưa đăng nhập' };

        _suppressEvents = true;
        const { error } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: password,
        });
        _suppressEvents = false;

        if (error) return { error: 'Mật khẩu không đúng' };
        return { error: null };
    } catch {
        _suppressEvents = false;
        return { error: 'Không thể xác minh, vui lòng thử lại' };
    }
}

/**
 * Change password — verifies old password first
 * @param {string} oldPassword - Current password for verification
 * @param {string} newPassword - New password
 */
export async function changePassword(oldPassword, newPassword) {
    try {
        // Step 1: Verify old password by attempting sign-in
        const user = getUser();
        if (!user?.email) return { error: 'Chưa đăng nhập' };

        _suppressEvents = true;
        const { error: verifyError } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: oldPassword,
        });
        _suppressEvents = false;

        if (verifyError) {
            return { error: 'Mật khẩu hiện tại không đúng' };
        }

        // Step 2: Update to new password
        const { error } = await supabase.auth.updateUser({
            password: newPassword,
        });

        if (error) return { error: translateError(error.message) };
        return { error: null };
    } catch {
        _suppressEvents = false;
        return { error: 'Không thể đổi mật khẩu, vui lòng thử lại' };
    }
}

/**
 * Change email — Supabase sends verification link to new email
 * Email only changes after user clicks link
 * @param {string} newEmail
 */
export async function changeEmail(newEmail) {
    try {
        const { error } = await supabase.auth.updateUser({
            email: newEmail,
        });

        if (error) return { error: translateError(error.message) };
        return { error: null };
    } catch {
        return { error: 'Không thể gửi email xác minh, vui lòng thử lại' };
    }
}

// ============================================
// Getters
// ============================================
export const getUser = () => authState.user;
export const getSession = () => authState.session;
export const isAuthenticated = () => !!authState.session;
export const getAuthState = () => ({ ...authState });
export const getAccessToken = () => authState.session?.access_token || null;

// ============================================
// Login Audit
// ============================================

/**
 * Parse user agent into readable device info
 */
function parseDeviceInfo() {
    const ua = navigator.userAgent;
    let browser = 'Unknown';
    let os = 'Unknown';

    // Detect browser
    if (ua.includes('Chrome') && !ua.includes('Edg')) browser = 'Chrome';
    else if (ua.includes('Edg')) browser = 'Edge';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
    else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';

    // Detect OS
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac OS')) os = 'macOS';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
    else if (ua.includes('Linux')) os = 'Linux';

    return `${browser} / ${os}`;
}

/**
 * Log a login attempt to the server
 * Non-blocking — errors are silently caught
 * @param {string} email
 * @param {'success'|'failed'} status
 */
async function logLoginAttempt(email, status) {
    try {
        await fetch('/api/auth/login-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                status,
                user_agent: navigator.userAgent,
                device_info: parseDeviceInfo(),
            }),
        });
    } catch {
        // Non-critical — don't block auth flow
    }
}

// ============================================
// Helpers
// ============================================
function translateError(message) {
    const MAP = {
        'Invalid login credentials': 'Email hoặc mật khẩu không đúng',
        'Email not confirmed': 'Email chưa được xác nhận',
        'Token has expired or is invalid': 'Mã OTP đã hết hạn hoặc không hợp lệ',
        'Signups not allowed for otp': 'Tài khoản không tồn tại',
        'For security purposes, you can only request this after': 'Vui lòng chờ trước khi gửi lại mã',
        'User already registered': 'Tài khoản này đã đăng ký',
    };

    for (const [key, value] of Object.entries(MAP)) {
        if (message.includes(key)) return value;
    }

    return message;
}
