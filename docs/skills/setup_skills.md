# Hướng dẫn thiết lập Agent Skills (Full Stack)

Dự án này sử dụng hệ thống AI Agent Skills toàn diện bao gồm cả Frontend, Backend, Security, Testing, và Debugging.

## Tại sao cần setup Skills?

Thư mục `.agent/skills/skills` chứa hàng ngàn skills khác nhau. Thay vì bắt Agent quét toàn bộ, hệ thống này "nhặt" ra những skills cốt lõi và đánh số thứ tự từ `00_` đến `18_` để kích hoạt theo ưu tiên:

1. **Core Development**: UI/UX, Frontend JS, Backend API, Database
2. **Security**: Bảo mật Frontend/Backend, Audit
3. **Debugging**: Phân tích lỗi, gỡ lỗi có hệ thống
4. **Testing**: QA, Unit / E2E test cho JS
5. **Code Quality**: Clean code, refactor, architecture, code review
6. **Feature Specific**: SDK và API chuyên biệt (VD: Telegram Bot)

## Cách chạy Automation Script

Để cài đặt tự động toàn bộ môi trường skills chuẩn xác cho các thành viên mới:

1. Mở Terminal / Command Prompt
2. Chạy lệnh sau từ thư mục gốc của dự án (`toolthongbao/`):

```bash
python docs/skills/setup_skills.py
```

### Danh sách Skills sẽ được tự động cài đặt

**🎨 Core Front-end & Design**

- `00_ui-ux-pro-max`: Quy chuẩn thiết kế UI/UX hiện đại
- `01_frontend-dev-guidelines`: Tiêu chuẩn phát triển Frontend
- `02_modern-javascript-patterns`: Modern/Vanilla JS Patterns

**⚙️ Core Back-end & Infrastructure**

- `03_postgres-best-practices`: Tối ưu PostgreSQL cho Supabase
- `04_vercel-deployment`: Hướng dẫn deploy Vercel chuẩn
- `05_backend-dev-guidelines`: Tiêu chuẩn phát triển Backend
- `06_api-design-principles`: Quy tắc thiết kế API REST/Serverless

**🛡️ Security**

- `07_security-audit`: Kiểm toán bảo mật hệ thống
- `08_frontend-security-coder`: Viết code an toàn cho Frontend (chống XSS)
- `09_backend-security-coder`: Viết code an toàn cho Backend (chống Injection)

**🐛 Debugging & Error Handling**

- `10_systematic-debugging`: Gỡ lỗi hệ thống bài bản chuyên sâu
- `11_error-detective`: Phân tích và tìm nguyên nhân sâu xa của Bug

**🧪 Testing & QA**

- `12_testing-qa`: Best practices về Software Testing & QA
- `13_javascript-testing-patterns`: Các pattern viết test cho môi trường JS

**🏗️ Code Quality & Architecture**

- `14_clean-code`: Các quy tắc Clean Code (SOLID)
- `15_code-refactoring-refactor-clean`: Kỹ thuật tối ưu Code gọn gàng hơn
- `16_code-reviewer`: Tư vấn Review Code như Senior Engineer
- `17_software-architecture`: Các quy chuẩn thiết kế phần mềm, thư mục

**📲 Feature Specific**

- `18_telegram-bot-builder`: Hỗ trợ xây dựng luồng Telegram Bot cho Notification

**📐 Architecture & Workflows**

- `19_SPDD`: Spec-Driven Development (Research → Spec → Implementation)
- `20_mermaid-expert`: Tạo sơ đồ tư duy, luồng, kiến trúc bằng Mermaid
- `21_design-orchestration`: Thiết kế hệ thống, phân tích yêu cầu tổng thể
- `22_workflow-patterns`: Thiết kế quy trình tự động hóa và luồng công việc

**🌐 Open Source & Deployment Alternatives**

- `23_readme`: Viết README chuẩn mực cho dự án mã nguồn mở
- `24_environment-setup-guide`: Hướng dẫn thiết lập môi trường phát triển
- `25_docker-expert`: Docker containerization, multi-stage builds, Compose
- `26_docs-architect`: Kiến trúc tài liệu kỹ thuật chuyên sâu
- `27_wiki-onboarding`: Tạo guide onboarding cho contributor mới
- `28_deployment-procedures`: Quy trình deploy an toàn đa nền tảng
- `29_cloudflare-workers-expert`: Cloudflare Workers/Pages/D1
- `30_neon-postgres`: Neon serverless Postgres (thay thế Supabase)
- `31_render-automation`: Deploy và quản lý trên Render
- `32_vercel-deployment`: Deploy Vercel (bổ sung cho skill 04)

**📝 Documentation & CI/CD**

- `33_documentation-templates`: Template chuẩn cho README, ADR, Changelog, API docs
- `34_github-actions-templates`: GitHub Actions CI/CD templates cho OSS
- `35_tutorial-engineer`: Tạo tutorial step-by-step cho người dùng mới
- `36_wiki-page-writer`: Viết tài liệu kỹ thuật chuyên sâu với Mermaid

*(Lưu ý: Skill chuyên sâu cho Web Push không có sẵn trong base repository nên AI sẽ tự áp dụng best practices của web-push thông thường thay vì dựa vào skill riêng).*

### Ghi chú

Nên chia sẻ README này + file script `setup_skills.py` cho tất cả lập trình viên trong team để có được hệ sinh thái context-AI đồng nhất.
