# Page/View/State Architecture Rules

Dự án này tuân theo kiến trúc **Page/View/State Model** (lấy cảm hứng từ [vanilla-starter](https://github.com/remarcmij/vanilla-starter)) kết hợp với Vite + Supabase + PWA.

## Core Principles

1. **Page** = Logic + State + Events
2. **View** = DOM only (render + update)
3. **State** = Immutable object (tạo mới, không mutate)

## Folder Structure

```
src/
├── pages/          # Page functions (logic, state, events)
├── views/          # View functions (DOM creation + update)
├── fetchers/       # Supabase API calls
├── lib/            # Utility functions
├── main.js         # Entry point → loadApp()
├── app.js          # App init, router setup
├── api.js          # Supabase client
├── push.js         # Push subscription
├── reminder.js     # Reminder level calculator
└── styles.css      # Design system
```

## Naming Conventions

| Item | Pattern | Ví dụ |
|------|---------|-------|
| Page file | `xxxPage.js` | `dashboardPage.js` |
| Page function | `createXXXPage()` | `createDashboardPage()` |
| View file | `xxxView.js` | `renewalCardView.js` |
| View function | `createXXXView()` | `createRenewalCardView()` |
| Fetcher file | `xxxFetcher.js` | `renewalsFetcher.js` |

## Page Function Rules

```js
// src/pages/dashboardPage.js
import { createDashboardView } from '../views/dashboardView.js';
import { fetchRenewals } from '../fetchers/renewalsFetcher.js';

export function createDashboardPage() {
    // 1. Initialize state (immutable)
    let state = { renewals: [], filter: 'all', loading: true };

    // 2. Define event handlers
    const onFilterChange = (filter) => {
        state = { ...state, filter };  // immutable update
        view.update(state);
    };

    const onAddClick = () => { /* navigate */ };

    // 3. Create view with props (event handlers)
    const viewProps = { onFilterChange, onAddClick };
    const view = createDashboardView(viewProps);

    // 4. Fetch data
    fetchRenewals().then(renewals => {
        state = { ...state, renewals, loading: false };
        view.update(state);
    });

    // 5. Return Page object
    return { root: view.root, update: view.update };
}
```

### Page MUST

- Own and manage the `state` object
- Define ALL event handlers as internal functions
- Pass event handlers to View via `props`
- Call `view.update(state)` after state changes
- Handle all network requests (via fetchers)

### Page MUST NOT

- Access DOM elements directly
- Export anything other than `createXXXPage()`

## View Function Rules

```js
// src/views/dashboardView.js
export function createDashboardView(props) {
    // 1. Create DOM subtree
    const root = document.createElement('div');
    root.className = 'dashboard';
    root.innerHTML = `
        <div class="stats"></div>
        <div class="list"></div>
    `;

    const statsEl = root.querySelector('.stats');
    const listEl = root.querySelector('.list');

    // 2. Attach event handlers from props
    root.addEventListener('click', (e) => {
        if (e.target.matches('.btn-add')) props.onAddClick();
    });

    // 3. Define update function
    const update = (state) => {
        statsEl.innerHTML = renderStats(state);
        listEl.innerHTML = renderList(state);
    };

    // 4. Return View object
    return { root, update };
}
```

### View MUST

- Create and own its DOM subtree
- Define `update(state)` to re-render when state changes
- Return `{ root, update }`
- Attach event handlers received via `props`

### View MUST NOT

- Handle events (only attach handlers from props)
- Mutate or update state directly
- Make network requests
- Export anything other than `createXXXView()`

## State Management

```js
// ❌ WRONG - mutating state
state.counter++;

// ✅ CORRECT - immutable update
state = { ...state, counter: state.counter + 1 };

// ✅ CORRECT - arrays
state = { ...state, items: [...state.items, newItem] };

// ✅ CORRECT - removing from array
state = { ...state, items: state.items.filter(i => i.id !== id) };
```

## Fetcher Rules

```js
// src/fetchers/renewalsFetcher.js
import { supabase } from '../api.js';

export async function fetchRenewals() {
    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .eq('is_active', true)
        .order('expiry_date', { ascending: true });

    if (error) throw error;
    return data;
}
```

### Fetcher MUST

- Be in `src/fetchers/` folder
- Return data, throw on error
- Use Supabase client from `api.js`

## Anti-patterns (KHÔNG được làm)

| ❌ Vi phạm | ✅ Cách đúng |
|-----------|------------|
| `document.getElementById()` trong Page | Dùng View trả về `root` |
| Handle events trong View | Pass handler qua `props` |
| `state.x = newValue` | `state = { ...state, x: newValue }` |
| Fetch data trong View | Fetch trong Page, pass qua `update()` |
| Export nhiều function từ Page/View | Chỉ export `createXXX()` |
