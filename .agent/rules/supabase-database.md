# Supabase & Database Rules

## Client Setup

```js
// src/api.js — single instance, reuse everywhere
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

## Query Patterns

```js
// ✅ Always destructure { data, error }
const { data, error } = await supabase
    .from('renewals')
    .select('*')
    .eq('is_active', true)
    .order('expiry_date', { ascending: true });

if (error) throw error;

// ✅ Single record
const { data, error } = await supabase
    .from('renewals')
    .select('*')
    .eq('id', id)
    .single();

// ✅ Insert
const { data, error } = await supabase
    .from('renewals')
    .insert([{ name, type, expiry_date, cost }])
    .select()
    .single();

// ✅ Update
const { data, error } = await supabase
    .from('renewals')
    .update({ expiry_date: newDate, cost: newCost })
    .eq('id', id)
    .select()
    .single();

// ✅ Soft delete
const { error } = await supabase
    .from('renewals')
    .update({ is_active: false })
    .eq('id', id);
```

## Rules

| Rule | Mô tả |
|------|-------|
| Single client | Chỉ 1 instance `supabase` trong `api.js` |
| Fetcher layer | Mọi query phải qua `src/fetchers/`, không gọi trực tiếp từ Page/View |
| Error check | Luôn check `error` sau mỗi query |
| Soft delete | Dùng `is_active = false`, không `DELETE` |
| Service key | Chỉ dùng `SERVICE_KEY` trong Vercel API routes, KHÔNG ở frontend |
| ANON key | Frontend chỉ dùng `ANON_KEY` |
| Env prefix | Frontend env vars phải có prefix `VITE_` |

## Anti-patterns

```js
// ❌ Raw SQL ở frontend
await supabase.rpc('custom_query', { ... });

// ✅ Dùng query builder
await supabase.from('renewals').select('*').gte('expiry_date', today);

// ❌ Hard delete
await supabase.from('renewals').delete().eq('id', id);

// ✅ Soft delete
await supabase.from('renewals').update({ is_active: false }).eq('id', id);

// ❌ Service key ở frontend
createClient(url, SERVICE_KEY);

// ✅ Anon key ở frontend
createClient(url, ANON_KEY);
```
