# Component Architecture Rules

## Page/View Mapping cho Renewal Reminder App

### Pages (src/pages/)

| File | Function | Mô tả |
|------|----------|-------|
| `dashboardPage.js` | `createDashboardPage()` | Dashboard chính, stat cards, renewal list |
| `renewalFormPage.js` | `createRenewalFormPage(id?)` | Form thêm/sửa renewal |
| `renewalDetailPage.js` | `createRenewalDetailPage(id)` | Chi tiết 1 renewal |
| `analyticsPage.js` | `createAnalyticsPage()` | Thống kê chi phí |
| `settingsPage.js` | `createSettingsPage()` | Settings, import/export |

### Views (src/views/)

| File | Function | Mô tả |
|------|----------|-------|
| `dashboardView.js` | `createDashboardView(props)` | Layout dashboard + stat cards |
| `renewalListView.js` | `createRenewalListView(props)` | Danh sách có search/filter |
| `renewalCardView.js` | `createRenewalCardView(props)` | Card 1 renewal item |
| `renewalFormView.js` | `createRenewalFormView(props)` | Form fields modal |
| `renewFormView.js` | `createRenewFormView(props)` | Modal gia hạn |
| `historyView.js` | `createHistoryView(props)` | Bảng lịch sử gia hạn |
| `analyticsView.js` | `createAnalyticsView(props)` | Charts + tables |
| `settingsView.js` | `createSettingsView(props)` | Settings UI |
| `navView.js` | `createNavView(props)` | Bottom navigation bar |
| `modalView.js` | `createModalView(props)` | Reusable modal wrapper |

### Fetchers (src/fetchers/)

| File | Functions |
|------|-----------|
| `renewalsFetcher.js` | `fetchRenewals()`, `fetchRenewalById(id)`, `createRenewal(data)`, `updateRenewal(id, data)`, `deleteRenewal(id)` |
| `historyFetcher.js` | `fetchHistory(renewalId)`, `createRenewRecord(data)` |
| `analyticsFetcher.js` | `fetchCostByCustomer()`, `fetchCostByType()`, `fetchCostByYear()` |
| `settingsFetcher.js` | `fetchSettings()`, `updateSetting(key, value)` |
| `pushFetcher.js` | `subscribePush(subscription)` |

## Props Pattern

Mỗi View nhận `props` chứa event handlers:

```js
// Page → View
const viewProps = {
    onItemClick: (id) => { /* navigate to detail */ },
    onDeleteClick: (id) => { /* confirm & delete */ },
    onRenewClick: (id) => { /* open renew modal */ },
    onFilterChange: (filter) => { /* update filter */ },
};
const view = createRenewalListView(viewProps);
```

## Router Pattern

Hash-based routing cho SPA:

```js
// src/app.js
function loadApp() {
    const routes = {
        '/': createDashboardPage,
        '/renewal/new': () => createRenewalFormPage(),
        '/renewal/:id': (id) => createRenewalDetailPage(id),
        '/analytics': createAnalyticsPage,
        '/settings': createSettingsPage,
    };

    window.addEventListener('hashchange', () => {
        const page = matchRoute(location.hash, routes);
        document.getElementById('app').replaceChildren(page.root);
    });
}
```
