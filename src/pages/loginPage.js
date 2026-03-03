/**
 * Login Page — Two-step auth: credentials → OTP verification
 * Page Layer: handles logic, delegates DOM to loginView
 */
import { createLoginView } from '../views/loginView.js';
import { signIn, verifyOtp, resendOtp, getAuthState } from '../lib/authState.js';

export function createLoginPage() {
    const state = getAuthState();

    const view = createLoginView({
        initialStep: state.step === 'otp' ? 'otp' : 'credentials',
        pendingEmail: state.pendingEmail,

        onLogin: async ({ email, password }) => {
            view.setLoading(true);
            const { error } = await signIn(email, password);
            view.setLoading(false);

            if (error) {
                view.showError(error);
            } else {
                // Move to OTP step
                view.showOtpStep(email);
            }
        },

        onVerifyOtp: async ({ otp }) => {
            view.setLoading(true);
            const { error } = await verifyOtp(otp);
            view.setLoading(false);

            if (error) {
                view.showError(error);
            }
            // Success → onAuthStateChange in app.js will redirect
        },

        onResendOtp: async () => {
            const { error } = await resendOtp();
            if (error) {
                view.showError(error);
            } else {
                view.showSuccess('Đã gửi lại mã OTP, kiểm tra email của bạn');
            }
        },
    });

    return { root: view.root };
}
