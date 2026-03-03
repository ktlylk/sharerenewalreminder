/**
 * Auth Middleware — JWT verification and CORS for API routes
 * Used by all protected API routes
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

// ============================================
// Allowed Origins
// ============================================
const ALLOWED_ORIGINS = [
    'https://toolthongbao.vercel.app',
    'http://localhost:5173',
    'http://localhost:4173',
];

// Also allow custom production URL from env
if (process.env.APP_URL) {
    ALLOWED_ORIGINS.push(process.env.APP_URL);
}

// ============================================
// CORS Headers
// ============================================
export function setCorsHeaders(req, res) {
    const origin = req.headers.origin;

    if (ALLOWED_ORIGINS.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else if (process.env.NODE_ENV !== 'production') {
        // In dev, allow any localhost
        if (origin && origin.startsWith('http://localhost:')) {
            res.setHeader('Access-Control-Allow-Origin', origin);
        }
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Max-Age', '86400');

    // Security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

// ============================================
// JWT Verification
// ============================================

/**
 * Verify JWT from Authorization header
 * @param {Object} req - Request object
 * @returns {Object|null} user object { id, email } or null
 */
export async function verifyAuth(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return null;

    const token = authHeader.replace('Bearer ', '');

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (error || !user) return null;
        return { id: user.id, email: user.email };
    } catch {
        return null;
    }
}

/**
 * Auth guard HOF — wraps handler and rejects if no valid token
 * @param {Function} handler - API route handler
 * @returns {Function} wrapped handler
 */
export function requireAuth(handler) {
    return async (req, res) => {
        // Set CORS headers for all requests
        setCorsHeaders(req, res);

        // Handle preflight
        if (req.method === 'OPTIONS') {
            return res.status(200).end();
        }

        const user = await verifyAuth(req);
        if (!user) {
            return res.status(401).json({
                data: null,
                error: 'Unauthorized — vui lòng đăng nhập'
            });
        }

        req.user = user;
        return handler(req, res);
    };
}
