# AssignHub: Assignment & Review Dashboard

A responsive dashboard for a student-assignment system with two roles, **Student** and **Admin (Professor)**. It is built with **React 18**, **Tailwind CSS** and **Vite**. It has no backend: all data lives in `localStorage` and goes through a small async mock API, so it survives a page refresh.

**Live demo:** `<your-vercel-or-netlify-link>`
**Demo video:** `<your-loom-or-drive-link>`

---

## Features

### Login and roles
- Mock login: pick a role (Student or Professor), then one of the seeded users (**2 professors, 5 students**). No real authentication.
- The session is kept in `localStorage`, so a refresh keeps you logged in. Use **Switch user** to change accounts.
- Each user sees **only their own data**. Students see only assignments assigned to them. Professors see only the assignments they created, and the reducer refuses edits or deletes from anyone who isn't the owner.

### Student view
- Assignment cards show the title, description, due date (with "Due in 3 days" or "Overdue by 2 days"), status and a Drive link.
- **Two-step submission:** **"Yes, I have submitted"** opens a **final confirmation dialog**. The student ticks "I confirm I have uploaded my work…", then **Confirm submission** marks it **Submitted** with a timestamp.
- **Overall progress:** a circular indicator ("3 of 4 submitted"), plus Submitted, Pending and Overdue counts.

### Admin (Professor) view
- **Create, edit and delete** assignments (title, description, due date, Drive link). The form is validated, with inline errors.
- **Assign to all students or to selected students** (checkbox list with Select all and Clear).
- For each assignment: a **class completion progress bar**, plus an expandable **per-student status list** (Submitted with time, Not submitted, or Overdue).
- Delete asks for confirmation first.

### General
- Fully responsive. On mobile, dialogs become bottom sheets and grids collapse.
- Data persists in `localStorage` through a mock API with simulated latency.
- **Loading** (skeletons), **empty** (no assignments, or no search results) and **error** (corrupted storage, with Retry and Reset) states.

### Bonus features
- 🔍 Search, **filter by status or due date**, and **sorting** (due date, title, newest, lowest completion)
- 🔴 **Overdue highlighting** (red border, badge and date)
- 🌙 **Dark mode**: follows the system setting, can be toggled, and is saved
- ✨ Small animations (card entrance, modal scale-in, progress bars); these respect `prefers-reduced-motion`
- ♿ **Accessibility**: a skip link, labelled inputs, `role="dialog"` with a focus trap and Esc to close, focus returned to the trigger, `aria-expanded`, `role="progressbar"` and `aria-live` updates
- 🔔 Toast notifications for create, update, delete and submit
- 🔄 Multi-tab sync through the `storage` event
- ✅ **Tests** with Vitest and React Testing Library (15 tests)

---

## Setup

Requires **Node.js 18+**.

```bash
git clone <your-repo-url>
cd assignment-review-dashboard
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the test suite |

**Demo accounts**

| Role | Users |
| --- | --- |
| Professor | Dr. Ananya Sen, Prof. Rahul Mehta |
| Student | Aarav Sharma, Diya Patel, Kabir Singh, Meera Iyer, Rohan Das |

To start over, click **"Reset demo data"** on the login screen.

### Deploy
- **Vercel:** import the repo. The framework preset is Vite, the build command is `npm run build` and the output folder is `dist`. `vercel.json` adds an SPA rewrite.
- **Netlify:** use the same build settings. `public/_redirects` handles SPA routing.

---

## Folder structure

```
src/
├── App.jsx                  # Providers + top-level routing by auth/load state
├── main.jsx
├── index.css                # Tailwind layers + reduced-motion rule
├── components/
│   ├── common/              # Reusable UI, no business logic
│   │   ├── Avatar.jsx
│   │   ├── Button.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── FilterBar.jsx    # search + status filter + sort
│   │   ├── Icons.jsx        # inline SVG icons (no icon dependency)
│   │   ├── Modal.jsx        # accessible dialog (portal, focus trap, Esc)
│   │   ├── ProgressBar.jsx
│   │   ├── StatCard.jsx
│   │   ├── StatusBadge.jsx
│   │   └── States.jsx       # EmptyState, ErrorState, skeletons, Spinner
│   ├── layout/
│   │   ├── Layout.jsx
│   │   └── Navbar.jsx
│   ├── student/
│   │   ├── OverallProgress.jsx
│   │   ├── StudentAssignmentCard.jsx
│   │   └── SubmitConfirmDialog.jsx
│   └── admin/
│       ├── AdminAssignmentCard.jsx
│       ├── AssignmentFormModal.jsx
│       └── StudentStatusList.jsx
├── context/
│   ├── AuthContext.jsx      # mock session (current user)
│   ├── DataContext.jsx      # app data + actions, persistence
│   ├── dataReducer.js       # pure reducer (unit-tested)
│   ├── ThemeContext.jsx
│   └── ToastContext.jsx
├── data/
│   └── seed.js              # seeded users + assignments (dates relative to today)
├── hooks/
│   ├── useDebounce.js
│   └── useLocalStorage.js
├── pages/
│   ├── LoginPage.jsx
│   ├── StudentDashboard.jsx
│   └── AdminDashboard.jsx
├── services/
│   └── api.js               # async mock API over localStorage
├── utils/
│   └── assignments.js       # pure selectors, date helpers, filter/sort, validation
└── test/                    # Vitest + Testing Library
```

---

## Component architecture

```
<ThemeProvider>
  <ToastProvider>
    <DataProvider>            ← loads via services/api, holds the reducer, persists changes
      <AuthProvider>          ← current user, derived from DataProvider's users
        <AppContent>          ← loading → skeleton | error → ErrorState | no user → LoginPage
          <Layout>
            <Navbar/>
            <StudentDashboard/>   or   <AdminDashboard/>
```

**StudentDashboard**
`OverallProgress` · `StatCard ×3` · `FilterBar` · `StudentAssignmentCard[]` → `SubmitConfirmDialog`

**AdminDashboard**
`StatCard ×3` · `FilterBar` · `AdminAssignmentCard[]` (→ `ProgressBar`, `StudentStatusList`) · `AssignmentFormModal` · `ConfirmDialog`

Data flows one way. Pages read from `useData()` and `useAuth()`, derive view models with pure selectors from `utils/assignments.js`, and call context actions (`createAssignment`, `submitAssignment`, …). Those actions dispatch to the reducer. Presentational components in `common/` only take props.

### Data model

```js
users:       [{ id, name, email, role: 'admin' | 'student' }]
assignments: [{ id, title, description, dueDate: 'YYYY-MM-DD', driveLink,
                createdBy: adminId, assignedTo: [studentId], createdAt }]
submissions: { [assignmentId]: { [studentId]: submittedAtISO } }
```

Status is **derived**, not stored. It is `submitted` if a timestamp exists, `overdue` if the due date has passed, and `pending` otherwise. Overdue therefore never goes stale.

---

## Key design decisions

1. **Context + `useReducer` instead of a state library.** The app has one shared data domain, so a reducer gives predictable, testable updates without adding Redux or Zustand. The reducer is a plain function in its own file, so it can be unit-tested without React.
2. **Async mock API layer (`services/api.js`).** Components never touch `localStorage` directly. The API is async and adds a little latency, so the loading and error states are real. Swapping it for `fetch()` later wouldn't change any component.
3. **Submissions kept separate from assignments.** A `submissions[assignmentId][studentId]` map keeps per-student state out of the assignment record. Lookups are O(1), the admin's class progress is easy to compute, and edits that un-assign a student cleanly drop that student's submission.
4. **Ownership enforced in the reducer, not just hidden in the UI.** `UPDATE` and `DELETE` check `createdBy === adminId`. `SUBMIT` checks the student is assigned and hasn't already submitted.
5. **Derived status and relative seed dates.** "Overdue" is computed at render time, and the seed data uses dates relative to today. The demo always has upcoming and past-due work, no matter when it's opened.
6. **Two-step submission with an explicit acknowledgement.** The final dialog's confirm button stays disabled until the student ticks the checkbox. Overdue items show a late-submission warning.
7. **Accessibility built into shared primitives.** `Modal` handles the focus trap, Esc, focus restore and scroll lock once, so every dialog gets them.
8. **No extra UI dependencies.** The icons are inline SVG and the animations are Tailwind keyframes, so the bundle stays at about 61 kB gzipped.

---

## Testing

```bash
npm test
```

- `dataReducer.test.js`: create, ownership checks for edit and delete, cleanup when students are un-assigned, submission rules
- `assignments.test.js`: date helpers, role-scoped selectors, filter and sort, form validation
- `App.test.jsx`: integration tests for the student two-step submit flow (including persistence), admin data isolation, and the corrupted-storage error state
