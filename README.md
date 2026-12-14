# DevTrack – Developer Task & Progress Manager

A modern, responsive SaaS-style productivity dashboard designed for software developers and computer science students to organize coding tasks, monitor deadlines, prioritize engineering work, and track sprint completion directly in the browser.

---

## Project Overview

**DevTrack** provides a focused dark-themed workspace built purely with standard web technologies—requiring zero frameworks, build tools, or backend setup. Simply open `index.html` in any modern browser to manage your development tasks with real-time statistics, progress visualizations, deadline warnings, multi-criteria filtering, and automatic LocalStorage persistence.

---

## Key Features

- **Interactive Analytics Dashboard**
  - Dynamic statistics cards: **Total Tasks**, **Pending Tasks**, **In Progress**, **Completed Tasks**, and **Completion Rate (%)**.
  - Visual progress indicators: animated **Overall Completion** bar, interactive SVG **Status Distribution** donut chart, and **Priority Distribution** breakdown.
  - Real-time **Deadline Warning** banner and header **Notification Bell** popover for overdue tasks and tasks due today.
- **Complete Task CRUD & Subtasks Management**
  - Create and edit tasks with Title, Description, Category, Priority (`High`, `Medium`, `Low`), Status (`To Do`, `In Progress`, `Completed`), Start Date, Due Date, and **Subtasks Checklists**.
  - Interactive checklist progress bars directly on task cards so you can toggle subtasks in one click.
  - Inline quick status selector directly on every task card.
  - Custom confirmation modal before deleting individual tasks, clearing completed tasks, or wiping all data.
  - Client-side form validation with inline field error messages.
- **Grid & Drag-and-Drop Kanban Board Views**
  - Switch seamlessly between **Grid** and **Kanban Board** (`To Do`, `In Progress`, `Completed`) views inside **All Tasks** and **My Tasks**.
  - Drag and drop task cards across columns to update task status, dashboard metrics, and `localStorage` automatically, or add tasks directly into any column.
- **Built-in Developer Focus Timer (Pomodoro)**
  - Integrated 25-minute **Focus** / 5-minute **Break** sprint timer in the sidebar and header indicator.
  - Attach any active task directly from its card (`Focus` button), track completed daily focus sprints, and keep timer state synced across refreshes.
- **Multi-View Workspace & Filtering**
  - Dedicated sidebar views for **Dashboard**, **All Tasks**, **My Tasks** (active queue), **Completed**, and **Settings**.
  - Composable filtering and sorting: search by title (synced with header `Ctrl+K` search), filter by status, priority, and category, and sort by newest, earliest deadline, or highest priority.
- **Persistent Browser Storage & Backup Import/Export**
  - Automatically saves tasks, focus timer progress, and settings to `localStorage`.
  - Populates 6 realistic developer sample tasks on **first launch only**—deleting tasks preserves an empty workspace across refreshes without re-seeding unexpectedly.
  - **Export JSON** backups and **Import JSON** files with automatic validation plus **Merge New** or **Replace All** modes.
- **Customization & Responsive Design**
  - Quick **Dark / Light Mode** toggle button in the top header plus **Settings** view supporting developer profile editing, workflow alert toggles, and three switchable themes (**Deep Navy**, **Midnight Obsidian**, and **Slate Light**).
  - Fully responsive layout with a slide-out mobile navigation drawer for desktop, tablet, and mobile screens.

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
        └── devtrack-logo.svg   # Brand logo and favicon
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

> *Add screenshots of your running DevTrack workspace inside `assets/images/` and link them below.*

| Dashboard Overview | Task Management & Filters |
| :---: | :---: |
| `![Dashboard Overview](assets/images/dashboard-preview.png)` *(Placeholder)* | `![Task Management](assets/images/tasks-preview.png)` *(Placeholder)* |

| Add / Edit Task Modal | Settings & Themes |
| :---: | :---: |
| `![Task Modal](assets/images/modal-preview.png)` *(Placeholder)* | `![Settings View](assets/images/settings-preview.png)` *(Placeholder)* |

---

## Future Enhancements

- Optional keyboard shortcut command palette (`Ctrl+Shift+P`) for quick navigation and task creation
- Recurring task schedules and weekly sprint productivity charts
- Multi-user workspace syncing or optional GitHub Issues integration
