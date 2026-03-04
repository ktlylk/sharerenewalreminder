/**
 * Account Page — Logic for account management
 * Manages: password change (2-step verify), email change, logout
 */
import { createAccountView } from '../views/accountView.js';
import { changePassword, changeEmail, verifyPassword, getUser, getAccessToken, signOut } from '../lib/authState.js';
import { navigate } from '../lib/router.js';
import { showToast } from '../lib/toast.js';

export function createAccountPage() {
    // === HANDLERS ===
    const onVerifyPassword = async (password) => {
        return await verifyPassword(password);
    };

    const onChangePassword = async (oldPassword, newPassword) => {
        const result = await changePassword(oldPassword, newPassword);
        if (!result.error) {
            showToast('Đổi mật khẩu thành công!', 'success');
        }
        return result;
    };

    const onChangeEmail = async (newEmail) => {
        const result = await changeEmail(newEmail);
        if (!result.error) {
            showToast('Link xác minh đã được gửi!', 'success');
            return { error: null, message: `Link xác minh đã gửi tới ${newEmail}. Kiểm tra hộp thư để hoàn tất.` };
        }
        return result;
    };

    const onLogout = async () => {
        await signOut();
        navigate('/login');
    };

    // === CREATE VIEW ===
    const accountView = createAccountView({
        onVerifyPassword,
        onChangePassword,
        onChangeEmail,
        onLogout,
    });

    // Display current user email
    const user = getUser();
    if (user) {
        accountView.setUserEmail(user.email);
    }

    // Load login history
    const token = getAccessToken();
    if (token) {
        accountView.loadLoginHistory(token);
    }

    return { root: accountView.root };
}
