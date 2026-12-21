# DevTrack – Developer Task & Progress Manager

A modern, responsive SaaS-style productivity dashboard designed for software developers and computer science students to organize coding tasks, monitor deadlines, prioritize engineering work, and track sprint completion directly in the browser.

---

## Project Overview

**DevTrack** provides a focused dark-themed workspace built purely with standard web technologies—requiring zero frameworks, build tools, or backend setup. Simply open `index.html` in any modern browser to manage your development tasks with real-time statistics, progress visualizations, deadline warnings, multi-criteria filtering, and automatic LocalStorage persistence.

---

## Key Features

- **Overview Landing Page & Workspace Navigation**
  - Opens with a clean product overview and custom workspace illustration showing live `localStorage` task status before jumping directly into the **Dashboard** or **Kanban Board**.
  - Supports hash-synced views (`#home`, `#dashboard`, `#all-tasks`, `#my-tasks`, `#completed`, `#settings`) across browser reloads and instant switching via sidebar or `Alt + H`.
- **Interactive Analytics Dashboard**
  - Dynamic statistics cards: **Total Tasks**, **Pending Tasks**, **In Progress**, **Completed Tasks**, and **Completion Rate (%)**.
  - Visual progress indicators: animated **Overall Completion** bar, interactive SVG **Status Distribution** donut chart, and **Priority Distribution** breakdown.
  - Real-time **Deadline Warning** banner, header **Notification Bell** popover, and task card badges for overdue, due-today, and upcoming (`1–2d`) deadlines.
- **Complete Task CRUD & Subtasks Management**
  - Create and edit tasks with Title, Description (with live character counters and `Ctrl + Enter` submit), Category, Priority (`High`, `Medium`, `Low`), Status (`To Do`, `In Progress`, `Completed`), Start Date, Due Date (with one-click `Today`, `Tomorrow`, `+3d`, and `+1w` presets), and **Subtasks Checklists**.
  - Interactive checklist progress bars directly on task cards plus clickable category and priority badges to filter the board instantly.
  - One-click **Duplicate Task** action that clones a task into `To Do` with fresh unchecked subtasks.
  - Inline quick status selector directly on every task card.
  - Custom confirmation modal before deleting individual tasks, clearing completed tasks, or wiping all data.
  - Client-side form validation with inline field error messages that clear live as you type.
- **Grid & Drag-and-Drop Kanban Board Views**
  - Switch seamlessly between **Grid** and **Kanban Board** (`To Do`, `In Progress`, `Completed`) views inside **All Tasks** and **My Tasks**.
  - Drag and drop task cards across columns to update task status, dashboard metrics, and `localStorage` automatically, or add tasks directly into any column.
- **Built-in Developer Focus Timer (Pomodoro)**
  - Integrated 25-minute **Focus** / 5-minute **Break** sprint timer in the sidebar and header indicator.
  - Attach any active task directly from its card (`Focus` button), track completed daily focus sprints, and keep timer state synced across refreshes.
- **Multi-View Workspace & Filtering**
  - Dedicated sidebar views for **Dashboard**, **All Tasks**, **My Tasks** (active queue), **Completed**, and **Settings**.
  - Composable filtering and sorting: search by title (synced with header `Ctrl+K` / `/` search), filter by status, priority, and category with visual active-filter indicators and empty-state reset handling across both Grid and Board views, and sort by newest, earliest deadline, or highest priority.
- **Persistent Browser Storage & Backup Import/Export**
  - Automatically saves tasks, focus timer progress, and settings to `localStorage`.
  - Populates 6 realistic developer sample tasks on **first launch only**—deleting tasks preserves an empty workspace across refreshes without re-seeding unexpectedly.
  - **Export JSON** backups, **Export CSV** spreadsheets (formula-injection escaped), and **Import JSON** files with automatic validation plus **Merge New** or **Replace All** modes.
- **Quick Command Palette & Keyboard Shortcuts**
  - Open the Command Palette (`Ctrl+Shift+P` or the header terminal icon) to jump between views, review urgent deadlines, return to the Overview Page, toggle layouts, switch themes, start the Focus Timer, copy a **Markdown Sprint Summary**, export JSON or CSV, reset filters, clear completed tasks, or print a workspace report.
  - Supports `Ctrl+K` or `/` (Search), `Alt+N` (New Task), `Ctrl+Enter` (Save Task Modal), `Alt+D` (Dark/Light Mode), `Alt+T` (Focus Timer), `Alt+G` (Grid/Board), `Alt+1..5` (Switch Views), `Alt+H` (Toggle Overview Page), `Alt+R` (Reset Filters), and `Esc` (Close active modals/popovers, clear focused search, or blur empty search), with a full shortcuts reference in **Settings**.
- **Customization, Accessibility & Print Support**
  - Quick **Dark / Light Mode** toggle button in the top header and landing nav plus **Settings** view supporting developer profile editing, workflow alert toggles, and three switchable themes (**Graphite Dark**, **Pitch Black**, and **Paper Light**).
  - Keyboard skip-to-content navigation (`Skip to workspace content`), `:focus-visible` indicators, `prefers-reduced-motion` support, and a clean `@media print` report stylesheet.
  - Fully responsive layout with a slide-out mobile navigation drawer for desktop, tablet, and mobile screens.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `/` | Focus task title search |
| `Ctrl + Shift + P` | Open Quick Command Palette |
| `Alt + N` | Create a new task |
| `Ctrl + Enter` | Submit the open Add / Edit Task modal |
| `Alt + D` | Toggle Dark / Light mode |
| `Alt + T` | Start or pause the Focus Timer |
| `Alt + G` | Toggle Grid / Kanban Board layout |
| `Alt + 1..5` | Jump between Dashboard, All Tasks, My Tasks, Completed, and Settings |
| `Alt + H` | Toggle between Overview landing page and workspace |
| `Alt + R` | Reset search and active task filters |
| `Esc` | Close active modal/popover, clear focused search, or blur empty search |

---

## Technology Stack

- **HTML5** – Semantic document structure and accessible modal/form controls
- **CSS3** – CSS custom properties, Flexbox/Grid layouts, responsive media queries, and theme support
- **Vanilla JavaScript (ES6+)** – Modular state management, filtering/sorting pipelines, SVG chart updates, and LocalStorage persistence
- **Browser LocalStorage** – Client-side persistence for tasks and user preferences
- **Lucide Icons (CDN)** – Crisp vector iconography (`https://unpkg.com/lucide@latest`)

---

## Folder Structure

```text
DevTrack/
│
├── index.html          # Main semantic application shell and views
├── style.css           # Theme tokens, dark SaaS styling, and responsive layout
├── script.js           # CRUD logic, filtering, LocalStorage, and visualizations
├── README.md           # Project documentation
├── .gitignore          # Git ignore rules
│
└── assets/
    └── images/
        ├── devtrack-logo.svg   # Brand logo and favicon
        └── hero-workspace.jpg  # Landing page hero illustration
```

---

## Installation Instructions

No package manager, server, or build step is required.

1. **Clone or download** this repository to your local machine:
   ```bash
   git clone <repository-url>
   ```
2. **Open the project folder** in VS Code (or your preferred editor):
   ```bash
   cd DevTrack
   ```

---

## How to Run the Application

### Option 1: Open Directly in Browser
Double-click `index.html` in your file explorer, or drag `index.html` into Chrome, Edge, Firefox, or Safari.

### Option 2: VS Code Live Server (Optional)
1. Open the `DevTrack` folder in VS Code.
2. Right-click `index.html` and select **Open with Live Server**.

---

## Screenshots

![DevTrack Workspace Preview](assets/images/hero-workspace.jpg)

> *Add additional workspace screenshots inside `assets/images/` and link them below.*

| Dashboard Overview | Task Management & Filters |
| :---: | :---: |
| `![Dashboard Overview](assets/images/dashboard-preview.png)` *(Placeholder)* | `![Task Management](assets/images/tasks-preview.png)` *(Placeholder)* |

| Add / Edit Task Modal | Settings & Themes |
| :---: | :---: |
| `![Task Modal](assets/images/modal-preview.png)` *(Placeholder)* | `![Settings View](assets/images/settings-preview.png)` *(Placeholder)* |

---

## Future Enhancements

- Recurring task schedules and weekly sprint productivity charts
- Multi-user workspace syncing or optional GitHub Issues integration
- Drag-and-drop custom task ordering within Kanban columns
