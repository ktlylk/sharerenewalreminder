# Hướng dẫn Deploy Vercel — Renewal Reminder

## Tổng quan kiến trúc

```mermaid
graph LR
    A["Browser<br/>(Vite build)"] --> B["Vercel CDN<br/>(static files)"]
    A --> C["Vercel Functions<br/>(/api/*)"]
    C --> D["Supabase<br/>(PostgreSQL)"]
    A --> D
    E["Vercel Cron<br/>(daily 8:00 VN)"] --> C
```

- **Frontend**: Vite build → static files trên Vercel CDN
- **Backend**: Serverless functions trong thư mục `api/`
- **Cron Job**: Vercel Cron chạy lúc 01:00 UTC (08:00 VN) mỗi ngày
- **Database**: Supabase (tích hợp sẵn với Vercel)

---

## Bước 1: Chuẩn bị Git

Đảm bảo tất cả code đã commit và push lên GitHub:

```bash
git add -A
git commit -m "feat: Phase 6 — Notification System (Web Push + Telegram)"
git push origin feature/settings-export-import
```

> [!NOTE]
> Repo hiện tại: `https://github.com/ktlylk/sharerenewalreminder.git`

---

## Bước 2: Tạo project Vercel

### Cách 1: Qua Vercel Dashboard (khuyến nghị)

1. Vào [vercel.com/new](https://vercel.com/new)
2. Chọn **Import Git Repository** → tìm `ktlylk/sharerenewalreminder`
3. Cấu hình:

| Setting | Value |
|---------|-------|
| Framework Preset | **Vite** |
| Build Command | `vite build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

1. **Chưa vội nhấn Deploy** — cần thêm Environment Variables trước (Bước 3)

### Cách 2: Qua CLI

```bash
npm i -g vercel
vercel login
vercel --cwd "d:\TOOL AI\TOOL_THONGBAO\toolthongbao"
```

---

## Bước 3: Tích hợp Supabase ↔ Vercel

Supabase có tích hợp chính thức với Vercel, tự động đồng bộ env vars.

### 3a. Kết nối Supabase Integration

1. Vào [Supabase Dashboard](https://supabase.com/dashboard) → chọn project
2. Mở **Settings → Integrations → Vercel**
3. Nhấn **Connect to Vercel** → chọn project Vercel vừa tạo
4. Supabase sẽ **tự động thêm** các biến sau vào Vercel:

| Vercel Env Var | Tương ứng |
|----------------|-----------|
| `SUPABASE_URL` | URL project Supabase |
| `SUPABASE_ANON_KEY` | Public key (frontend) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service key (backend only) |

> [!IMPORTANT]
> Sau khi kết nối, kiểm tra tên biến trong Vercel. Nếu tên khác với code, cần thêm alias.

### 3b. Thêm alias cho biến Supabase

Code sử dụng tên biến sau, nếu Integration dùng tên khác thì cần thêm alias:

| Code cần | Vercel Integration tạo | Action |
|----------|----------------------|--------|
| `VITE_SUPABASE_URL` | `SUPABASE_URL` | Thêm mới |
| `VITE_SUPABASE_ANON_KEY` | `SUPABASE_ANON_KEY` | Thêm mới |
| `SUPABASE_SERVICE_KEY` | `SUPABASE_SERVICE_ROLE_KEY` | Thêm mới |

Vào **Vercel → Settings → Environment Variables** và thêm:

```
VITE_SUPABASE_URL         = (copy giá trị từ SUPABASE_URL)
VITE_SUPABASE_ANON_KEY    = (copy giá trị từ SUPABASE_ANON_KEY)
SUPABASE_SERVICE_KEY      = (copy giá trị từ SUPABASE_SERVICE_ROLE_KEY)
```

> [!TIP]
> Biến có prefix `VITE_` được Vite tự động đưa vào frontend bundle. Chỉ dùng cho giá trị public (URL, anon key).

---

## Bước 4: Thêm VAPID Environment Variables

Trong **Vercel → Settings → Environment Variables**, thêm 3 biến sau (apply cho **tất cả environments**):

```
VITE_VAPID_PUBLIC_KEY = BNJXZ0sUkUVNJkQq228GWf35hRCfn6m46x0x06cbYtG-_z9xvinGn0pvrLTenXHP-ADEtQdspFGMfC-CTR2I0P4
VAPID_PRIVATE_KEY     = Zi2f-xmom3TT7exATQ2X0Tm9A5_9DsQKNeyYZ-oNFls
VAPID_SUBJECT         = mailto:admin@example.com
```

> [!CAUTION]
> `VAPID_PRIVATE_KEY` là bí mật — **KHÔNG dùng prefix `VITE_`** để tránh lộ ra frontend.

---

## Bước 5: Deploy

### Lần đầu (nếu dùng Dashboard)

Nhấn **Deploy** sau khi đã thêm đủ env vars.

### Các lần sau

```bash
git push origin main
```

Vercel sẽ tự động build và deploy khi có push mới.

---

## Bước 6: Verify sau deploy

### ✅ Checklist

| Mục | Cách kiểm tra |
|-----|--------------|
| Frontend load | Mở URL Vercel → Dashboard hiện đúng |
| API hoạt động | Mở `https://your-app.vercel.app/api/settings` → trả JSON |
| Web Push | Vào Settings → bật thông báo → nhận subscription |
| Cron Job | Vercel Dashboard → Cron Jobs → thấy `check-renewals` scheduled |
| Telegram | Settings → bật Telegram → nhập token → gửi thử |

### Kiểm tra Cron Job

Vào **Vercel Dashboard → project → Settings → Cron Jobs**:

- Nên thấy: `check-renewals` — `0 1 * * *` (01:00 UTC = 08:00 VN)
- Nhấn **Trigger** để chạy thử ngay

> [!NOTE]
> Vercel Cron chỉ hoạt động trên **Hobby plan trở lên** (free plan hỗ trợ 1 cron job/ngày).

---

## Bước 7: Custom Domain (tùy chọn)

1. **Vercel → Settings → Domains** → nhấn **Add**
2. Nhập domain (ví dụ: `reminder.yourdomain.com`)
3. Cập nhật DNS tại nhà cung cấp domain:

```
Type: CNAME
Name: reminder
Value: cname.vercel-dns.com
```

---

## Tóm tắt Environment Variables

| Biến | Nguồn | Scope |
|------|-------|-------|
| `VITE_SUPABASE_URL` | Supabase Integration | Frontend + Build |
| `VITE_SUPABASE_ANON_KEY` | Supabase Integration | Frontend + Build |
| `SUPABASE_URL` | Supabase Integration | Backend (functions) |
| `SUPABASE_SERVICE_KEY` | Supabase Integration | Backend (functions) |
| `VITE_VAPID_PUBLIC_KEY` | Tự tạo (đã có) | Frontend + Build |
| `VAPID_PRIVATE_KEY` | Tự tạo (đã có) | Backend only |
| `VAPID_SUBJECT` | Tự tạo (đã có) | Backend only |
| `SMTP_USER` | Gmail address | Backend only |
| `SMTP_PASS` | Gmail App Password | Backend only |
