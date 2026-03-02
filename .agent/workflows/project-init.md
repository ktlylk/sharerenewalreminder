---
description: Quy trình chuẩn phát triển dự án từ đầu với AI Agent (Antigravity)
---

# Quy trình phát triển dự án chuẩn

> Đúc kết từ quy trình xây dựng dự án Renewal Reminder App.
> Áp dụng cho mọi dự án web sử dụng AI Agent (Antigravity/Gemini).

---

## Tổng quan 7 giai đoạn

```mermaid
flowchart LR
    R["1. Research"] --> A["2. Architecture"]
    A --> D["3. Documentation"]
    D --> S["4. Agent Setup"]
    S --> F["5. Foundation"]
    F --> B["6. Build"]
    B --> P["7. Deploy"]

    style R fill:#6366F1,color:#fff
    style A fill:#8B5CF6,color:#fff
    style D fill:#A855F7,color:#fff
    style S fill:#D946EF,color:#fff
    style F fill:#EC4899,color:#fff
    style B fill:#F43F5E,color:#fff
    style P fill:#22C55E,color:#fff
```

### Quy trình SPDD cho mỗi tính năng (Research → Spec → Implementation)

> Lấy cảm hứng từ skill **SPDD** (Spec-Driven Development)

```mermaid
flowchart TD
    START(["Bắt đầu Feature"]) --> RESEARCH
    
    subgraph RESEARCH["Phase 1: Research"]
        R1["Đọc CORE_FEATURES.md"] --> R2["Đọc Rules tương ứng"]
        R2 --> R3["Phân tích hiện trạng code"]
        R3 --> R4["Tạo PRD nếu cần"]
    end

    RESEARCH --> SPEC

    subgraph SPEC["Phase 2: Spec / Planning"]
        S1["Chia nhỏ thành sub-tasks"] --> S2["Xác định files cần tạo/sửa"]
        S2 --> S3["Viết pseudocode / logic"]
        S3 --> S4["Định nghĩa Success Criteria"]
    end

    SPEC --> IMPL

    subgraph IMPL["Phase 3: Implementation"]
        I1["Tạo Fetcher"] --> I2["Tạo View"]
        I2 --> I3["Tạo Page"]
        I3 --> I4["Test & Verify"]
        I4 --> I5{"Pass?"}
        I5 -->|No| I1
        I5 -->|Yes| I6["Commit"]
    end

    IMPL --> REVIEW
    REVIEW["/code-review + /update-docs"] --> DONE(["Feature Done"])

    style RESEARCH fill:#6366F1,color:#fff
    style SPEC fill:#8B5CF6,color:#fff
    style IMPL fill:#EC4899,color:#fff
    style REVIEW fill:#22C55E,color:#fff
```

### Quy trình build 1 feature chi tiết

```mermaid
sequenceDiagram
    participant Dev as Developer/AI
    participant Docs as docs/*.md
    participant Rules as .agent/rules/
    participant Code as src/
    participant Test as Verification
    participant Track as TRACK_*.md

    Dev->>Docs: Đọc CORE_FEATURES.md (đặc tả)
    Dev->>Rules: Đọc rules tương ứng
    Dev->>Code: Tạo src/fetchers/xxxFetcher.js
    Dev->>Code: Tạo src/views/xxxView.js
    Dev->>Code: Tạo src/pages/xxxPage.js
    Dev->>Test: Test feature flow
    Test-->>Dev: Pass / Fail
    Dev->>Dev: /code-review
    Dev->>Docs: /update-docs
    Dev->>Track: Cập nhật STATUS + CHANGELOG
    Dev->>Code: git commit "feat: add xxx"
```

### Documentation Taxonomy (cấu trúc tài liệu)

```mermaid
graph TD
    HUB["docs/README.md<br/>Navigation Hub"] --> CORE
    HUB --> ARCH
    HUB --> MOD
    HUB --> GOV
    HUB --> OPS
    HUB --> REF
    HUB --> TRACK

    subgraph CORE["CORE_ Nền tảng"]
        C1["PROJECT"]
        C2["ARCHITECTURE"]
        C3["DATABASE"]
        C4["FEATURES"]
        C5["STATE_MACHINE"]
        C6["AI_CONTEXT"]
    end

    subgraph ARCH["ARCH_ Kiến trúc"]
        A1["INTEGRATIONS"]
        A2["TECHNICAL_SPECS"]
    end

    subgraph MOD["MODULE_ Chức năng"]
        M1["NOTIFICATION"]
        M2["RENEWAL"]
    end

    subgraph GOV["GOV_ Quy chuẩn"]
        G1["CODING_STANDARDS"]
        G2["UX_GUIDELINES"]
    end

    subgraph OPS["OPS_ Vận hành"]
        O1["DEPLOYMENT"]
        O2["TESTING"]
    end

    subgraph REF["REF_ Tham khảo"]
        RF1["DB_COMPARISON"]
        RF2["AI_HANDOVER"]
    end

    subgraph TRACK["TRACK_ Tiến độ"]
        T1["STATUS"]
        T2["CHANGELOG"]
        T3["DECISIONS"]
        T4["BLUEPRINT"]
    end

    style CORE fill:#6366F1,color:#fff
    style ARCH fill:#8B5CF6,color:#fff
    style MOD fill:#A855F7,color:#fff
    style GOV fill:#EC4899,color:#fff
    style OPS fill:#F97316,color:#fff
    style REF fill:#3B82F6,color:#fff
    style TRACK fill:#22C55E,color:#fff
```

### Agent Intelligence Layers (tầng kiến thức AI)

```mermaid
graph TB
    AI["AI Agent"] --> README[".agent/README.md<br/>Entry Point"]
    README --> |"Hiểu dự án"| DOCS["docs/*.md<br/>20 files"]
    README --> |"Tuân thủ quy tắc"| RULES[".agent/rules/<br/>8 rule files"]
    README --> |"Quy trình"| WF[".agent/workflows/<br/>5 workflows"]
    README --> |"Kiến thức sâu"| SKILLS[".agent/skills/<br/>19 skills"]

    RULES --> R1["Architecture"]
    RULES --> R2["Security"]
    RULES --> R3["Database"]
    RULES --> R4["..."]

    WF --> W1["/project-init"]
    WF --> W2["/code-review"]
    WF --> W3["/fixbug"]
    WF --> W4["/update-docs"]
    WF --> W5["/project-review"]

    style AI fill:#6366F1,color:#fff
    style README fill:#8B5CF6,color:#fff
    style DOCS fill:#3B82F6,color:#fff
    style RULES fill:#EF4444,color:#fff
    style WF fill:#F97316,color:#fff
    style SKILLS fill:#22C55E,color:#fff
```

### Deployment Pipeline

```mermaid
flowchart LR
    DEV["Local Dev<br/>localhost:5173"] --> |"git push"| GIT["GitHub"]
    GIT --> |"auto deploy"| VERCEL["Vercel<br/>Production"]
    VERCEL --> API["Serverless<br/>API Routes"]
    VERCEL --> STATIC["Static<br/>PWA Assets"]
    API --> SUPA["Supabase<br/>PostgreSQL"]
    API --> PUSH["Web Push<br/>VAPID"]
    API --> TG["Telegram<br/>Bot API"]
    VERCEL --> |"cron 8h VN"| CRON["Cron Job<br/>Check Renewals"]
    CRON --> SUPA
    CRON --> PUSH
    CRON --> TG

    style DEV fill:#6366F1,color:#fff
    style GIT fill:#333,color:#fff
    style VERCEL fill:#000,color:#fff
    style SUPA fill:#3ECF8E,color:#fff
    style PUSH fill:#F97316,color:#fff
    style TG fill:#0088CC,color:#fff
    style CRON fill:#EAB308,color:#000
```

---

## Giai đoạn 1: Research & Requirements (Nghiên cứu)

### Mục tiêu

Hiểu rõ vấn đề, xác định yêu cầu, và so sánh các giải pháp kỹ thuật.

### Các bước

1. **Phân tích vấn đề**: mô tả problem statement rõ ràng.
2. **Xác định user stories**: liệt kê tính năng từ góc nhìn người dùng.
3. **So sánh tech stack**: tạo bảng comparison cho mỗi layer.
   - Frontend framework
   - Database
   - Hosting / Backend
   - Notification channels
   - CSS / UI library
4. **Chọn tech stack**: đưa ra quyết định dựa trên tiêu chí (cost, latency, DX, ecosystem).
5. **Tìm architecture reference**: nghiên cứu repo mẫu hoặc design pattern phù hợp.

### Output

- Danh sách tính năng
- Bảng so sánh tech stack
- Quyết định kỹ thuật (ADRs)
- Architecture reference (nếu có)

---

## Giai đoạn 2: Architecture Design (Thiết kế kiến trúc)

### Mục tiêu

Thiết kế kiến trúc hệ thống, data model, và component mapping.

### Các bước

1. **System Architecture**: vẽ sơ đồ tổng quan (dùng Mermaid diagram).
2. **Database Schema**: thiết kế ER diagram, tables, indexes, queries.
3. **Component Architecture**: mapping components → files → folders.
4. **State Machines**: vẽ sơ đồ trạng thái cho các entity chính.
5. **API Design**: định nghĩa endpoints, request/response format.
6. **Integration Map**: liệt kê tất cả 3rd-party integrations.

### Output

- Architecture diagram
- Database schema (ER + SQL)
- Component mapping table
- State machine diagrams
- API endpoints list

---

## Giai đoạn 3: Documentation (Viết tài liệu)

### Mục tiêu

Tạo bộ tài liệu chuẩn hóa, dễ navigate, dễ maintain.

### Naming Convention

Dùng **UPPERCASE prefix** để phân loại:

| Prefix | Nội dung | Files |
|--------|---------|-------|
| `CORE_` | Nền tảng dự án | PROJECT, ARCHITECTURE, DATABASE, FEATURES, STATE_MACHINE, AI_CONTEXT |
| `ARCH_` | Kiến trúc chi tiết | INTEGRATIONS, TECHNICAL_SPECS |
| `MODULE_` | Modules chức năng | Theo từng module |
| `GOV_` | Quy chuẩn | CODING_STANDARDS, UX_GUIDELINES |
| `OPS_` | Vận hành | DEPLOYMENT, TESTING |
| `REF_` | Tham khảo | So sánh, handover |
| `TRACK_` | Tiến độ | STATUS, CHANGELOG, DECISIONS, BLUEPRINT |

### Các bước

1. Tạo `docs/README.md` — navigation hub, links đến tất cả files.
2. Tạo các file `CORE_*` — nền tảng dự án.
3. Tạo các file `ARCH_*` — chi tiết kỹ thuật.
4. Tạo các file `MODULE_*` — từng module.
5. Tạo các file `GOV_*` — quy chuẩn code + UX.
6. Tạo các file `OPS_*` — deployment + testing.
7. Tạo các file `REF_*` — tài liệu tham khảo.
8. Tạo các file `TRACK_*` — tracking tiến độ.

### Output

- `docs/` folder với 15-25 files chuẩn hóa
- `docs/README.md` navigation hub

---

## Giai đoạn 4: AI Agent Setup (Chuẩn bị AI)

### Mục tiêu

Cấu hình để AI Agent hiểu dự án và tuân thủ đúng quy trình khi viết code.

### Cấu trúc `.agent/`

```
.agent/
├── README.md          # Context tổng cho AI Agent
├── rules/             # Coding rules
│   ├── [architecture].md
│   ├── [components].md
│   ├── [conventions].md
│   ├── [database].md
│   ├── [security].md
│   └── ... (theo nhu cầu dự án)
├── workflows/         # Quy trình làm việc
│   ├── update-docs.md
│   ├── fixbug.md
│   ├── code-review.md
│   └── project-review.md
└── skills/            # AI Skills
    ├── 00_ui-ux/
    ├── 01_frontend/
    └── ...
```

### Các bước

1. **Chọn Skills**: từ thư viện skills, chọn các skill phù hợp cho dự án.
2. **Copy & đánh số**: copy skills vào `.agent/skills/` với prefix `00_`, `01_`...
3. **Tạo Rules**: viết coding rules cho từng khía cạnh:
   - Architecture pattern (e.g., Page/View/State, MVC, MVVM)
   - Component mapping
   - Naming conventions
   - Database patterns
   - Security rules
   - Notification / integration rules
4. **Tạo Workflows**: viết 4 workflows chuẩn:
   - `/update-docs` — cập nhật docs sau thay đổi
   - `/fixbug` — quy trình gỡ lỗi
   - `/code-review` — review code
   - `/project-review` — đánh giá tổng thể
5. **Tạo Agent README**: file context tổng, tham chiếu tới docs + rules + skills.
6. **Tạo automation scripts**: script setup skills cho team mới.

### Output

- `.agent/README.md`
- `.agent/rules/` (5-10 rule files)
- `.agent/workflows/` (4 workflow files)
- `.agent/skills/` (15-20 skills)
- `docs/skills/setup_skills.py` + `setup_skills.md`

---

## Giai đoạn 5: Foundation (Khởi tạo project)

### Mục tiêu

Project chạy được trên localhost, navigate giữa các page trống.

### Các bước

1. Init project (Vite / Next.js / framework).
2. Cài dependencies.
3. Setup CSS framework (Tailwind / custom).
4. Setup UI library (Shoelace / shadcn / MUI).
5. Setup icon library (Lucide / Phosphor).
6. Tạo folder structure theo architecture.
7. Setup routing.
8. Setup PWA (nếu cần): manifest, service worker, icons.
9. Setup linting (ESLint, Prettier).
10. Git init + first commit.

### Output

- Project skeleton chạy được
- Navigate giữa các page trống
- CSS framework + icons + components ready

---

## Giai đoạn 6: Build (Xây dựng tính năng)

### Mục tiêu

Build toàn bộ tính năng theo roadmap.

### Thứ tự build

```
Database → API → Core UI → Notifications → Advanced → Polish
```

### Quy trình cho mỗi feature

1. Đọc `CORE_FEATURES.md` — đặc tả tính năng.
2. Đọc rules tương ứng — đảm bảo tuân thủ architecture.
3. Tạo Fetcher (data layer).
4. Tạo View (UI layer).
5. Tạo Page (logic layer).
6. Test feature.
7. Chạy `/code-review`.
8. Chạy `/update-docs`.
9. Commit: `feat: add [feature name]`.

### Output

- App hoạt động đầy đủ tính năng
- Docs đã cập nhật
- Code đã review

---

## Giai đoạn 7: Deploy & Verify (Triển khai)

### Mục tiêu

App live trên production, đã test kỹ.

### Các bước

1. Setup production environment (env vars).
2. Setup production database (schema SQL).
3. Deploy production.
4. Test toàn bộ flows trên production.
5. PWA install test (iOS + Android).
6. Lighthouse audit (target >= 90).
7. Security checklist.
8. Chạy `/project-review`.
9. Cập nhật `TRACK_STATUS.md` → **PRODUCTION**.

### Output

- Production URL
- Lighthouse scores
- Project review report

---

## Checklist tổng kết

| Giai đoạn | Deliverables | Kiểm tra |
|-----------|-------------|----------|
| 1. Research | ADRs, tech comparison | Quyết định rõ ràng? |
| 2. Architecture | Diagrams, schema, mapping | Có thể code ngay? |
| 3. Documentation | 15-25 docs files | Navigate dễ? Đủ context? |
| 4. Agent Setup | Rules, workflows, skills | AI hiểu đúng? Tuân thủ? |
| 5. Foundation | Project skeleton | Chạy được trên localhost? |
| 6. Build | Full features | Tất cả flows hoạt động? |
| 7. Deploy | Production app | Lighthouse >= 90? PWA install OK? |

---

## Tips

- **Luôn viết docs TRƯỚC khi code** — docs là blueprint, code là implementation.
- **Rules > Skills** — Rules bắt buộc tuân thủ, Skills là kiến thức tham khảo.
- **Workflows giúp nhất quán** — luôn chạy `/update-docs` sau thay đổi.
- **Agent README là entry point** — AI mới vào dự án chỉ cần đọc file này.
- **Commit nhỏ, thường xuyên** — `feat:`, `fix:`, `docs:` prefix convention.
- **Review sau mỗi phase** — chạy `/project-review` trước khi sang phase mới.
