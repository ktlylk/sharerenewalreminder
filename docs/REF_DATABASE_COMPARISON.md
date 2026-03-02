# REF_DATABASE_COMPARISON — So sánh Database cho Việt Nam

## Tổng quan

| Database | Region gần VN | Latency | Free Storage | Cold Start | Đề xuất |
|---|---|---|---|---|---|
| **Supabase** ⭐ | Singapore | ~20-50ms | 500MB | Cron giữ active ✅ | **#1** |
| **Neon** | Singapore | ~5ms hot / ~350ms cold | 0.5GB | Suspend 5min ⚠️ | **#2** |
| **Turso** | Tokyo | ~60ms | 5GB | Không ✅ | Backup |
| **CockroachDB** | Không rõ Asia | ? | 10GB | Không ✅ | Overkill |
| **Render** | Singapore | - | 1GB | Không ✅ | Nhỏ |
| **PlanetScale** | ❌ | - | - | - | Hủy free tier |

## Kết luận: Supabase (Singapore)

1. Singapore — gần VN nhất (~20-50ms)
2. Cold start giải quyết bởi Vercel Cron hàng ngày
3. DX tốt nhất — JS client, auto REST API, dashboard
4. Free 500MB — đủ cho vài trăm renewals
5. Ecosystem — Auth, Storage, Edge Functions sẵn sàng
