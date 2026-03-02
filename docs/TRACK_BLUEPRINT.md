# TRACK_BLUEPRINT — Roadmap thực thi dự án

> Cập nhật: **02/03/2026** | Trạng thái: **Sẵn sàng execution**

---

## Phase 1: Foundation (Khởi tạo project)

- [x] **1.1** Init Vite project (`npx create-vite`)
- [x] **1.2** Cài dependencies
  - `@supabase/supabase-js`, `@shoelace-style/shoelace`, `lucide`
  - `tailwindcss`, `@tailwindcss/vite`, `web-push` (dev)
- [x] **1.3** Setup Tailwind CSS v4 + `@theme` (colors, fonts)
- [x] **1.4** Setup Shoelace (register, dark theme)
- [x] **1.5** Tạo folder structure: `pages/`, `views/`, `fetchers/`, `lib/`
- [x] **1.6** Setup PWA: `manifest.json`, icons, `sw.js` placeholder
- [x] **1.7** Setup SPA router (hash-based) + bottom nav
- [x] **1.8** Vercel config: `vercel.json` (cron + routes)

**Output**: App skeleton chạy được trên `localhost`, navigate giữa các page trống.

---

## Phase 2: Database + API Layer

- [x] **2.1** Viết `supabase/schema.sql` (5 tables)
- [x] **2.2** Setup Supabase client (`src/api.js`)
- [x] **2.3** API routes — CRUD renewals (`api/renewals.js`)
- [x] **2.4** API routes — History (`api/renewals/[id]/history.js`)
- [x] **2.5** API routes — Analytics (`api/analytics.js`)
- [x] **2.6** API routes — Settings (`api/settings.js`)
- [x] **2.7** Fetchers: `renewalsFetcher.js`, `historyFetcher.js`, `analyticsFetcher.js`, `settingsFetcher.js`

**Output**: CRUD hoạt động qua API, data lưu Supabase.

---

## Phase 3: Core UI

- [ ] **3.1** Dashboard Page — stat cards + renewal list
- [ ] **3.2** Renewal Card View — icon, badge, countdown, actions
- [ ] **3.3** Renewal Form Page — add/edit modal (Shoelace inputs)
- [ ] **3.4** Search & Filter — text search, type chips, sort
- [ ] **3.5** Renew Modal — gia hạn action + update expiry
- [ ] **3.6** History View — bảng lịch sử gia hạn

**Output**: CRUD đầy đủ trên UI, có tìm kiếm, lọc, gia hạn, xem lịch sử.

---

## Phase 4: Advanced Features

- [ ] **4.1** Analytics Page — chi phí theo khách hàng/loại/năm
- [ ] **4.2** Settings Page — notification config, service types
- [ ] **4.3** Export/Import — JSON backup/restore
- [ ] **4.4** Reminder level calculator (`src/reminder.js`)

**Output**: Thống kê chi phí, cấu hình app, backup data.

---

## Phase 5: Notification System

- [ ] **5.1** Web Push subscribe (`src/push.js`)
- [ ] **5.2** Push subscription API (`api/push/subscribe.js`)
- [ ] **5.3** Service Worker push handler (`public/sw.js`)
- [ ] **5.4** Cron job — check renewals + send notifications
- [ ] **5.5** Telegram Bot integration
- [ ] **5.6** Notification dedup logic (`notification_log`)

**Output**: Push + Telegram gửi tự động mỗi sáng 8h.

---

## Phase 6: Polish & Deploy

- [ ] **6.1** Responsive testing (375px, 768px, 1280px)
- [ ] **6.2** Dark theme polish
- [ ] **6.3** Lighthouse PWA audit (target ≥ 90)
- [ ] **6.4** Deploy Vercel + set env vars
- [ ] **6.5** Setup Supabase production (schema SQL)
- [ ] **6.6** Setup Telegram Bot production
- [ ] **6.7** Test PWA install (iOS Safari, Android Chrome)
- [ ] **6.8** Manual test toàn bộ flows

**Output**: App live trên Vercel, cài được trên điện thoại.

---

## Ước tính thời gian

| Phase | Thời gian |
|-------|-----------|
| Phase 1: Foundation | ~2-3h |
| Phase 2: Database + API | ~2-3h |
| Phase 3: Core UI | ~4-5h |
| Phase 4: Advanced | ~2-3h |
| Phase 5: Notifications | ~3-4h |
| Phase 6: Polish + Deploy | ~2-3h |
| **Tổng** | **~15-21h** |

## Thứ tự ưu tiên

```
Phase 1 → Phase 2 → Phase 3 → Phase 5 → Phase 4 → Phase 6
(Foundation)  (Data)    (UI)    (Notify)  (Advanced)  (Deploy)
```

> Phase 5 (Notifications) nên làm trước Phase 4 (Advanced) vì đây là tính năng cốt lõi của app.
