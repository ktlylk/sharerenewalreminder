/**
 * Renewal Form Page — Standalone page for creating/editing renewals
 * Used for hash routes: #/renewal/new, #/renewal/:id/edit
 * Note: Most add/edit is handled via modal in dashboardPage.
 *       This page is for direct URL navigation.
 */
import { createRenewalFormView } from '../views/renewalFormView.js';
import { createRenewal, updateRenewal, fetchRenewalById, fetchRenewals } from '../fetchers/renewalsFetcher.js';
import { navigate } from '../lib/router.js';

export function createRenewalFormPage({ mode = 'create', id = null }) {
    let state = {
        isEdit: mode === 'edit',
        formData: null,
        saving: false,
        showForm: true,
        suggestCustomers: [],
        suggestProviders: [],
    };

    const formView = createRenewalFormView({
        onSubmit: async (formData) => {
            state = { ...state, saving: true };
            formView.update(state);
            try {
                if (state.isEdit && id) {
                    await updateRenewal(id, formData);
                } else {
                    await createRenewal(formData);
                }
                navigate('/');
            } catch (err) {
                console.error('Form submit error:', err);
                state = { ...state, saving: false };
                formView.update(state);
            }
        },
        onCancel: () => {
            navigate('/');
        },
    });

    // Fetch all renewals to build suggestion lists for customer/provider dropdowns
    fetchRenewals().then(renewals => {
        const suggestCustomers = [...new Set(renewals.map(r => r.customer).filter(Boolean))].sort();
        const suggestProviders = [...new Set(renewals.map(r => r.provider).filter(Boolean))].sort();
        state = { ...state, suggestCustomers, suggestProviders };
        formView.update(state);
    }).catch(err => {
        console.error('Failed to load suggestions:', err);
    });

    // Load data for edit mode
    if (state.isEdit && id) {
        fetchRenewalById(id).then(renewal => {
            state = { ...state, formData: renewal };
            formView.update(state);

            // Update breadcrumb with actual service name
            if (renewal?.name) {
                window.dispatchEvent(new CustomEvent('breadcrumb:title', {
                    detail: { title: renewal.name }
                }));
            }
        }).catch(err => {
            console.error('Failed to load renewal:', err);
            navigate('/');
        });
    }

    // Show form immediately
    requestAnimationFrame(() => formView.update(state));

    return { root: formView.root };
}
