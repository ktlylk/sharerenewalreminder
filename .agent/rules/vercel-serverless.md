# Vercel Serverless & Cron Rules

## API Route Pattern

```js
// api/renewals.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,          // NO prefix VITE_
    process.env.SUPABASE_SERVICE_KEY   // SERVICE key cho backend
);

export default async function handler(req, res) {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    
    if (req.method === 'OPTIONS') return res.status(200).end();

    try {
        switch (req.method) {
            case 'GET':
                const { data } = await supabase
                    .from('renewals')
                    .select('*')
                    .eq('is_active', true);
                return res.json({ data, error: null });

            case 'POST':
                const { data: created } = await supabase
                    .from('renewals')
                    .insert([req.body])
                    .select()
                    .single();
                return res.status(201).json({ data: created, error: null });

            default:
                return res.status(405).json({ error: 'Method not allowed' });
        }
    } catch (err) {
        return res.status(500).json({ data: null, error: err.message });
    }
}
```

## Cron Job

```js
// api/cron/check-renewals.js
export default async function handler(req, res) {
    // Verify cron secret (optional nhưng recommended)
    if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check renewals logic here...
    return res.json({ sent: count });
}
```

```json
// vercel.json
{
    "crons": [{
        "path": "/api/cron/check-renewals",
        "schedule": "0 1 * * *"
    }]
}
```

## Rules

| Rule | Mô tả |
|------|-------|
| Env vars | Backend dùng `process.env.XXX` (không prefix `VITE_`) |
| Service key | Dùng `SUPABASE_SERVICE_KEY` cho backend, bypass RLS |
| Response format | Luôn `{ data, error }` |
| HTTP methods | GET/POST/PUT/DELETE, 405 cho unsupported |
| Error handling | Try/catch, return 500 với error message |
| CORS | Set headers cho cross-origin |
| Cron timezone | `0 1 * * *` = 1:00 UTC = 8:00 sáng VN |
| Cron auth | Verify `CRON_SECRET` header |
| Cold start | API functions có ~200ms cold start |
| Max duration | Free tier: 10s max execution |
