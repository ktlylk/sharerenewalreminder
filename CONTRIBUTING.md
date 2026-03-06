# Contributing to Renewal Reminder

Thank you for your interest in contributing! 🎉

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **Git**
- **Supabase** account (free tier) — [supabase.com](https://supabase.com)

### Setup

```bash
# 1. Fork and clone
git clone https://github.com/<your-username>/renewreminder.git
cd renewreminder

# 2. Install dependencies
npm install

# 3. Setup environment
npm run setup    # Interactive wizard

# 4. Start dev server
npm run dev      # http://localhost:5173
```

> See [README.md](README.md) for detailed setup instructions.

---

## Development Workflow

### Branch Naming

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feature/xxx` | `feature/export-csv` |
| Bug fix | `fix/xxx` | `fix/notification-duplicate` |
| Documentation | `docs/xxx` | `docs/deploy-guide` |
| Refactor | `refactor/xxx` | `refactor/fetcher-layer` |

### Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat(dashboard): add cost analytics chart
fix(cron): prevent duplicate notifications
docs(readme): add deployment alternatives
refactor(fetcher): extract common error handling
style(css): fix mobile responsive layout
chore(deps): update supabase-js to v2.99
```

### Making Changes

1. **Create a branch** from `main`:
   ```bash
   git checkout -b feature/your-feature
   ```

2. **Make your changes** following the [project conventions](docs/GOV_CODING_STANDARDS.md)

3. **Test your changes**:
   ```bash
   npm run build     # Ensure production build works
   ```

4. **Commit** with conventional commit message

5. **Push** and create a Pull Request

---

## Pull Request Guidelines

### PR Checklist

- [ ] Code follows [Page/View/State architecture](docs/CORE_ARCHITECTURE.md)
- [ ] Self-review completed
- [ ] No `console.log` left in production code
- [ ] Tested on mobile viewport
- [ ] Documentation updated (if applicable)
- [ ] Build passes (`npm run build`)

### PR Description Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] 🐛 Bug fix
- [ ] ✨ New feature
- [ ] 📝 Documentation
- [ ] ♻️ Refactoring
- [ ] 🎨 Style/UI

## Screenshots (if UI changes)
Before | After
```

---

## Architecture Overview

```
src/
├── pages/          # Logic + state (xxxPage.js)
├── views/          # UI rendering (xxxView.js)
├── fetchers/       # Data layer — API calls (xxxFetcher.js)
├── lib/            # Utilities
├── main.js         # Entry point
└── app.js          # App shell + routes
```

**Key rules:**
- **Pages** handle logic and state
- **Views** handle DOM only — no business logic
- **Fetchers** are the only files that call Supabase/API
- Use **Shoelace** Web Components for UI elements
- Use **Lucide** SVG icons (not emoji)
- Use **Tailwind CSS v4** for styling

> See [CORE_ARCHITECTURE.md](docs/CORE_ARCHITECTURE.md) for details.

---

## Reporting Issues

### Bug Reports

Please include:
1. **Steps to reproduce**
2. **Expected behavior**
3. **Actual behavior**
4. **Screenshots** (if UI related)
5. **Browser/OS** information

### Feature Requests

Feel free to open an issue with the `enhancement` label. Describe:
1. **What** you'd like
2. **Why** it would be useful
3. **How** you imagine it working

---

## Code of Conduct

1. **Be respectful** to everyone, regardless of experience level
2. **Give constructive feedback** — focus on the code, not the person
3. **Welcome newcomers** — help them get started
4. **Be patient** — everyone was a beginner once
5. **Have fun** — open source should be enjoyable!

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
