/**
 * Settings fetcher — Supabase queries for app settings
 */
import { supabase } from '../api.js';

/**
 * Fetch all settings as key-value object
 * @returns {Promise<Object>} e.g. { telegram: {...}, webpush: {...}, ... }
 */
export async function fetchSettings() {
    const { data, error } = await supabase
        .from('settings')
        .select('key, value');

    if (error) throw error;

    const settings = {};
    for (const row of data) {
        settings[row.key] = row.value;
    }
    return settings;
}

/**
 * Update a single setting
 * @param {string} key - Setting key
 * @param {*} value - New value (will be stored as JSONB)
 * @returns {Promise<Object>}
 */
export async function updateSetting(key, value) {
    const { data, error } = await supabase
        .from('settings')
        .upsert({ key, value }, { onConflict: 'key' })
        .select()
        .single();

    if (error) throw error;
    return data;
}
