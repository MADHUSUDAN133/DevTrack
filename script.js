/* ==========================================================================
   DevTrack – Developer Task & Progress Manager
   Application Logic, Persistence & Interactive Visualizations
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Constants & Configuration
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    TASKS: 'devtrack_tasks_v1',
    INITIALIZED: 'devtrack_initialized_v1',
    SETTINGS: 'devtrack_settings_v1',
    FOCUS: 'devtrack_focus_v1'
  };

  const DEFAULT_DOCUMENT_TITLE = 'DevTrack – Developer Task & Progress Manager';
  const FOCUS_DURATIONS = {
    focus: 25 * 60,
    break: 5 * 60
  };

  const VALID_STATUSES = ['To Do', 'In Progress', 'Completed'];
  const VALID_PRIORITIES = ['High', 'Medium', 'Low'];
  const VALID_THEMES = ['navy', 'obsidian', 'light', 'dark'];
  const VALID_SORTS = ['newest', 'deadline', 'priority'];
  const VALID_LAYOUTS = ['grid', 'board'];

  const PRIORITY_WEIGHT = {
    High: 3,
    Medium: 2,
    Low: 1
  };

  const DEFAULT_CATEGORIES = [
    'Frontend',
    'Backend',
    'DSA & Practice',
    'Bug Fix',
    'Database',
    'Documentation',
    'Presentation',
    'DevOps',
    'Testing',
    'General'
  ];

  const DEFAULT_SETTINGS = {
    profileName: 'Developer',
    profileRole: 'Software Engineer',
    theme: 'navy',
    lastDarkTheme: 'navy',
    deadlineAlerts: true,
    defaultSort: 'newest',
    taskLayout: 'grid'
  };

  const DONUT_RADIUS = 46;
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const VALID_VIEWS = ['dashboard', 'all-tasks', 'my-tasks', 'completed', 'settings'];

  const state = {
    tasks: [],
    settings: { ...DEFAULT_SETTINGS },
    activeScreen: 'landing',
    activeView: 'dashboard',
    dashboardTab: 'focus',
    filters: {
      search: '',
      status: 'all',
      priority: 'all',
      category: 'all',
      sort: 'newest'
    },
    confirmCallback: null,
    lastFocusedElement: null,
    modalSubtasks: [],
    pendingImportedTasks: [],
    commandSelectedIndex: 0,
    focusTimer: {
      mode: 'focus',
      remainingSeconds: FOCUS_DURATIONS.focus,
      isRunning: false,
      endTimestamp: null,
      attachedTaskId: null,
      completedToday: 0,
      sessionsDate: ''
    },
    focusIntervalId: null
  };

  /* ------------------------------------------------------------------------
     DOM Element References
     ------------------------------------------------------------------------ */
  const dom = {};

  function cacheDOM() {
    // Landing & App Screens
    dom.landingPage = document.getElementById('landing-page');
    dom.appShell = document.getElementById('app-shell');
    dom.landingBrandLink = document.getElementById('landing-brand-link');
    dom.landingThemeBtn = document.getElementById('landing-theme-btn');
    dom.landingNavEnterBtn = document.getElementById('landing-nav-enter-btn');
    dom.heroOpenWorkspaceBtn = document.getElementById('hero-open-workspace-btn');
    dom.heroOpenBoardBtn = document.getElementById('hero-open-board-btn');
    dom.landingLaunchBtn = document.getElementById('landing-launch-btn');
    dom.footerEnterBtn = document.getElementById('footer-enter-btn');
    dom.landingStorageSummary = document.getElementById('landing-storage-summary');
    dom.sidebarHomeBtn = document.getElementById('sidebar-home-btn');

    // Navigation & Shell
    dom.sidebar = document.getElementById('sidebar');
    dom.sidebarBackdrop = document.getElementById('sidebar-backdrop');
    dom.mobileMenuBtn = document.getElementById('mobile-menu-btn');
    dom.sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    dom.brandHomeLink = document.getElementById('brand-home-link');
    dom.navItems = document.querySelectorAll('.nav-item[data-view]');
    dom.navBadgeAll = document.getElementById('nav-badge-all');
    dom.navBadgeActive = document.getElementById('nav-badge-active');
    dom.navBadgeCompleted = document.getElementById('nav-badge-completed');
    dom.sidebarAddBtn = document.getElementById('sidebar-add-btn');
    dom.sidebarProgressPct = document.getElementById('sidebar-progress-pct');
    dom.sidebarProgressFill = document.getElementById('sidebar-progress-fill');
    dom.sidebarProgressNote = document.getElementById('sidebar-progress-note');

    // Focus Timer Elements
    dom.sidebarFocusCard = document.querySelector('.sidebar-focus-card');
    dom.focusSessionsPill = document.getElementById('focus-sessions-pill');
    dom.focusModeBtns = document.querySelectorAll('.focus-mode-btn[data-focus-mode]');
    dom.focusTaskLabel = document.getElementById('focus-task-label');
    dom.focusDetachBtn = document.getElementById('focus-detach-btn');
    dom.focusTimerDisplay = document.getElementById('focus-timer-display');
    dom.focusToggleBtn = document.getElementById('focus-toggle-btn');
    dom.focusResetBtn = document.getElementById('focus-reset-btn');
    dom.headerFocusPill = document.getElementById('header-focus-pill');
    dom.headerFocusTime = document.getElementById('header-focus-time');

    // Header
    dom.welcomeHeading = document.getElementById('welcome-heading');
    dom.currentDateDisplay = document.getElementById('current-date-display');
    dom.headerSearchWrap = document.querySelector('.header-search');
    dom.headerSearchInput = document.getElementById('header-search-input');
    dom.headerSearchClear = document.getElementById('header-search-clear');
    dom.headerAddTaskBtn = document.getElementById('header-add-task-btn');
    dom.commandPaletteBtn = document.getElementById('command-palette-btn');
    dom.themeToggleBtn = document.getElementById('theme-toggle-btn');
    dom.notificationBtn = document.getElementById('notification-btn');
    dom.notificationBadge = document.getElementById('notification-badge');
    dom.notificationPopover = document.getElementById('notification-popover');
    dom.notificationSubtitle = document.getElementById('notification-subtitle');
    dom.notificationList = document.getElementById('notification-list');
    dom.notificationCloseBtn = document.getElementById('notification-close-btn');
    dom.headerProfileBtn = document.getElementById('header-profile-btn');
    dom.profileAvatarInitials = document.getElementById('profile-avatar-initials');
    dom.profileDisplayName = document.getElementById('profile-display-name');
    dom.profileDisplayRole = document.getElementById('profile-display-role');

    // Views
    dom.viewDashboard = document.getElementById('view-dashboard');
    dom.viewTasks = document.getElementById('view-tasks');
    dom.viewSettings = document.getElementById('view-settings');

    // Dashboard Elements
    dom.deadlineAlertBanner = document.getElementById('deadline-alert-banner');
    dom.deadlineBannerTitle = document.getElementById('deadline-banner-title');
    dom.deadlineBannerText = document.getElementById('deadline-banner-text');
    dom.reviewUrgentBtn = document.getElementById('review-urgent-btn');

    dom.statTotal = document.getElementById('stat-total');
    dom.statPending = document.getElementById('stat-pending');
    dom.statInProgress = document.getElementById('stat-in-progress');
    dom.statCompleted = document.getElementById('stat-completed');
    dom.statCompletion = document.getElementById('stat-completion');
    dom.statCompletionMeta = document.getElementById('stat-completion-meta');

    dom.vizCompletionPill = document.getElementById('viz-completion-pill');
    dom.vizCompletionPct = document.getElementById('viz-completion-pct');
    dom.vizCompletionCaption = document.getElementById('viz-completion-caption');
    dom.vizOverallProgressbar = document.getElementById('viz-overall-progressbar');
    dom.vizOverallBarFill = document.getElementById('viz-overall-bar-fill');
    dom.vizRemainingCount = document.getElementById('viz-remaining-count');
    dom.vizDueTodayCount = document.getElementById('viz-due-today-count');
    dom.vizOverdueCount = document.getElementById('viz-overdue-count');

    dom.donutCenterValue = document.getElementById('donut-center-value');
    dom.donutSegCompleted = document.getElementById('donut-seg-completed');
    dom.donutSegProgress = document.getElementById('donut-seg-progress');
    dom.donutSegTodo = document.getElementById('donut-seg-todo');

    dom.distTodoVal = document.getElementById('dist-todo-val');
    dom.distTodoBar = document.getElementById('dist-todo-bar');
    dom.distProgressVal = document.getElementById('dist-progress-val');
    dom.distProgressBar = document.getElementById('dist-progress-bar');
    dom.distCompletedVal = document.getElementById('dist-completed-val');
    dom.distCompletedBar = document.getElementById('dist-completed-bar');

    dom.distHighVal = document.getElementById('dist-high-val');
    dom.distHighBar = document.getElementById('dist-high-bar');
    dom.distMediumVal = document.getElementById('dist-medium-val');
    dom.distMediumBar = document.getElementById('dist-medium-bar');
    dom.distLowVal = document.getElementById('dist-low-val');
    dom.distLowBar = document.getElementById('dist-low-bar');
    dom.priorityInsightText = document.getElementById('priority-insight-text');

    dom.dashboardTasksHeading = document.getElementById('dashboard-tasks-heading');
    dom.dashboardTasksSubheading = document.getElementById('dashboard-tasks-subheading');
    dom.dashTabButtons = document.querySelectorAll('.seg-btn[data-dash-tab]');
    dom.dashboardViewAllBtn = document.getElementById('dashboard-view-all-btn');
    dom.dashboardTaskGrid = document.getElementById('dashboard-task-grid');
    dom.dashboardEmptyState = document.getElementById('dashboard-empty-state');

    // Tasks Workspace View Elements
    dom.tasksViewTitle = document.getElementById('tasks-view-title');
    dom.tasksViewCount = document.getElementById('tasks-view-count');
    dom.tasksViewSubtitle = document.getElementById('tasks-view-subtitle');
    dom.clearCompletedBtn = document.getElementById('clear-completed-btn');
    dom.tasksLayoutToggle = document.getElementById('tasks-layout-toggle');
    dom.tasksLayoutButtons = document.querySelectorAll('#tasks-layout-toggle [data-layout-mode]');
    dom.tasksAddBtn = document.getElementById('tasks-add-btn');
    dom.filterSearchInput = document.getElementById('filter-search-input');
    dom.filterStatusWrapper = document.getElementById('filter-status-wrapper');
    dom.filterStatus = document.getElementById('filter-status');
    dom.filterPriority = document.getElementById('filter-priority');
    dom.filterCategory = document.getElementById('filter-category');
    dom.filterSort = document.getElementById('filter-sort');
    dom.resetFiltersBtn = document.getElementById('reset-filters-btn');
    dom.tasksGrid = document.getElementById('tasks-grid');
    dom.tasksKanban = document.getElementById('tasks-kanban');
    dom.tasksEmptyState = document.getElementById('tasks-empty-state');

    // Settings View Elements
    dom.settingsProfileForm = document.getElementById('settings-profile-form');
    dom.settingsName = document.getElementById('settings-name');
    dom.settingsRole = document.getElementById('settings-role');
    dom.errorSettingsName = document.getElementById('error-settings-name');
    dom.themeOptionCards = document.querySelectorAll('.theme-option-card[data-theme-choice]');
    dom.settingDeadlineAlerts = document.getElementById('setting-deadline-alerts');
    dom.settingDefaultSort = document.getElementById('setting-default-sort');
    dom.settingsStorageSummary = document.getElementById('settings-storage-summary');
    dom.exportTasksBtn = document.getElementById('export-tasks-btn');
    dom.exportCsvBtn = document.getElementById('export-csv-btn');
    dom.importTasksBtn = document.getElementById('import-tasks-btn');
    dom.importFileInput = document.getElementById('import-file-input');
    dom.restoreSampleBtn = document.getElementById('restore-sample-btn');
    dom.deleteAllBtn = document.getElementById('delete-all-btn');

    // Task Add/Edit Modal Elements
    dom.taskModal = document.getElementById('task-modal');
    dom.taskModalTitle = document.getElementById('task-modal-title');
    dom.taskModalClose = document.getElementById('task-modal-close');
    dom.taskModalCancel = document.getElementById('task-modal-cancel');
    dom.taskForm = document.getElementById('task-form');
    dom.taskIdInput = document.getElementById('task-id');
    dom.taskTitleInput = document.getElementById('task-title');
    dom.taskDescInput = document.getElementById('task-description');
    dom.taskTitleCounter = document.getElementById('task-title-counter');
    dom.taskDescCounter = document.getElementById('task-desc-counter');
    dom.taskCategoryInput = document.getElementById('task-category');
    dom.taskPriorityInput = document.getElementById('task-priority');
    dom.taskStatusInput = document.getElementById('task-status');
    dom.taskStartDateInput = document.getElementById('task-start-date');
    dom.taskDueDateInput = document.getElementById('task-due-date');
    dom.datePresetButtons = document.querySelectorAll('.date-preset-btn[data-due-offset]');
    dom.subtaskNewInput = document.getElementById('subtask-new-input');
    dom.subtaskAddBtn = document.getElementById('subtask-add-btn');
    dom.subtaskEditorList = document.getElementById('subtask-editor-list');
    dom.taskSubmitBtn = document.getElementById('task-submit-btn');
    dom.errorTaskTitle = document.getElementById('error-task-title');
    dom.errorTaskStartDate = document.getElementById('error-task-start-date');
    dom.errorTaskDueDate = document.getElementById('error-task-due-date');

    // Confirmation Modal Elements
    dom.confirmModal = document.getElementById('confirm-modal');
    dom.confirmIconWrap = document.getElementById('confirm-icon-wrap');
    dom.confirmTitle = document.getElementById('confirm-title');
    dom.confirmMessage = document.getElementById('confirm-message');
    dom.confirmCancelBtn = document.getElementById('confirm-cancel-btn');
    dom.confirmOkBtn = document.getElementById('confirm-ok-btn');

    // Import Modal Elements
    dom.importModal = document.getElementById('import-modal');
    dom.importSummaryText = document.getElementById('import-summary-text');
    dom.importCancelBtn = document.getElementById('import-cancel-btn');
    dom.importReplaceBtn = document.getElementById('import-replace-btn');
    dom.importMergeBtn = document.getElementById('import-merge-btn');

    // Command Palette Elements
    dom.commandModal = document.getElementById('command-modal');
    dom.commandInput = document.getElementById('command-input');
    dom.commandList = document.getElementById('command-list');

    // Toast Container
    dom.toastContainer = document.getElementById('toast-container');
  }

  /* ------------------------------------------------------------------------
     Utility Helpers (Dates, Sanitization, Formatting)
     ------------------------------------------------------------------------ */
  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDaysToLocalDate(baseDate, offsetDays) {
    const shifted = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
    return getLocalDateString(shifted);
  }

  function parseLocalDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const parsed = new Date(year, month, day);
    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month ||
      parsed.getDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  function formatDisplayDate(dateStr) {
    const parsed = parseLocalDate(dateStr);
    if (!parsed) return 'No date';
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function formatHeaderDate(date = new Date()) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getDeadlineInfo(task) {
    if (task.status === 'Completed') {
      return { state: 'completed', daysDiff: 0 };
    }
    const dueDate = parseLocalDate(task.dueDate);
    if (!dueDate) {
      return { state: 'none', daysDiff: 0 };
    }
    const today = parseLocalDate(getLocalDateString());
    const diffMs = dueDate.getTime() - today.getTime();
    const daysDiff = Math.round(diffMs / 86400000);

    if (daysDiff < 0) {
      return { state: 'overdue', daysDiff: Math.abs(daysDiff) };
    }
    if (daysDiff === 0) {
      return { state: 'today', daysDiff: 0 };
    }
    return { state: 'upcoming', daysDiff };
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'DV';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function generateTaskId() {
    return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function generateSubtaskId() {
    return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ------------------------------------------------------------------------
     Sample Data (Populated on First Launch Only)
     ------------------------------------------------------------------------ */
  function createSampleTasks() {
    const now = new Date();
    const nowMs = now.getTime();

    return [
      {
        id: generateTaskId() + '_1',
        title: 'Complete Java DSA practice',
        description: 'Solve 15 medium algorithmic problems covering trees, graph traversal, and dynamic programming with complexity notes.',
        category: 'DSA & Practice',
        priority: 'High',
        status: 'In Progress',
        startDate: addDaysToLocalDate(now, -3),
        dueDate: getLocalDateString(now),
        subtasks: [
          { id: 'sub_dsa_1', title: 'Solve 5 Tree & BST problems', completed: true },
          { id: 'sub_dsa_2', title: 'Practice Graph BFS / DFS patterns', completed: true },
          { id: 'sub_dsa_3', title: 'Review 5 Dynamic Programming notes', completed: false }
        ],
        createdAt: nowMs - 60000,
        updatedAt: nowMs - 60000
      },
      {
        id: generateTaskId() + '_2',
        title: 'Develop AI chatbot backend',
        description: 'Implement streaming response endpoints, prompt validation middleware, and structured error handling for client requests.',
        category: 'Backend',
        priority: 'High',
        status: 'To Do',
        startDate: addDaysToLocalDate(now, -1),
        dueDate: addDaysToLocalDate(now, 3),
        subtasks: [
          { id: 'sub_ai_1', title: 'Design streaming SSE endpoint contract', completed: false },
          { id: 'sub_ai_2', title: 'Add prompt rate-limiting middleware', completed: false }
        ],
        createdAt: nowMs - 120000,
        updatedAt: nowMs - 120000
      },
      {
        id: generateTaskId() + '_3',
        title: 'Fix authentication bugs',
        description: 'Resolve JWT refresh token race condition on concurrent requests and patch session expiration edge cases.',
        category: 'Bug Fix',
        priority: 'High',
        status: 'To Do',
        startDate: addDaysToLocalDate(now, -5),
        dueDate: addDaysToLocalDate(now, -2),
        createdAt: nowMs - 180000,
        updatedAt: nowMs - 180000
      },
      {
        id: generateTaskId() + '_4',
        title: 'Complete GitHub documentation',
        description: 'Update repository README with setup guide, architecture overview, API usage examples, and contribution steps.',
        category: 'Documentation',
        priority: 'Low',
        status: 'Completed',
        startDate: addDaysToLocalDate(now, -6),
        dueDate: addDaysToLocalDate(now, -1),
        createdAt: nowMs - 240000,
        updatedAt: nowMs - 240000
      },
      {
        id: generateTaskId() + '_5',
        title: 'Prepare project presentation',
        description: 'Build technical slide deck highlighting system workflow, performance benchmarks, and live demo walkthrough.',
        category: 'Presentation',
        priority: 'Medium',
        status: 'In Progress',
        startDate: addDaysToLocalDate(now, -2),
        dueDate: addDaysToLocalDate(now, 5),
        subtasks: [
          { id: 'sub_pres_1', title: 'Outline architecture slides', completed: true },
          { id: 'sub_pres_2', title: 'Record backup live demo clip', completed: false }
        ],
        createdAt: nowMs - 300000,
        updatedAt: nowMs - 300000
      },
      {
        id: generateTaskId() + '_6',
        title: 'Review database queries',
        description: 'Inspect slow SQL query plans, add composite indexes on task lookup columns, and eliminate redundant N+1 reads.',
        category: 'Database',
        priority: 'Medium',
        status: 'Completed',
        startDate: addDaysToLocalDate(now, -7),
        dueDate: addDaysToLocalDate(now, -3),
        createdAt: nowMs - 360000,
        updatedAt: nowMs - 360000
      }
    ];
  }

  /* ------------------------------------------------------------------------
     LocalStorage Persistence
     ------------------------------------------------------------------------ */
  function normalizeSubtasks(rawSubtasks) {
    if (!Array.isArray(rawSubtasks)) return [];
    return rawSubtasks
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const title = String(item.title || '').trim();
        if (!title) return null;
        return {
          id: String(item.id || generateSubtaskId()),
          title: title.slice(0, 100),
          completed: Boolean(item.completed)
        };
      })
      .filter(Boolean);
  }

  function normalizeTask(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const title = String(raw.title || '').trim();
    if (!title) return null;

    const status = VALID_STATUSES.includes(raw.status) ? raw.status : 'To Do';
    const priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';
    const category = String(raw.category || 'General').trim() || 'General';
    const startDate = parseLocalDate(raw.startDate) ? raw.startDate : '';
    const dueDate = parseLocalDate(raw.dueDate) ? raw.dueDate : getLocalDateString();

    return {
      id: String(raw.id || generateTaskId()),
      title,
      description: String(raw.description || '').trim(),
      category,
      priority,
      status,
      startDate,
      dueDate,
      subtasks: normalizeSubtasks(raw.subtasks),
      createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now(),
      updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : Date.now()
    };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) {
        state.settings = { ...DEFAULT_SETTINGS };
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        state.settings = { ...DEFAULT_SETTINGS };
        return;
      }
      const rawTheme = VALID_THEMES.includes(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme;
      const normalizedTheme = rawTheme === 'dark' ? 'navy' : rawTheme;
      const rawLastDark = ['navy', 'obsidian'].includes(parsed.lastDarkTheme) ? parsed.lastDarkTheme : 'navy';
      state.settings = {
        profileName: String(parsed.profileName || DEFAULT_SETTINGS.profileName).trim() || DEFAULT_SETTINGS.profileName,
        profileRole: String(parsed.profileRole || DEFAULT_SETTINGS.profileRole).trim(),
        theme: normalizedTheme,
        lastDarkTheme: normalizedTheme !== 'light' ? normalizedTheme : rawLastDark,
        deadlineAlerts: typeof parsed.deadlineAlerts === 'boolean' ? parsed.deadlineAlerts : DEFAULT_SETTINGS.deadlineAlerts,
        defaultSort: VALID_SORTS.includes(parsed.defaultSort) ? parsed.defaultSort : DEFAULT_SETTINGS.defaultSort,
        taskLayout: VALID_LAYOUTS.includes(parsed.taskLayout) ? parsed.taskLayout : DEFAULT_SETTINGS.taskLayout
      };
    } catch (error) {
      console.warn('Could not read DevTrack settings from LocalStorage:', error);
      state.settings = { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    } catch (error) {
      console.error('Failed to save settings to LocalStorage:', error);
      showToast('Unable to save settings in browser storage.', 'warning');
    }
  }

  function loadTasks() {
    try {
      const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
      const rawTasks = localStorage.getItem(STORAGE_KEYS.TASKS);

      // Seed realistic sample tasks strictly on first launch only
      if (initialized !== 'true' && rawTasks === null) {
        state.tasks = createSampleTasks();
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
        return;
      }

      // Mark initialized if legacy data existed without flag
      if (initialized !== 'true') {
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      }

      if (!rawTasks) {
        state.tasks = [];
        return;
      }

      const parsed = JSON.parse(rawTasks);
      if (!Array.isArray(parsed)) {
        state.tasks = [];
        return;
      }

      state.tasks = parsed.map(normalizeTask).filter(Boolean);
    } catch (error) {
      console.warn('Could not parse DevTrack tasks from LocalStorage:', error);
      state.tasks = [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    } catch (error) {
      console.error('Failed to save tasks to LocalStorage:', error);
      showToast('Unable to persist tasks. Browser storage may be full.', 'warning');
    }
  }

  /* ------------------------------------------------------------------------
     Statistics & Filtering Pipeline
     ------------------------------------------------------------------------ */
  function computeStats(tasks) {
    const total = tasks.length;
    let todo = 0;
    let inProgress = 0;
    let completed = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let highActive = 0;
    const overdueTasks = [];
    const dueTodayTasks = [];

    for (let i = 0; i < tasks.length; i += 1) {
      const task = tasks[i];
      if (task.status === 'To Do') todo += 1;
      else if (task.status === 'In Progress') inProgress += 1;
      else if (task.status === 'Completed') completed += 1;

      if (task.priority === 'High') {
        high += 1;
        if (task.status !== 'Completed') highActive += 1;
      } else if (task.priority === 'Medium') {
        medium += 1;
      } else if (task.priority === 'Low') {
        low += 1;
      }

      const deadline = getDeadlineInfo(task);
      if (deadline.state === 'overdue') overdueTasks.push(task);
      else if (deadline.state === 'today') dueTodayTasks.push(task);
    }

    // Sort urgent lists earliest deadline first
    overdueTasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    dueTodayTasks.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);

    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      todo,
      inProgress,
      completed,
      remaining: total - completed,
      high,
      medium,
      low,
      highActive,
      completionPct,
      overdueTasks,
      dueTodayTasks
    };
  }

  function sortTasks(taskList, sortBy) {
    const copy = [...taskList];

    if (sortBy === 'deadline') {
      copy.sort((a, b) => {
        const aDue = a.dueDate || '9999-12-31';
        const bDue = b.dueDate || '9999-12-31';
        if (aDue !== bDue) return aDue.localeCompare(bDue);
        const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (pDiff !== 0) return pDiff;
        return b.createdAt - a.createdAt;
      });
      return copy;
    }

    if (sortBy === 'priority') {
      copy.sort((a, b) => {
        const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (pDiff !== 0) return pDiff;
        const aDue = a.dueDate || '9999-12-31';
        const bDue = b.dueDate || '9999-12-31';
        if (aDue !== bDue) return aDue.localeCompare(bDue);
        return b.createdAt - a.createdAt;
      });
      return copy;
    }

    // Default: newest first
    copy.sort((a, b) => b.createdAt - a.createdAt);
    return copy;
  }

  function getScopedTasksForView(viewName) {
    if (viewName === 'my-tasks') {
      return state.tasks.filter((task) => task.status !== 'Completed');
    }
    if (viewName === 'completed') {
      return state.tasks.filter((task) => task.status === 'Completed');
    }
    return state.tasks;
  }

  function getFilteredAndSortedTasks(viewName) {
    const scoped = getScopedTasksForView(viewName);
    const query = state.filters.search.trim().toLowerCase();

    const filtered = scoped.filter((task) => {
      if (query && !task.title.toLowerCase().includes(query)) {
        return false;
      }
      if (viewName !== 'completed' && state.filters.status !== 'all') {
        if (task.status !== state.filters.status) return false;
      }
      if (state.filters.priority !== 'all' && task.priority !== state.filters.priority) {
        return false;
      }
      if (state.filters.category !== 'all' && task.category !== state.filters.category) {
        return false;
      }
      return true;
    });

    return sortTasks(filtered, state.filters.sort);
  }

  /* ------------------------------------------------------------------------
     Theme, Header & Profile Rendering
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    let safeTheme = VALID_THEMES.includes(theme) ? theme : 'navy';
    if (safeTheme === 'dark') safeTheme = 'navy';
    const isDark = safeTheme !== 'light';

    document.documentElement.setAttribute('data-theme', safeTheme);
    document.documentElement.classList.toggle('dark-mode', isDark);
    document.body.classList.toggle('dark-mode', isDark);

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      const themeColors = { navy: '#0b0d12', obsidian: '#050608', light: '#f7f8fa' };
      themeColorMeta.setAttribute('content', themeColors[safeTheme] || '#0b0d12');
    }

    const nextLabel = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    const nextIconMarkup = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    [dom.themeToggleBtn, dom.landingThemeBtn].forEach((btn) => {
      if (!btn) return;
      btn.setAttribute('aria-label', nextLabel);
      btn.setAttribute('title', nextLabel);
      btn.innerHTML = nextIconMarkup;
    });

    dom.themeOptionCards.forEach((card) => {
      const isActive = card.dataset.themeChoice === safeTheme;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-checked', String(isActive));
    });
  }

  function renderHeaderAndProfile() {
    const name = state.settings.profileName || 'Developer';
    const role = state.settings.profileRole || 'Software Engineer';

    dom.welcomeHeading.textContent = `Welcome back, ${name}`;
    dom.currentDateDisplay.textContent = formatHeaderDate(new Date());
    dom.profileDisplayName.textContent = name;
    dom.profileDisplayRole.textContent = role || 'Developer';
    dom.profileAvatarInitials.textContent = getInitials(name);

    // Keep Settings inputs in sync
    dom.settingsName.value = name;
    dom.settingsRole.value = state.settings.profileRole;
    dom.settingDeadlineAlerts.checked = state.settings.deadlineAlerts;
    dom.settingDefaultSort.value = state.settings.defaultSort;
  }

  /* ------------------------------------------------------------------------
     Notifications Rendering
     ------------------------------------------------------------------------ */
  function renderNotifications(stats) {
    const urgentItems = [
      ...stats.overdueTasks.map((task) => ({ task, kind: 'overdue', info: getDeadlineInfo(task) })),
      ...stats.dueTodayTasks.map((task) => ({ task, kind: 'today', info: getDeadlineInfo(task) }))
    ];

    const urgentCount = urgentItems.length;
    if (dom.notificationBtn) {
      const btnLabel =
        urgentCount > 0
          ? `Notifications (${stats.overdueTasks.length} overdue, ${stats.dueTodayTasks.length} due today)`
          : 'Notifications (no urgent deadlines)';
      dom.notificationBtn.setAttribute('title', btnLabel);
      dom.notificationBtn.setAttribute('aria-label', btnLabel);
    }

    if (urgentCount > 0) {
      dom.notificationBadge.textContent = urgentCount > 99 ? '99+' : String(urgentCount);
      dom.notificationBadge.hidden = false;
      dom.notificationSubtitle.textContent = `${urgentCount} task${urgentCount === 1 ? '' : 's'} needing immediate attention`;
    } else {
      dom.notificationBadge.hidden = true;
      dom.notificationSubtitle.textContent = 'All deadlines are under control';
    }

    if (urgentCount === 0) {
      dom.notificationList.innerHTML = `
        <div class="notification-empty">
          No overdue tasks or tasks due today. Great momentum!
        </div>
      `;
      return;
    }

    dom.notificationList.innerHTML = urgentItems
      .map(({ task, kind, info }) => {
        const label =
          kind === 'overdue'
            ? `Overdue by ${info.daysDiff} day${info.daysDiff === 1 ? '' : 's'} • Due ${formatDisplayDate(task.dueDate)}`
            : `Due today (${formatDisplayDate(task.dueDate)}) • ${task.priority} Priority`;

        return `
          <button type="button" class="notification-item" data-notif-task-id="${escapeHTML(task.id)}">
            <span class="notif-dot ${kind}" aria-hidden="true"></span>
            <span class="notif-body">
              <span class="notif-task-title">${escapeHTML(task.title)}</span>
              <span class="notif-meta">${escapeHTML(label)}</span>
            </span>
          </button>
        `;
      })
      .join('');
  }

  /* ------------------------------------------------------------------------
     Task Card & Empty State Builders
     ------------------------------------------------------------------------ */
  function buildSubtasksCardHTML(task) {
    const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
    if (subtasks.length === 0) return '';

    const doneCount = subtasks.filter((s) => s.completed).length;
    const pct = Math.round((doneCount / subtasks.length) * 100);
    const allDone = doneCount === subtasks.length;

    const itemsHTML = subtasks
      .map((sub) => {
        const checkedAttr = sub.completed ? 'checked' : '';
        const doneClass = sub.completed ? 'is-done' : '';
        return `
          <label class="task-subtask-item ${doneClass}">
            <input
              type="checkbox"
              data-action="toggle-subtask"
              data-task-id="${escapeHTML(task.id)}"
              data-subtask-id="${escapeHTML(sub.id)}"
              ${checkedAttr}
            >
            <span>${escapeHTML(sub.title)}</span>
          </label>
        `;
      })
      .join('');

    return `
      <div class="task-subtasks-box">
        <div class="subtasks-box-head">
          <span>Subtasks</span>
          <span class="subtasks-count ${allDone ? 'all-done' : ''}">${doneCount}/${subtasks.length}</span>
        </div>
        <div class="subtask-progress-track" aria-hidden="true">
          <div class="subtask-progress-fill ${allDone ? 'all-done' : ''}" style="width: ${pct}%;"></div>
        </div>
        <div class="task-subtask-list">
          ${itemsHTML}
        </div>
      </div>
    `;
  }

  function buildTaskCardHTML(task, options = {}) {
    const draggable = Boolean(options.draggable);
    const deadline = getDeadlineInfo(task);
    const priorityClass = `priority-${task.priority.toLowerCase()}`;

    let cardStateClass = '';
    let deadlinePillHTML = '';
    let dueDateClass = '';

    if (task.status === 'Completed') {
      cardStateClass = 'is-completed';
    } else if (deadline.state === 'overdue') {
      cardStateClass = 'is-overdue';
      dueDateClass = 'overdue-date';
      const dayText = deadline.daysDiff === 1 ? '1d overdue' : `${deadline.daysDiff}d overdue`;
      deadlinePillHTML = `
        <span class="deadline-pill deadline-overdue" title="Task is past due date">
          <i data-lucide="triangle-alert"></i>
          <span>${escapeHTML(dayText)}</span>
        </span>
      `;
    } else if (deadline.state === 'today') {
      cardStateClass = 'is-due-today';
      dueDateClass = 'today-date';
      deadlinePillHTML = `
        <span class="deadline-pill deadline-today" title="Due today">
          <i data-lucide="clock"></i>
          <span>Due Today</span>
        </span>
      `;
    } else if (deadline.state === 'upcoming' && deadline.daysDiff <= 2) {
      const soonText = deadline.daysDiff === 1 ? 'Due Tomorrow' : `Due in ${deadline.daysDiff}d`;
      deadlinePillHTML = `
        <span class="deadline-pill deadline-soon" title="${escapeHTML(soonText)}">
          <i data-lucide="calendar"></i>
          <span>${escapeHTML(soonText)}</span>
        </span>
      `;
    }

    const descText = task.description
      ? escapeHTML(task.description)
      : '<span style="opacity:0.65;font-style:italic;">No description provided.</span>';

    const startMeta = task.startDate
      ? `<span class="date-chip" title="Start date"><i data-lucide="play"></i>Start: ${escapeHTML(formatDisplayDate(task.startDate))}</span>`
      : '<span class="date-chip">Start: —</span>';

    const subtasksHTML = buildSubtasksCardHTML(task);
    const isFocusing =
      state.focusTimer.attachedTaskId === task.id &&
      (state.focusTimer.isRunning || state.focusTimer.remainingSeconds < FOCUS_DURATIONS.focus);
    const focusBtnHTML =
      task.status !== 'Completed'
        ? `<button
              type="button"
              class="task-action-btn focus-btn ${isFocusing ? 'is-focusing' : ''}"
              data-action="focus-task"
              data-task-id="${escapeHTML(task.id)}"
              title="Start focus timer for this task"
              aria-label="Start focus timer for ${escapeHTML(task.title)}"
            >
              <i data-lucide="timer"></i>
            </button>`
        : '';

    return `
      <article class="task-card ${cardStateClass}" data-task-id="${escapeHTML(task.id)}" ${draggable ? 'draggable="true"' : ''}>
        <div class="task-card-badges">
          <div class="task-badges-left">
            <button
              type="button"
              class="category-tag is-interactive"
              data-action="filter-category"
              data-filter-value="${escapeHTML(task.category)}"
              title="Filter by category: ${escapeHTML(task.category)}"
            >${escapeHTML(task.category)}</button>
            <button
              type="button"
              class="priority-badge ${priorityClass} is-interactive"
              data-action="filter-priority"
              data-filter-value="${escapeHTML(task.priority)}"
              title="Filter by priority: ${escapeHTML(task.priority)}"
            >${escapeHTML(task.priority)}</button>
          </div>
          ${deadlinePillHTML}
        </div>

        <div class="task-card-body">
          <h3 class="task-title">${escapeHTML(task.title)}</h3>
          <p class="task-desc">${descText}</p>
        </div>

        ${subtasksHTML}

        <div class="task-meta-dates">
          ${startMeta}
          <span class="date-chip ${dueDateClass}" title="${escapeHTML(
            deadline.state === 'completed'
              ? 'Task completed'
              : deadline.state === 'overdue'
                ? `Overdue by ${deadline.daysDiff} day${deadline.daysDiff === 1 ? '' : 's'}`
                : deadline.state === 'today'
                  ? 'Due today'
                  : deadline.state === 'upcoming'
                    ? `Due in ${deadline.daysDiff} day${deadline.daysDiff === 1 ? '' : 's'}`
                    : 'Due date'
          )}">
            <i data-lucide="calendar"></i>
            <span>Due: ${escapeHTML(formatDisplayDate(task.dueDate))}</span>
          </span>
        </div>

        <div class="task-card-footer">
          <label class="sr-only" for="status-${escapeHTML(task.id)}">Quick status for ${escapeHTML(task.title)}</label>
          <select
            id="status-${escapeHTML(task.id)}"
            class="status-select"
            data-action="quick-status"
            data-task-id="${escapeHTML(task.id)}"
            data-status="${escapeHTML(task.status)}"
            aria-label="Update status for ${escapeHTML(task.title)}"
          >
            <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>To Do</option>
            <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>

          <div class="task-card-actions">
            ${focusBtnHTML}
            <button
              type="button"
              class="task-action-btn duplicate-btn"
              data-action="duplicate-task"
              data-task-id="${escapeHTML(task.id)}"
              title="Duplicate task"
              aria-label="Duplicate ${escapeHTML(task.title)}"
            >
              <i data-lucide="copy"></i>
            </button>
            <button
              type="button"
              class="task-action-btn edit-btn"
              data-action="edit-task"
              data-task-id="${escapeHTML(task.id)}"
              title="Edit task"
              aria-label="Edit ${escapeHTML(task.title)}"
            >
              <i data-lucide="pencil"></i>
            </button>
            <button
              type="button"
              class="task-action-btn delete-btn"
              data-action="delete-task"
              data-task-id="${escapeHTML(task.id)}"
              title="Delete task"
              aria-label="Delete ${escapeHTML(task.title)}"
            >
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderEmptyState(container, options) {
    const { icon, title, description, showCreateBtn, showResetBtn, showRestoreSampleBtn } = options;
    container.innerHTML = `
      <div class="empty-state-icon" aria-hidden="true">
        <i data-lucide="${escapeHTML(icon)}"></i>
      </div>
      <h3 class="empty-state-title">${escapeHTML(title)}</h3>
      <p class="empty-state-desc">${escapeHTML(description)}</p>
      <div class="empty-state-actions">
        ${
          showCreateBtn
            ? `<button type="button" class="btn btn-primary" data-empty-action="create-task">
                 <i data-lucide="plus"></i>
                 <span>Create New Task</span>
               </button>`
            : ''
        }
        ${
          showResetBtn
            ? `<button type="button" class="btn btn-secondary" data-empty-action="reset-filters">
                 <i data-lucide="rotate-ccw"></i>
                 <span>Reset Filters</span>
               </button>`
            : ''
        }
        ${
          showRestoreSampleBtn
            ? `<button type="button" class="btn btn-ghost" data-empty-action="restore-sample">
                 <i data-lucide="rotate-ccw"></i>
                 <span>Load Sample Tasks</span>
               </button>`
            : ''
        }
      </div>
    `;
    container.hidden = false;
  }

  /* ------------------------------------------------------------------------
     Dashboard Rendering (Stats, Charts, Focus Tasks)
     ------------------------------------------------------------------------ */
  function updateDonutChart(stats) {
    const total = stats.total;
    dom.donutCenterValue.textContent = String(total);

    if (total === 0) {
      dom.donutSegCompleted.setAttribute('stroke-dasharray', `0 ${DONUT_CIRCUMFERENCE}`);
      dom.donutSegCompleted.setAttribute('stroke-dashoffset', '0');
      dom.donutSegProgress.setAttribute('stroke-dasharray', `0 ${DONUT_CIRCUMFERENCE}`);
      dom.donutSegProgress.setAttribute('stroke-dashoffset', '0');
      dom.donutSegTodo.setAttribute('stroke-dasharray', `0 ${DONUT_CIRCUMFERENCE}`);
      dom.donutSegTodo.setAttribute('stroke-dashoffset', '0');
      return;
    }

    const completedLen = (stats.completed / total) * DONUT_CIRCUMFERENCE;
    const progressLen = (stats.inProgress / total) * DONUT_CIRCUMFERENCE;
    const todoLen = (stats.todo / total) * DONUT_CIRCUMFERENCE;

    dom.donutSegCompleted.setAttribute('stroke-dasharray', `${completedLen.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`);
    dom.donutSegCompleted.setAttribute('stroke-dashoffset', '0');

    dom.donutSegProgress.setAttribute('stroke-dasharray', `${progressLen.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`);
    dom.donutSegProgress.setAttribute('stroke-dashoffset', (-completedLen).toFixed(2));

    dom.donutSegTodo.setAttribute('stroke-dasharray', `${todoLen.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`);
    dom.donutSegTodo.setAttribute('stroke-dashoffset', (-(completedLen + progressLen)).toFixed(2));
  }

  function renderDistributionRow(valEl, barEl, count, total) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    valEl.textContent = `${count} (${pct}%)`;
    barEl.style.width = `${pct}%`;
  }

  function renderDashboard(stats) {
    // 1. Deadline Banner
    const overdueCount = stats.overdueTasks.length;
    const todayCount = stats.dueTodayTasks.length;
    if (state.settings.deadlineAlerts && (overdueCount > 0 || todayCount > 0)) {
      const parts = [];
      if (overdueCount > 0) parts.push(`${overdueCount} overdue task${overdueCount === 1 ? '' : 's'}`);
      if (todayCount > 0) parts.push(`${todayCount} task${todayCount === 1 ? '' : 's'} due today`);
      dom.deadlineBannerTitle.textContent = overdueCount > 0 ? 'Deadline Warning' : 'Due Today';
      dom.deadlineBannerText.textContent = `You have ${parts.join(' and ')}. Review priorities to stay on schedule.`;
      dom.deadlineAlertBanner.hidden = false;
    } else {
      dom.deadlineAlertBanner.hidden = true;
    }

    // 2. Five Statistics Cards
    dom.statTotal.textContent = String(stats.total);
    dom.statPending.textContent = String(stats.todo);
    dom.statInProgress.textContent = String(stats.inProgress);
    dom.statCompleted.textContent = String(stats.completed);
    dom.statCompletion.textContent = `${stats.completionPct}%`;
    dom.statCompletionMeta.textContent = stats.total > 0 ? `${stats.completed}/${stats.total} completed` : 'No tasks yet';

    // 3. Overall Completion Progress Card
    let totalSubtasks = 0;
    let completedSubtasks = 0;
    state.tasks.forEach((task) => {
      if (Array.isArray(task.subtasks)) {
        totalSubtasks += task.subtasks.length;
        completedSubtasks += task.subtasks.filter((sub) => sub.completed).length;
      }
    });

    dom.vizCompletionPill.textContent = `${stats.completionPct}% Done`;
    dom.vizCompletionPct.textContent = `${stats.completionPct}%`;
    dom.vizCompletionCaption.textContent = `${stats.completed} of ${stats.total} task${stats.total === 1 ? '' : 's'} completed`;
    dom.vizCompletionCaption.title =
      totalSubtasks > 0
        ? `${completedSubtasks} of ${totalSubtasks} subtasks completed across workspace`
        : 'No subtasks tracked yet';
    dom.vizOverallBarFill.style.width = `${stats.completionPct}%`;
    dom.vizOverallProgressbar.setAttribute('aria-valuenow', String(stats.completionPct));
    dom.vizRemainingCount.textContent = String(stats.remaining);
    dom.vizDueTodayCount.textContent = String(todayCount);
    dom.vizOverdueCount.textContent = String(overdueCount);

    // 4. Status Distribution + Donut
    updateDonutChart(stats);
    renderDistributionRow(dom.distTodoVal, dom.distTodoBar, stats.todo, stats.total);
    renderDistributionRow(dom.distProgressVal, dom.distProgressBar, stats.inProgress, stats.total);
    renderDistributionRow(dom.distCompletedVal, dom.distCompletedBar, stats.completed, stats.total);

    // 5. Priority Distribution
    renderDistributionRow(dom.distHighVal, dom.distHighBar, stats.high, stats.total);
    renderDistributionRow(dom.distMediumVal, dom.distMediumBar, stats.medium, stats.total);
    renderDistributionRow(dom.distLowVal, dom.distLowBar, stats.low, stats.total);

    if (stats.total === 0) {
      dom.priorityInsightText.textContent = 'Add tasks to analyze your priority workload.';
    } else if (stats.highActive > 0) {
      dom.priorityInsightText.textContent = `${stats.highActive} active high-priority task${stats.highActive === 1 ? '' : 's'} in your queue.`;
    } else {
      dom.priorityInsightText.textContent = 'No active high-priority tasks remaining.';
    }

    // 6. Dashboard Task Preview (or Live Search Results if header search active)
    const searchQuery = state.filters.search.trim().toLowerCase();
    let previewTasks = [];

    if (searchQuery) {
      dom.dashboardTasksHeading.textContent = `Search Results for "${state.filters.search.trim()}"`;
      dom.dashboardTasksSubheading.textContent = 'Matching tasks across your workspace';
      previewTasks = sortTasks(
        state.tasks.filter((t) => t.title.toLowerCase().includes(searchQuery)),
        'deadline'
      );
    } else if (state.dashboardTab === 'recent') {
      dom.dashboardTasksHeading.textContent = 'Recently Added Tasks';
      dom.dashboardTasksSubheading.textContent = 'Latest tasks ordered by creation time';
      previewTasks = sortTasks(state.tasks, 'newest').slice(0, 6);
    } else {
      dom.dashboardTasksHeading.textContent = 'Focus & Active Tasks';
      const activeOnly = state.tasks.filter((t) => t.status !== 'Completed');
      dom.dashboardTasksSubheading.textContent =
        activeOnly.length > 0
          ? `Prioritized by deadlines and urgency • ${activeOnly.length} active remaining`
          : 'Prioritized by deadlines and urgency';
      previewTasks = sortTasks(activeOnly.length > 0 ? activeOnly : state.tasks, 'deadline').slice(0, 6);
    }

    if (state.tasks.length === 0) {
      dom.dashboardTaskGrid.innerHTML = '';
      renderEmptyState(dom.dashboardEmptyState, {
        icon: 'clipboard-list',
        title: 'Your DevTrack workspace is empty',
        description: 'Create your first coding task to start tracking deadlines, priorities, and sprint completion.',
        showCreateBtn: true,
        showResetBtn: false,
        showRestoreSampleBtn: true
      });
    } else if (previewTasks.length === 0) {
      dom.dashboardTaskGrid.innerHTML = '';
      renderEmptyState(dom.dashboardEmptyState, {
        icon: 'search',
        title: 'No matching tasks found',
        description: `No task titles match "${state.filters.search.trim()}". Try another keyword or clear your search.`,
        showCreateBtn: false,
        showResetBtn: true,
        showRestoreSampleBtn: false
      });
    } else {
      dom.dashboardEmptyState.hidden = true;
      dom.dashboardTaskGrid.innerHTML = previewTasks.map(buildTaskCardHTML).join('');
    }
  }

  /* ------------------------------------------------------------------------
     Tasks Workspace Rendering (All Tasks / My Tasks / Completed)
     ------------------------------------------------------------------------ */
  function populateCategoryFilter() {
    const known = new Set(DEFAULT_CATEGORIES);
    state.tasks.forEach((task) => {
      if (task.category) known.add(task.category);
    });

    const currentVal = state.filters.category;
    const optionsHTML = ['<option value="all">All Categories</option>']
      .concat(
        Array.from(known)
          .sort((a, b) => a.localeCompare(b))
          .map((cat) => `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`)
      )
      .join('');

    dom.filterCategory.innerHTML = optionsHTML;
    dom.filterCategory.value = Array.from(known).includes(currentVal) ? currentVal : 'all';
    if (dom.filterCategory.value !== currentVal) {
      state.filters.category = 'all';
    }
  }

  function configureStatusFilterForView(viewName) {
    if (viewName === 'completed') {
      dom.filterStatusWrapper.hidden = true;
      return;
    }

    dom.filterStatusWrapper.hidden = false;
    const prevVal = state.filters.status;

    if (viewName === 'my-tasks') {
      dom.filterStatus.innerHTML = `
        <option value="all">All Active</option>
        <option value="To Do">To Do</option>
        <option value="In Progress">In Progress</option>
      `;
      if (prevVal === 'Completed') {
        state.filters.status = 'all';
      }
      dom.filterStatus.value = state.filters.status;
    } else {
      dom.filterStatus.innerHTML = `
        <option value="all">All Statuses</option>
        <option value="To Do">To Do</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      `;
      dom.filterStatus.value = state.filters.status;
    }
  }

  function renderKanbanBoard(visibleTasks, viewName) {
    const columns = [
      { status: 'To Do', dotClass: 'dot-violet' },
      { status: 'In Progress', dotClass: 'dot-blue' },
      { status: 'Completed', dotClass: 'dot-emerald' }
    ];

    dom.tasksKanban.innerHTML = columns
      .map((col) => {
        const colTasks = visibleTasks.filter((task) => task.status === col.status);
        const cardsHTML =
          colTasks.length > 0
            ? colTasks.map((task) => buildTaskCardHTML(task, { draggable: true })).join('')
            : `<div class="kanban-drop-empty">${
                viewName === 'my-tasks' && col.status === 'Completed'
                  ? 'Drop a task card here to mark it Completed'
                  : `Drop tasks here to move to ${escapeHTML(col.status)}`
              }</div>`;

        return `
          <section class="kanban-column" aria-label="${escapeHTML(col.status)} column">
            <div class="kanban-column-header">
              <div class="kanban-column-title-group">
                <span class="dot ${col.dotClass}" aria-hidden="true"></span>
                <h3 class="kanban-column-title">${escapeHTML(col.status)}</h3>
                <span class="count-pill">${colTasks.length}</span>
              </div>
              <button
                type="button"
                class="icon-btn icon-btn-sm kanban-add-btn"
                data-kanban-add-status="${escapeHTML(col.status)}"
                title="Add task in ${escapeHTML(col.status)}"
                aria-label="Add task in ${escapeHTML(col.status)}"
              >
                <i data-lucide="plus"></i>
              </button>
            </div>
            <div class="kanban-column-body" data-kanban-status="${escapeHTML(col.status)}">
              ${cardsHTML}
            </div>
          </section>
        `;
      })
      .join('');
  }

  function renderTasksWorkspace(stats) {
    const viewName = state.activeView;
    if (!['all-tasks', 'my-tasks', 'completed'].includes(viewName)) return;

    const urgentMyTasksParts = [];
    if (stats.overdueTasks.length > 0) urgentMyTasksParts.push(`${stats.overdueTasks.length} overdue`);
    if (stats.dueTodayTasks.length > 0) urgentMyTasksParts.push(`${stats.dueTodayTasks.length} due today`);

    const viewMeta = {
      'all-tasks': {
        title: 'All Tasks',
        subtitle: 'Search, filter, prioritize, and update all tracked development tasks.'
      },
      'my-tasks': {
        title: 'My Tasks',
        subtitle:
          urgentMyTasksParts.length > 0
            ? `Focused active development queue (${urgentMyTasksParts.join(', ')}).`
            : 'Focused active development queue (To Do and In Progress tasks).'
      },
      completed: {
        title: 'Completed Tasks',
        subtitle: 'Shipped features, resolved bugs, and finished milestones.'
      }
    }[viewName];

    dom.tasksViewTitle.textContent = viewMeta.title;
    dom.tasksViewSubtitle.textContent = viewMeta.subtitle;

    populateCategoryFilter();
    configureStatusFilterForView(viewName);

    const supportsKanban = viewName !== 'completed';
    const useKanban = supportsKanban && state.settings.taskLayout === 'board';
    dom.tasksLayoutToggle.hidden = !supportsKanban;
    dom.tasksLayoutButtons.forEach((btn) => {
      const isActive = btn.dataset.layoutMode === (useKanban ? 'board' : 'grid');
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    const scopedTotal = getScopedTasksForView(viewName).length;
    const visibleTasks = getFilteredAndSortedTasks(viewName);

    dom.tasksViewCount.textContent = `${visibleTasks.length} task${visibleTasks.length === 1 ? '' : 's'}`;
    dom.clearCompletedBtn.hidden = !(viewName === 'completed' && stats.completed > 0);

    // Sync toolbar UI values
    if (dom.filterSearchInput.value !== state.filters.search) {
      dom.filterSearchInput.value = state.filters.search;
    }
    dom.filterPriority.value = state.filters.priority;
    dom.filterSort.value = state.filters.sort;

    const hasSearchFilter = state.filters.search.trim() !== '';
    const hasStatusFilter = viewName !== 'completed' && state.filters.status !== 'all';
    const hasPriorityFilter = state.filters.priority !== 'all';
    const hasCategoryFilter = state.filters.category !== 'all';

    dom.filterSearchInput.classList.toggle('has-active-filter', hasSearchFilter);
    dom.filterStatus.classList.toggle('has-active-filter', hasStatusFilter);
    dom.filterPriority.classList.toggle('has-active-filter', hasPriorityFilter);
    dom.filterCategory.classList.toggle('has-active-filter', hasCategoryFilter);

    let activeFilterCount = 0;
    if (hasSearchFilter) activeFilterCount += 1;
    if (hasStatusFilter) activeFilterCount += 1;
    if (hasPriorityFilter) activeFilterCount += 1;
    if (hasCategoryFilter) activeFilterCount += 1;
    const resetLabel = dom.resetFiltersBtn.querySelector('span');
    if (resetLabel) {
      resetLabel.textContent = activeFilterCount > 0 ? `Reset (${activeFilterCount})` : 'Reset';
    }
    const hasFiltersApplied = activeFilterCount > 0;
    dom.resetFiltersBtn.classList.toggle('has-active-filters', hasFiltersApplied);

    const shouldRenderKanban =
      useKanban &&
      state.tasks.length > 0 &&
      !(hasFiltersApplied && visibleTasks.length === 0) &&
      !(viewName === 'my-tasks' && scopedTotal === 0);

    if (shouldRenderKanban) {
      dom.tasksEmptyState.hidden = true;
      dom.tasksGrid.hidden = true;
      dom.tasksGrid.innerHTML = '';
      dom.tasksKanban.hidden = false;
      renderKanbanBoard(visibleTasks, viewName);
      return;
    }

    dom.tasksKanban.hidden = true;
    dom.tasksKanban.innerHTML = '';
    dom.tasksGrid.hidden = false;

    if (visibleTasks.length > 0) {
      dom.tasksEmptyState.hidden = true;
      dom.tasksGrid.innerHTML = visibleTasks.map((task) => buildTaskCardHTML(task)).join('');
      return;
    }

    dom.tasksGrid.innerHTML = '';

    if (state.tasks.length === 0) {
      renderEmptyState(dom.tasksEmptyState, {
        icon: 'clipboard-list',
        title: 'No tasks created yet',
        description: 'Add a development task to organize your backlog, deadlines, and progress.',
        showCreateBtn: true,
        showResetBtn: false,
        showRestoreSampleBtn: true
      });
    } else if (scopedTotal === 0 && viewName === 'my-tasks') {
      renderEmptyState(dom.tasksEmptyState, {
        icon: 'circle-check',
        title: 'All active tasks completed!',
        description: 'Your To Do and In Progress queue is clear. Create a new task or review your completed log.',
        showCreateBtn: true,
        showResetBtn: false,
        showRestoreSampleBtn: false
      });
    } else if (scopedTotal === 0 && viewName === 'completed') {
      renderEmptyState(dom.tasksEmptyState, {
        icon: 'award',
        title: 'No completed tasks yet',
        description: 'Mark a task as Completed from any board or card to see your finished work here.',
        showCreateBtn: false,
        showResetBtn: false,
        showRestoreSampleBtn: false
      });
    } else if (hasFiltersApplied) {
      renderEmptyState(dom.tasksEmptyState, {
        icon: 'list-filter',
        title: 'No tasks match your filters',
        description: 'Try broadening your search query, status, priority, or category filter.',
        showCreateBtn: false,
        showResetBtn: true,
        showRestoreSampleBtn: false
      });
    }
  }

  /* ------------------------------------------------------------------------
     Sidebar & Global UI Render
     ------------------------------------------------------------------------ */
  function renderSidebarAndStorageSummary(stats) {
    dom.navBadgeAll.textContent = String(stats.total);
    dom.navBadgeActive.textContent = String(stats.todo + stats.inProgress);
    dom.navBadgeCompleted.textContent = String(stats.completed);

    dom.sidebarProgressPct.textContent = `${stats.completionPct}%`;
    dom.sidebarProgressFill.style.width = `${stats.completionPct}%`;
    dom.sidebarProgressNote.textContent = `${stats.completed} of ${stats.total} completed`;

    dom.settingsStorageSummary.textContent = `${stats.total} task${stats.total === 1 ? '' : 's'} currently stored in Browser LocalStorage.`;
  }

  /* ------------------------------------------------------------------------
     Developer Focus Timer (Pomodoro Sprint Timer)
     ------------------------------------------------------------------------ */
  function formatTimer(totalSeconds) {
    const clamped = Math.max(0, Math.floor(totalSeconds));
    const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
    const secs = String(clamped % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function playFocusChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch {
      // Ignore audio restriction errors in headless/muted environments
    }
  }

  function saveFocusState() {
    try {
      localStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(state.focusTimer));
    } catch {
      // Ignore storage failures
    }
  }

  function stopFocusInterval() {
    if (state.focusIntervalId !== null) {
      window.clearInterval(state.focusIntervalId);
      state.focusIntervalId = null;
    }
  }

  function handleFocusSessionComplete() {
    stopFocusInterval();
    const finishedMode = state.focusTimer.mode;
    const today = getLocalDateString();

    if (state.focusTimer.sessionsDate !== today) {
      state.focusTimer.sessionsDate = today;
      state.focusTimer.completedToday = 0;
    }

    if (finishedMode === 'focus') {
      state.focusTimer.completedToday += 1;
      state.focusTimer.mode = 'break';
      state.focusTimer.remainingSeconds = FOCUS_DURATIONS.break;
      showToast('Focus sprint complete! Time for a 5-minute break.', 'success');
    } else {
      state.focusTimer.mode = 'focus';
      state.focusTimer.remainingSeconds = FOCUS_DURATIONS.focus;
      showToast('Break finished! Ready for your next focus sprint.', 'info');
    }

    state.focusTimer.isRunning = false;
    state.focusTimer.endTimestamp = null;
    playFocusChime();
    saveFocusState();
    renderApp();
  }

  function syncFocusTick() {
    if (!state.focusTimer.isRunning || !state.focusTimer.endTimestamp) return;
    const remaining = Math.max(0, Math.ceil((state.focusTimer.endTimestamp - Date.now()) / 1000));
    state.focusTimer.remainingSeconds = remaining;

    if (remaining <= 0) {
      handleFocusSessionComplete();
      return;
    }

    renderFocusTimer();
  }

  function startFocusInterval() {
    stopFocusInterval();
    state.focusIntervalId = window.setInterval(syncFocusTick, 500);
  }

  function loadFocusState() {
    const today = getLocalDateString();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FOCUS);
      if (!raw) {
        state.focusTimer.sessionsDate = today;
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;

      const mode = parsed.mode === 'break' ? 'break' : 'focus';
      const sessionsDate = String(parsed.sessionsDate || today);
      const completedToday = sessionsDate === today ? Math.max(0, Number(parsed.completedToday) || 0) : 0;
      const attachedTaskId = parsed.attachedTaskId ? String(parsed.attachedTaskId) : null;
      const isRunning = Boolean(parsed.isRunning && parsed.endTimestamp);
      const endTimestamp = isRunning ? Number(parsed.endTimestamp) : null;

      let remainingSeconds = Number.isFinite(Number(parsed.remainingSeconds))
        ? Math.max(0, Number(parsed.remainingSeconds))
        : FOCUS_DURATIONS[mode];

      if (isRunning && endTimestamp) {
        remainingSeconds = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      }

      state.focusTimer = {
        mode,
        remainingSeconds: remainingSeconds || FOCUS_DURATIONS[mode],
        isRunning: isRunning && remainingSeconds > 0,
        endTimestamp: isRunning && remainingSeconds > 0 ? endTimestamp : null,
        attachedTaskId,
        completedToday,
        sessionsDate: today
      };

      if (state.focusTimer.isRunning) {
        startFocusInterval();
      }
    } catch {
      state.focusTimer.sessionsDate = today;
    }
  }

  function validateAttachedFocusTask() {
    if (!state.focusTimer.attachedTaskId) return;
    const exists = state.tasks.some((t) => t.id === state.focusTimer.attachedTaskId && t.status !== 'Completed');
    if (!exists) {
      state.focusTimer.attachedTaskId = null;
      saveFocusState();
    }
  }

  function renderFocusTimer() {
    validateAttachedFocusTask();
    const { mode, remainingSeconds, isRunning, attachedTaskId, completedToday } = state.focusTimer;
    const formatted = formatTimer(remainingSeconds);

    dom.focusTimerDisplay.textContent = formatted;
    dom.focusSessionsPill.textContent = `${completedToday} done`;
    dom.sidebarFocusCard.classList.toggle('is-running', isRunning);

    dom.focusModeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.focusMode === mode);
    });

    const attachedTask = attachedTaskId ? state.tasks.find((t) => t.id === attachedTaskId) : null;
    if (attachedTask) {
      dom.focusTaskLabel.textContent = attachedTask.title;
      dom.focusTaskLabel.title = attachedTask.title;
      dom.focusDetachBtn.hidden = false;
    } else {
      dom.focusTaskLabel.textContent = mode === 'break' ? 'Break Interval' : 'Unlinked Focus Timer';
      dom.focusTaskLabel.title = dom.focusTaskLabel.textContent;
      dom.focusDetachBtn.hidden = true;
    }

    dom.focusToggleBtn.classList.toggle('is-active', isRunning);
    dom.focusToggleBtn.setAttribute('aria-label', isRunning ? 'Pause focus timer' : 'Start focus timer');
    dom.focusToggleBtn.setAttribute('title', isRunning ? 'Pause timer' : 'Start timer');
    dom.focusToggleBtn.innerHTML = `<i data-lucide="${isRunning ? 'pause' : 'play'}"></i>`;

    const isMidSprint = isRunning || remainingSeconds < FOCUS_DURATIONS[mode];
    if (dom.headerFocusPill) {
      dom.headerFocusPill.hidden = !isMidSprint;
      dom.headerFocusPill.classList.toggle('is-running', isRunning);
      dom.headerFocusTime.textContent = formatted;
    }

    document.title = isRunning ? `[${formatted}] DevTrack` : DEFAULT_DOCUMENT_TITLE;
    renderIcons();
  }

  function toggleFocusTimer() {
    if (state.focusTimer.isRunning) {
      syncFocusTick();
      state.focusTimer.isRunning = false;
      state.focusTimer.endTimestamp = null;
      stopFocusInterval();
    } else {
      if (state.focusTimer.remainingSeconds <= 0) {
        state.focusTimer.remainingSeconds = FOCUS_DURATIONS[state.focusTimer.mode];
      }
      state.focusTimer.isRunning = true;
      state.focusTimer.endTimestamp = Date.now() + state.focusTimer.remainingSeconds * 1000;
      startFocusInterval();
    }
    saveFocusState();
    renderFocusTimer();
  }

  function resetFocusTimer() {
    stopFocusInterval();
    state.focusTimer.isRunning = false;
    state.focusTimer.endTimestamp = null;
    state.focusTimer.remainingSeconds = FOCUS_DURATIONS[state.focusTimer.mode];
    saveFocusState();
    renderFocusTimer();
  }

  function setFocusMode(mode) {
    if (!['focus', 'break'].includes(mode) || state.focusTimer.mode === mode) return;
    stopFocusInterval();
    state.focusTimer.mode = mode;
    state.focusTimer.isRunning = false;
    state.focusTimer.endTimestamp = null;
    state.focusTimer.remainingSeconds = FOCUS_DURATIONS[mode];
    saveFocusState();
    renderFocusTimer();
  }

  function attachTaskToFocusTimer(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    state.focusTimer.mode = 'focus';
    state.focusTimer.attachedTaskId = task.id;
    state.focusTimer.remainingSeconds = FOCUS_DURATIONS.focus;
    state.focusTimer.isRunning = true;
    state.focusTimer.endTimestamp = Date.now() + FOCUS_DURATIONS.focus * 1000;
    startFocusInterval();
    saveFocusState();
    renderApp();
    showToast(`Focus timer started for "${task.title}".`, 'success');
  }

  function detachFocusTask() {
    state.focusTimer.attachedTaskId = null;
    saveFocusState();
    renderApp();
  }

  function renderLandingSummary(stats) {
    if (!dom.landingStorageSummary) return;
    if (stats.total === 0) {
      dom.landingStorageSummary.textContent = 'LocalStorage · Empty workspace';
      return;
    }
    const label = stats.total === 1 ? 'task' : 'tasks';
    dom.landingStorageSummary.textContent = `LocalStorage · ${stats.total} ${label} (${stats.completionPct}% done)`;
  }

  function renderApp() {
    const onLanding = state.activeScreen === 'landing';
    if (dom.landingPage && dom.appShell) {
      dom.landingPage.hidden = !onLanding;
      dom.appShell.hidden = onLanding;
    }

    applyTheme(state.settings.theme);
    const stats = computeStats(state.tasks);

    if (onLanding) {
      renderLandingSummary(stats);
      renderIcons();
      return;
    }

    renderHeaderAndProfile();
    renderSidebarAndStorageSummary(stats);
    renderNotifications(stats);
    renderFocusTimer();

    // Sync header search clear indicator
    const hasSearch = state.filters.search.trim().length > 0;
    dom.headerSearchClear.hidden = !hasSearch;
    dom.headerSearchWrap.classList.toggle('has-value', hasSearch);
    if (dom.headerSearchInput.value !== state.filters.search) {
      dom.headerSearchInput.value = state.filters.search;
    }

    // View visibility
    dom.viewDashboard.hidden = state.activeView !== 'dashboard';
    dom.viewTasks.hidden = !['all-tasks', 'my-tasks', 'completed'].includes(state.activeView);
    dom.viewSettings.hidden = state.activeView !== 'settings';

    dom.navItems.forEach((btn) => {
      const isCurrent = btn.dataset.view === state.activeView;
      btn.classList.toggle('active', isCurrent);
      if (isCurrent) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (state.activeView === 'dashboard') {
      renderDashboard(stats);
    } else if (['all-tasks', 'my-tasks', 'completed'].includes(state.activeView)) {
      renderTasksWorkspace(stats);
    }

    renderIcons();
  }

  /* ------------------------------------------------------------------------
     View Navigation & Mobile Drawer
     ------------------------------------------------------------------------ */
  function updateUrlHash(hashName) {
    const targetHash = `#${hashName}`;
    if (window.location.hash !== targetHash) {
      try {
        history.replaceState(null, '', targetHash);
      } catch (err) {
        window.location.hash = targetHash;
      }
    }
  }

  function syncRouteFromHash() {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (VALID_VIEWS.includes(hash)) {
      state.activeScreen = 'workspace';
      state.activeView = hash;
      return;
    }
    state.activeScreen = 'landing';
  }

  function enterWorkspace(viewName = 'dashboard', layoutMode = null) {
    const safeView = VALID_VIEWS.includes(viewName) ? viewName : 'dashboard';
    state.activeScreen = 'workspace';
    state.activeView = safeView;
    if (layoutMode === 'grid' || layoutMode === 'board') {
      state.settings.taskLayout = layoutMode;
      saveSettings();
    }
    closeMobileSidebar();
    closeNotificationPopover();
    updateUrlHash(safeView);
    renderApp();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function showLandingPage() {
    state.activeScreen = 'landing';
    closeMobileSidebar();
    closeNotificationPopover();
    updateUrlHash('home');
    renderApp();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function switchView(viewName) {
    if (!VALID_VIEWS.includes(viewName)) {
      return;
    }
    state.activeScreen = 'workspace';
    state.activeView = viewName;
    closeMobileSidebar();
    closeNotificationPopover();
    updateUrlHash(viewName);
    renderApp();
  }

  function openMobileSidebar() {
    dom.sidebar.classList.add('open');
    dom.sidebarBackdrop.classList.add('visible');
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('open');
    dom.sidebarBackdrop.classList.remove('visible');
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleNotificationPopover() {
    const willOpen = dom.notificationPopover.hidden;
    dom.notificationPopover.hidden = !willOpen;
    dom.notificationBtn.setAttribute('aria-expanded', String(willOpen));
  }

  function closeNotificationPopover() {
    dom.notificationPopover.hidden = true;
    dom.notificationBtn.setAttribute('aria-expanded', 'false');
  }

  /* ------------------------------------------------------------------------
     Task CRUD Operations
     ------------------------------------------------------------------------ */
  function createTask(payload) {
    const now = Date.now();
    const newTask = {
      id: generateTaskId(),
      title: payload.title,
      description: payload.description,
      category: payload.category,
      priority: payload.priority,
      status: payload.status,
      startDate: payload.startDate,
      dueDate: payload.dueDate,
      subtasks: normalizeSubtasks(payload.subtasks),
      createdAt: now,
      updatedAt: now
    };
    state.tasks.unshift(newTask);
    saveTasks();
    renderApp();
    showToast(`Task "${newTask.title}" created.`, 'success');
  }

  function updateTask(taskId, payload) {
    const index = state.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) return;

    const existing = state.tasks[index];
    state.tasks[index] = {
      ...existing,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      priority: payload.priority,
      status: payload.status,
      startDate: payload.startDate,
      dueDate: payload.dueDate,
      subtasks: normalizeSubtasks(payload.subtasks),
      updatedAt: Date.now()
    };

    saveTasks();
    renderApp();
    showToast(`Task "${payload.title}" updated.`, 'success');
  }

  function toggleTaskSubtask(taskId, subtaskId) {
    const index = state.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) return;

    const existing = state.tasks[index];
    const subtasks = Array.isArray(existing.subtasks) ? existing.subtasks : [];
    const nextSubtasks = subtasks.map((sub) =>
      sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
    );

    state.tasks[index] = {
      ...existing,
      subtasks: nextSubtasks,
      updatedAt: Date.now()
    };

    saveTasks();
    renderApp();
  }

  function duplicateTaskById(taskId) {
    const source = state.tasks.find((t) => t.id === taskId);
    if (!source) return;

    const now = Date.now();
    const baseTitle = source.title.endsWith(' (Copy)') ? source.title : `${source.title} (Copy)`;
    const clonedSubtasks = normalizeSubtasks(source.subtasks).map((sub) => ({
      ...sub,
      id: generateSubtaskId(),
      completed: false
    }));

    const duplicated = {
      ...source,
      id: generateTaskId(),
      title: baseTitle.slice(0, 120),
      status: 'To Do',
      subtasks: clonedSubtasks,
      createdAt: now,
      updatedAt: now
    };

    state.tasks.unshift(duplicated);
    saveTasks();
    renderApp();
    showToast(`Duplicated "${source.title}".`, 'success');
  }

  function quickUpdateStatus(taskId, newStatus) {
    if (!VALID_STATUSES.includes(newStatus)) return;
    const index = state.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) return;

    const existing = state.tasks[index];
    if (existing.status === newStatus) return;

    state.tasks[index] = {
      ...existing,
      status: newStatus,
      updatedAt: Date.now()
    };

    saveTasks();
    renderApp();
    showToast(`Status updated to "${newStatus}".`, 'success');
  }

  function deleteTaskById(taskId) {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;

    state.tasks = state.tasks.filter((t) => t.id !== taskId);
    saveTasks();
    renderApp();
    showToast(`Deleted "${target.title}".`, 'info');
  }

  function clearCompletedTasks() {
    const completedCount = state.tasks.filter((t) => t.status === 'Completed').length;
    if (completedCount === 0) return;

    state.tasks = state.tasks.filter((t) => t.status !== 'Completed');
    saveTasks();
    renderApp();
    showToast(`Cleared ${completedCount} completed task${completedCount === 1 ? '' : 's'}.`, 'info');
  }

  function deleteAllTasks() {
    state.tasks = [];
    saveTasks();
    renderApp();
    showToast('All tasks have been deleted.', 'info');
  }

  function restoreSampleTasks() {
    state.tasks = createSampleTasks();
    saveTasks();
    renderApp();
    showToast('6 sample developer tasks loaded.', 'success');
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function escapeCSVCell(value) {
    let text = String(value == null ? '' : value);
    if (/^[=+\-@\t\r]/.test(text)) {
      text = `'${text}`;
    }
    return `"${text.replace(/"/g, '""')}"`;
  }

  function exportTasksJSON() {
    const payload = JSON.stringify(state.tasks, null, 2);
    downloadTextFile(`devtrack-tasks-${getLocalDateString()}.json`, payload, 'application/json');
    showToast('Tasks exported as JSON.', 'success');
  }

  function exportTasksCSV() {
    if (state.tasks.length === 0) {
      showToast('There are no tasks to export.', 'info');
      return;
    }
    const headers = ['Title', 'Description', 'Category', 'Priority', 'Status', 'Start Date', 'Due Date', 'Subtasks Done', 'Subtasks Total'];
    const rows = state.tasks.map((task) => {
      const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
      const doneCount = subtasks.filter((sub) => sub.completed).length;
      return [
        task.title,
        task.description,
        task.category,
        task.priority,
        task.status,
        task.startDate || '',
        task.dueDate || '',
        doneCount,
        subtasks.length
      ]
        .map(escapeCSVCell)
        .join(',');
    });
    const csv = [headers.map(escapeCSVCell).join(','), ...rows].join('\r\n');
    downloadTextFile(`devtrack-tasks-${getLocalDateString()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Tasks exported as CSV.', 'success');
  }

  function openImportModal(importedTasks) {
    state.lastFocusedElement = document.activeElement;
    state.pendingImportedTasks = importedTasks;
    dom.importSummaryText.textContent = `Found ${importedTasks.length} valid task${importedTasks.length === 1 ? '' : 's'} in the backup file. Would you like to merge new tasks or replace your current ${state.tasks.length} task${state.tasks.length === 1 ? '' : 's'}?`;
    dom.importModal.hidden = false;
    renderIcons();
    dom.importMergeBtn.focus();
  }

  function restoreLastFocus() {
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
    state.lastFocusedElement = null;
  }

  function closeImportModal() {
    dom.importModal.hidden = true;
    state.pendingImportedTasks = [];
    restoreLastFocus();
  }

  function applyImportedTasks(mode, importedTasks) {
    if (!Array.isArray(importedTasks) || importedTasks.length === 0) return;

    if (mode === 'replace') {
      state.tasks = importedTasks;
      saveTasks();
      renderApp();
      showToast(`Imported and replaced workspace with ${importedTasks.length} task${importedTasks.length === 1 ? '' : 's'}.`, 'success');
      return;
    }

    const existingIds = new Set(state.tasks.map((t) => t.id));
    const uniqueNewTasks = importedTasks.filter((t) => !existingIds.has(t.id));
    const skippedCount = importedTasks.length - uniqueNewTasks.length;

    if (uniqueNewTasks.length === 0) {
      showToast(`All ${importedTasks.length} imported tasks already exist in your workspace.`, 'info');
      return;
    }

    state.tasks = [...uniqueNewTasks, ...state.tasks];
    saveTasks();
    renderApp();
    const skippedNote = skippedCount > 0 ? ` (${skippedCount} duplicate${skippedCount === 1 ? '' : 's'} skipped)` : '';
    showToast(`Merged ${uniqueNewTasks.length} new task${uniqueNewTasks.length === 1 ? '' : 's'}${skippedNote}.`, 'success');
  }

  function handleImportFileSelected(event) {
    const file = event.target.files && event.target.files[0];
    dom.importFileInput.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(parsed)) {
          showToast('Invalid JSON format: expected an array of tasks.', 'warning');
          return;
        }
        const normalized = parsed.map(normalizeTask).filter(Boolean);
        if (normalized.length === 0) {
          showToast('No valid tasks found in the selected JSON file.', 'warning');
          return;
        }

        if (state.tasks.length === 0) {
          applyImportedTasks('replace', normalized);
        } else {
          openImportModal(normalized);
        }
      } catch {
        showToast('Could not parse JSON file. Please verify the file contents.', 'warning');
      }
    };
    reader.onerror = () => {
      showToast('Failed to read the selected file.', 'warning');
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------------
     Modals & Validation
     ------------------------------------------------------------------------ */
  function clearFieldError(inputEl, errorEl) {
    if (inputEl) inputEl.classList.remove('is-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function clearTaskFormErrors() {
    clearFieldError(dom.taskTitleInput, dom.errorTaskTitle);
    clearFieldError(dom.taskStartDateInput, dom.errorTaskStartDate);
    clearFieldError(dom.taskDueDateInput, dom.errorTaskDueDate);
  }

  function setFieldError(inputEl, errorEl, message) {
    inputEl.classList.add('is-invalid');
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function renderModalSubtasks() {
    if (!dom.subtaskEditorList) return;
    if (state.modalSubtasks.length === 0) {
      dom.subtaskEditorList.innerHTML = '';
      return;
    }

    dom.subtaskEditorList.innerHTML = state.modalSubtasks
      .map((sub) => {
        const checkedAttr = sub.completed ? 'checked' : '';
        const doneClass = sub.completed ? 'is-done' : '';
        return `
          <li class="subtask-editor-item" data-modal-subtask-id="${escapeHTML(sub.id)}">
            <label class="subtask-editor-label ${doneClass}">
              <input type="checkbox" data-modal-sub-toggle="${escapeHTML(sub.id)}" ${checkedAttr}>
              <span>${escapeHTML(sub.title)}</span>
            </label>
            <button
              type="button"
              class="subtask-remove-btn"
              data-modal-sub-remove="${escapeHTML(sub.id)}"
              aria-label="Remove subtask ${escapeHTML(sub.title)}"
              title="Remove subtask"
            >
              <i data-lucide="x"></i>
            </button>
          </li>
        `;
      })
      .join('');

    renderIcons();
  }

  function addModalSubtask() {
    if (!dom.subtaskNewInput) return;
    const title = dom.subtaskNewInput.value.trim();
    if (!title) return;

    state.modalSubtasks.push({
      id: generateSubtaskId(),
      title: title.slice(0, 100),
      completed: false
    });
    dom.subtaskNewInput.value = '';
    renderModalSubtasks();
    dom.subtaskNewInput.focus();
  }

  function openTaskModal(taskToEdit = null, presetStatus = null) {
    state.lastFocusedElement = document.activeElement;
    clearTaskFormErrors();
    closeNotificationPopover();

    if (taskToEdit) {
      dom.taskModalTitle.textContent = 'Edit Task';
      dom.taskSubmitBtn.textContent = 'Save Changes';
      dom.taskIdInput.value = taskToEdit.id;
      dom.taskTitleInput.value = taskToEdit.title;
      dom.taskDescInput.value = taskToEdit.description;

      // Ensure custom categories from storage remain selectable
      if (!Array.from(dom.taskCategoryInput.options).some((opt) => opt.value === taskToEdit.category)) {
        const opt = document.createElement('option');
        opt.value = taskToEdit.category;
        opt.textContent = taskToEdit.category;
        dom.taskCategoryInput.appendChild(opt);
      }

      dom.taskCategoryInput.value = taskToEdit.category;
      dom.taskPriorityInput.value = taskToEdit.priority;
      dom.taskStatusInput.value = taskToEdit.status;
      dom.taskStartDateInput.value = taskToEdit.startDate || '';
      dom.taskDueDateInput.value = taskToEdit.dueDate || getLocalDateString();
      state.modalSubtasks = normalizeSubtasks(taskToEdit.subtasks).map((s) => ({ ...s }));
    } else {
      dom.taskModalTitle.textContent = 'Create New Task';
      dom.taskSubmitBtn.textContent = 'Create Task';
      dom.taskForm.reset();
      dom.taskIdInput.value = '';
      dom.taskCategoryInput.value = 'Frontend';
      dom.taskPriorityInput.value = 'Medium';
      dom.taskStatusInput.value = VALID_STATUSES.includes(presetStatus) ? presetStatus : 'To Do';
      dom.taskStartDateInput.value = getLocalDateString();
      dom.taskDueDateInput.value = addDaysToLocalDate(new Date(), 3);
      state.modalSubtasks = [];
    }

    if (dom.subtaskNewInput) dom.subtaskNewInput.value = '';
    renderModalSubtasks();
    syncDatePresetActiveState();
    updateCharCounter(dom.taskTitleInput, dom.taskTitleCounter);
    updateCharCounter(dom.taskDescInput, dom.taskDescCounter);
    dom.taskModal.hidden = false;
    dom.taskTitleInput.focus();
  }

  function updateCharCounter(inputEl, counterEl) {
    if (!inputEl || !counterEl) return;
    const maxLen = Number(inputEl.getAttribute('maxlength')) || 0;
    const currentLen = inputEl.value.length;
    counterEl.textContent = maxLen > 0 ? `${currentLen}/${maxLen}` : String(currentLen);
    counterEl.classList.toggle('is-near-limit', maxLen > 0 && currentLen >= Math.floor(maxLen * 0.9));
  }

  function syncDatePresetActiveState() {
    if (!dom.datePresetButtons || !dom.taskDueDateInput) return;
    const dueVal = dom.taskDueDateInput.value;
    const now = new Date();
    dom.datePresetButtons.forEach((btn) => {
      const offset = Number(btn.dataset.dueOffset);
      btn.classList.toggle('is-active', Boolean(dueVal) && dueVal === addDaysToLocalDate(now, offset));
    });
  }

  function closeTaskModal() {
    dom.taskModal.hidden = true;
    clearTaskFormErrors();
    restoreLastFocus();
  }

  function validateTaskForm() {
    clearTaskFormErrors();
    let isValid = true;
    let firstInvalid = null;

    const title = dom.taskTitleInput.value.trim();
    const startDateStr = dom.taskStartDateInput.value;
    const dueDateStr = dom.taskDueDateInput.value;

    if (!title) {
      setFieldError(dom.taskTitleInput, dom.errorTaskTitle, 'Task title is required.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskTitleInput;
    } else if (title.length < 2) {
      setFieldError(dom.taskTitleInput, dom.errorTaskTitle, 'Task title must be at least 2 characters.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskTitleInput;
    }

    if (startDateStr && !parseLocalDate(startDateStr)) {
      setFieldError(dom.taskStartDateInput, dom.errorTaskStartDate, 'Please enter a valid start date.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskStartDateInput;
    }

    if (!dueDateStr) {
      setFieldError(dom.taskDueDateInput, dom.errorTaskDueDate, 'Due date is required.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskDueDateInput;
    } else if (!parseLocalDate(dueDateStr)) {
      setFieldError(dom.taskDueDateInput, dom.errorTaskDueDate, 'Please enter a valid due date.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskDueDateInput;
    } else if (startDateStr && parseLocalDate(startDateStr) && dueDateStr < startDateStr) {
      setFieldError(dom.taskDueDateInput, dom.errorTaskDueDate, 'Due date cannot be earlier than the start date.');
      isValid = false;
      firstInvalid = firstInvalid || dom.taskDueDateInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
    }

    return isValid;
  }

  function handleTaskFormSubmit(event) {
    event.preventDefault();
    if (!validateTaskForm()) return;

    const taskId = dom.taskIdInput.value;
    const payload = {
      title: dom.taskTitleInput.value.trim(),
      description: dom.taskDescInput.value.trim(),
      category: dom.taskCategoryInput.value,
      priority: dom.taskPriorityInput.value,
      status: dom.taskStatusInput.value,
      startDate: dom.taskStartDateInput.value,
      dueDate: dom.taskDueDateInput.value,
      subtasks: state.modalSubtasks.map((s) => ({ ...s }))
    };

    closeTaskModal();

    if (taskId) {
      updateTask(taskId, payload);
    } else {
      createTask(payload);
    }
  }

  function openConfirmDialog({ title, message, confirmLabel, variant = 'danger', onConfirm }) {
    state.lastFocusedElement = document.activeElement;
    state.confirmCallback = onConfirm;

    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;
    dom.confirmOkBtn.textContent = confirmLabel || 'Confirm';

    dom.confirmIconWrap.className = `confirm-icon ${variant === 'danger' ? 'confirm-icon-danger' : 'confirm-icon-info'}`;
    dom.confirmOkBtn.className = `btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`;

    dom.confirmModal.hidden = false;
    renderIcons();
    dom.confirmCancelBtn.focus();
  }

  function closeConfirmDialog() {
    dom.confirmModal.hidden = true;
    state.confirmCallback = null;
    restoreLastFocus();
  }

  /* ------------------------------------------------------------------------
     Quick Command Palette (Ctrl+Shift+P)
     ------------------------------------------------------------------------ */
  function copyWorkspaceSummaryMarkdown() {
    const stats = computeStats(state.tasks);
    const activeHigh = state.tasks.filter((t) => t.priority === 'High' && t.status !== 'Completed');
    const lines = [
      `## DevTrack Sprint Summary (${formatHeaderDate(new Date())})`,
      `- **Total Tasks:** ${stats.total}`,
      `- **Pending (To Do):** ${stats.todo}`,
      `- **In Progress:** ${stats.inProgress}`,
      `- **Completed:** ${stats.completed} (${stats.completionPct}%)`,
      `- **Overdue:** ${stats.overdueTasks.length} | **Due Today:** ${stats.dueTodayTasks.length}`
    ];
    if (activeHigh.length > 0) {
      lines.push('', '### Active High Priority');
      activeHigh.forEach((task) => {
        lines.push(`- [${task.status}] ${task.title} (Due: ${formatDisplayDate(task.dueDate)})`);
      });
    }
    const markdown = lines.join('\n');

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(markdown)
        .then(() => showToast('Sprint summary copied as Markdown.', 'success'))
        .catch(() => showToast('Clipboard permission unavailable in this browser.', 'warning'));
      return;
    }
    showToast('Clipboard API unavailable in this browser.', 'warning');
  }

  function getPaletteCommands() {
    const isLight = state.settings.theme === 'light';
    const isBoard = state.settings.taskLayout === 'board';

    return [
      {
        id: 'new-task',
        label: 'Create New Task',
        icon: 'plus',
        hint: 'Modal',
        run: () => openTaskModal()
      },
      {
        id: 'nav-dashboard',
        label: 'Go to Dashboard',
        icon: 'layout-dashboard',
        hint: 'View',
        run: () => switchView('dashboard')
      },
      {
        id: 'nav-all-tasks',
        label: 'Go to All Tasks',
        icon: 'layers',
        hint: 'View',
        run: () => switchView('all-tasks')
      },
      {
        id: 'nav-my-tasks',
        label: 'Go to My Tasks',
        icon: 'list-checks',
        hint: 'View',
        run: () => switchView('my-tasks')
      },
      {
        id: 'nav-completed',
        label: 'Go to Completed Tasks',
        icon: 'circle-check',
        hint: 'View',
        run: () => switchView('completed')
      },
      {
        id: 'nav-settings',
        label: 'Open Workspace Settings',
        icon: 'settings',
        hint: 'View',
        run: () => switchView('settings')
      },
      {
        id: 'nav-overview',
        label: 'Go to Overview Page',
        icon: 'home',
        hint: 'View',
        run: () => showLandingPage()
      },
      {
        id: 'review-deadlines',
        label: 'Review Urgent Deadlines',
        icon: 'triangle-alert',
        hint: 'Filter',
        run: reviewUrgentDeadlines
      },
      {
        id: 'toggle-layout',
        label: isBoard ? 'Switch Tasks to Grid View' : 'Switch Tasks to Kanban Board',
        icon: isBoard ? 'layout-grid' : 'columns-3',
        hint: 'Layout',
        run: () => {
          state.settings.taskLayout = isBoard ? 'grid' : 'board';
          saveSettings();
          if (!['all-tasks', 'my-tasks'].includes(state.activeView)) {
            switchView('all-tasks');
          } else {
            renderApp();
          }
          showToast(`Switched to ${state.settings.taskLayout === 'board' ? 'Kanban Board' : 'Grid'} view.`, 'info');
        }
      },
      {
        id: 'toggle-theme',
        label: isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode',
        icon: isLight ? 'moon' : 'sun',
        hint: 'Theme',
        run: () => {
          if (dom.themeToggleBtn) dom.themeToggleBtn.click();
        }
      },
      {
        id: 'toggle-focus',
        label: state.focusTimer.isRunning ? 'Pause Focus Timer' : 'Start Focus Timer (25m)',
        icon: 'timer',
        hint: 'Timer',
        run: () => toggleFocusTimer()
      },
      {
        id: 'copy-summary',
        label: 'Copy Sprint Summary (Markdown)',
        icon: 'copy',
        hint: 'Clipboard',
        run: () => copyWorkspaceSummaryMarkdown()
      },
      {
        id: 'export-json',
        label: 'Export Tasks Backup (JSON)',
        icon: 'download',
        hint: 'Data',
        run: () => exportTasksJSON()
      },
      {
        id: 'export-csv',
        label: 'Export Tasks Spreadsheet (CSV)',
        icon: 'file-text',
        hint: 'Data',
        run: () => exportTasksCSV()
      },
      {
        id: 'reset-filters',
        label: 'Reset Search & Active Filters',
        icon: 'rotate-ccw',
        hint: 'Filter',
        run: () => resetFilters()
      },
      ...(state.tasks.some((t) => t.status === 'Completed')
        ? [
            {
              id: 'clear-completed',
              label: 'Clear Completed Tasks',
              icon: 'trash-2',
              hint: 'Cleanup',
              run: () => promptClearCompleted()
            }
          ]
        : []),
      {
        id: 'print-report',
        label: 'Print Workspace Report',
        icon: 'printer',
        hint: 'Print',
        run: () => window.print()
      }
    ];
  }

  function getFilteredPaletteCommands() {
    const q = (dom.commandInput ? dom.commandInput.value : '').trim().toLowerCase();
    const commands = getPaletteCommands();
    if (!q) return commands;
    return commands.filter((cmd) => cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q));
  }

  function renderCommandPaletteList() {
    if (!dom.commandList) return;
    const items = getFilteredPaletteCommands();
    if (items.length === 0) {
      dom.commandList.innerHTML = '<div class="command-empty">No matching commands found.</div>';
      if (dom.commandInput) dom.commandInput.removeAttribute('aria-activedescendant');
      return;
    }

    if (state.commandSelectedIndex >= items.length) {
      state.commandSelectedIndex = 0;
    }

    const activeItem = items[state.commandSelectedIndex];
    if (dom.commandInput && activeItem) {
      dom.commandInput.setAttribute('aria-activedescendant', `command-opt-${activeItem.id}`);
    }

    dom.commandList.innerHTML = items
      .map((cmd, idx) => {
        const selectedClass = idx === state.commandSelectedIndex ? 'is-selected' : '';
        return `
          <button
            type="button"
            id="command-opt-${escapeHTML(cmd.id)}"
            class="command-item ${selectedClass}"
            data-command-id="${escapeHTML(cmd.id)}"
            role="option"
            aria-selected="${String(idx === state.commandSelectedIndex)}"
          >
            <span class="command-item-left">
              <i data-lucide="${escapeHTML(cmd.icon)}"></i>
              <span>${escapeHTML(cmd.label)}</span>
            </span>
            <span class="command-item-kbd">${escapeHTML(cmd.hint)}</span>
          </button>
        `;
      })
      .join('');

    renderIcons();
  }

  function openCommandPalette() {
    if (!dom.commandModal) return;
    state.lastFocusedElement = document.activeElement;
    state.commandSelectedIndex = 0;
    dom.commandInput.value = '';
    closeNotificationPopover();
    renderCommandPaletteList();
    dom.commandModal.hidden = false;
    dom.commandInput.focus();
  }

  function closeCommandPalette() {
    if (!dom.commandModal) return;
    dom.commandModal.hidden = true;
    restoreLastFocus();
  }

  function executeCommandById(commandId) {
    const cmd = getPaletteCommands().find((item) => item.id === commandId);
    closeCommandPalette();
    if (cmd && typeof cmd.run === 'function') {
      cmd.run();
    }
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'success') {
    const iconName = type === 'success' ? 'circle-check' : type === 'warning' ? 'triangle-alert' : 'info';

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon" aria-hidden="true"></i>
      <span class="toast-message">${escapeHTML(message)}</span>
      <button type="button" class="toast-close" aria-label="Dismiss notification">
        <i data-lucide="x"></i>
      </button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    const removeToast = () => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    };

    while (dom.toastContainer.children.length >= 3) {
      dom.toastContainer.removeChild(dom.toastContainer.firstElementChild);
    }

    closeBtn.addEventListener('click', removeToast);
    dom.toastContainer.appendChild(toast);
    renderIcons();

    window.setTimeout(removeToast, 3400);
  }

  /* ------------------------------------------------------------------------
     Filter & Search Handlers
     ------------------------------------------------------------------------ */
  function updateSearchQuery(value) {
    state.filters.search = value;
    renderApp();
  }

  function resetFilters() {
    state.filters.search = '';
    state.filters.status = 'all';
    state.filters.priority = 'all';
    state.filters.category = 'all';
    state.filters.sort = state.settings.defaultSort || 'newest';
    renderApp();
    showToast('Filters reset.', 'info');
  }

  /* ------------------------------------------------------------------------
     Event Delegation & Listeners
     ------------------------------------------------------------------------ */
  function handleTaskGridAction(event) {
    const actionTarget = event.target.closest('[data-action]');
    if (!actionTarget) return;

    const action = actionTarget.dataset.action;
    if (action === 'filter-category' || action === 'filter-priority') {
      const filterKey = action === 'filter-category' ? 'category' : 'priority';
      const value = actionTarget.dataset.filterValue;
      if (!value) return;
      const toggled = state.filters[filterKey] === value ? 'all' : value;
      state.filters[filterKey] = toggled;
      if (!['all-tasks', 'my-tasks'].includes(state.activeView)) {
        switchView('all-tasks');
      } else {
        renderApp();
      }
      showToast(
        toggled === 'all' ? `Cleared ${filterKey} filter.` : `Filtered by ${filterKey}: ${toggled}.`,
        'info'
      );
      return;
    }

    const taskId = actionTarget.dataset.taskId;
    if (!taskId) return;

    if (action === 'edit-task') {
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) openTaskModal(task);
    } else if (action === 'delete-task') {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;
      openConfirmDialog({
        title: 'Delete Task?',
        message: `Are you sure you want to permanently delete "${task.title}"?`,
        confirmLabel: 'Delete Task',
        variant: 'danger',
        onConfirm: () => deleteTaskById(task.id)
      });
    } else if (action === 'focus-task') {
      attachTaskToFocusTimer(taskId);
    } else if (action === 'duplicate-task') {
      duplicateTaskById(taskId);
    }
  }

  function handleTaskGridChange(event) {
    const selectEl = event.target.closest('select[data-action="quick-status"]');
    if (selectEl) {
      quickUpdateStatus(selectEl.dataset.taskId, selectEl.value);
      return;
    }

    const subtaskCheck = event.target.closest('input[data-action="toggle-subtask"]');
    if (subtaskCheck) {
      toggleTaskSubtask(subtaskCheck.dataset.taskId, subtaskCheck.dataset.subtaskId);
    }
  }

  function handleEmptyStateClick(event) {
    const btn = event.target.closest('[data-empty-action]');
    if (!btn) return;
    const action = btn.dataset.emptyAction;

    if (action === 'create-task') {
      openTaskModal();
    } else if (action === 'reset-filters') {
      resetFilters();
    } else if (action === 'restore-sample') {
      restoreSampleTasks();
    }
  }

  function promptClearCompleted() {
    const completedCount = state.tasks.filter((t) => t.status === 'Completed').length;
    if (completedCount === 0) return;
    openConfirmDialog({
      title: 'Clear Completed Tasks?',
      message: `Remove all ${completedCount} completed task${completedCount === 1 ? '' : 's'} from your workspace?`,
      confirmLabel: 'Clear Completed',
      variant: 'danger',
      onConfirm: clearCompletedTasks
    });
  }

  function reviewUrgentDeadlines() {
    state.filters.sort = 'deadline';
    state.filters.status = 'all';
    switchView('my-tasks');
  }

  function toggleThemeMode() {
    const isCurrentlyLight = state.settings.theme === 'light';
    const nextTheme = isCurrentlyLight ? (state.settings.lastDarkTheme || 'navy') : 'light';
    state.settings.theme = nextTheme;
    if (nextTheme !== 'light') {
      state.settings.lastDarkTheme = nextTheme;
    }
    saveSettings();
    applyTheme(nextTheme);
    renderIcons();
    showToast(
      nextTheme === 'light' ? 'Switched to Light Mode.' : 'Switched to Dark Mode.',
      'success'
    );
  }

  function bindEvents() {
    // Landing Page Navigation & Transitions
    if (dom.landingBrandLink) {
      dom.landingBrandLink.addEventListener('click', (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (dom.landingThemeBtn) {
      dom.landingThemeBtn.addEventListener('click', toggleThemeMode);
    }

    [
      dom.landingNavEnterBtn,
      dom.heroOpenWorkspaceBtn,
      dom.landingLaunchBtn,
      dom.footerEnterBtn
    ].forEach((btn) => {
      if (btn) btn.addEventListener('click', () => enterWorkspace('dashboard'));
    });

    if (dom.heroOpenBoardBtn) {
      dom.heroOpenBoardBtn.addEventListener('click', () => enterWorkspace('all-tasks', 'board'));
    }

    if (dom.sidebarHomeBtn) {
      dom.sidebarHomeBtn.addEventListener('click', showLandingPage);
    }

    window.addEventListener('hashchange', () => {
      syncRouteFromHash();
      renderApp();
    });

    // Sidebar Navigation
    dom.navItems.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    dom.brandHomeLink.addEventListener('click', (event) => {
      event.preventDefault();
      switchView('dashboard');
    });

    // Mobile Sidebar Drawer
    dom.mobileMenuBtn.addEventListener('click', openMobileSidebar);
    dom.sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Add Task Triggers
    dom.sidebarAddBtn.addEventListener('click', () => {
      closeMobileSidebar();
      openTaskModal();
    });
    dom.headerAddTaskBtn.addEventListener('click', () => openTaskModal());
    dom.tasksAddBtn.addEventListener('click', () => openTaskModal());

    // Focus Pomodoro Timer Controls
    dom.focusToggleBtn.addEventListener('click', toggleFocusTimer);
    dom.focusResetBtn.addEventListener('click', resetFocusTimer);
    dom.focusDetachBtn.addEventListener('click', detachFocusTask);
    dom.focusModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setFocusMode(btn.dataset.focusMode));
    });
    if (dom.headerFocusPill) {
      dom.headerFocusPill.addEventListener('click', toggleFocusTimer);
    }

    // Header Dark / Light Mode Quick Toggle
    if (dom.themeToggleBtn) {
      dom.themeToggleBtn.addEventListener('click', toggleThemeMode);
    }

    // Header Search (synced live with Task Workspace search)
    dom.headerSearchInput.addEventListener('input', (event) => {
      updateSearchQuery(event.target.value);
    });

    dom.headerSearchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (state.activeView === 'dashboard' || state.activeView === 'settings')) {
        event.preventDefault();
        switchView('all-tasks');
      }
    });

    dom.headerSearchClear.addEventListener('click', () => {
      updateSearchQuery('');
      dom.headerSearchInput.focus();
    });

    // Notifications Popover
    dom.notificationBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleNotificationPopover();
    });

    dom.notificationCloseBtn.addEventListener('click', closeNotificationPopover);

    dom.notificationList.addEventListener('click', (event) => {
      const item = event.target.closest('.notification-item[data-notif-task-id]');
      if (!item) return;
      const task = state.tasks.find((t) => t.id === item.dataset.notifTaskId);
      closeNotificationPopover();
      if (task) openTaskModal(task);
    });

    document.addEventListener('click', (event) => {
      if (
        !dom.notificationPopover.hidden &&
        !dom.notificationPopover.contains(event.target) &&
        !dom.notificationBtn.contains(event.target)
      ) {
        closeNotificationPopover();
      }
    });

    // Profile Pill -> Settings
    dom.headerProfileBtn.addEventListener('click', () => switchView('settings'));

    // Dashboard Actions
    dom.reviewUrgentBtn.addEventListener('click', reviewUrgentDeadlines);

    dom.dashTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dashboardTab = btn.dataset.dashTab;
        if (state.filters.search) {
          state.filters.search = '';
        }
        dom.dashTabButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderApp();
      });
    });

    dom.dashboardViewAllBtn.addEventListener('click', () => switchView('all-tasks'));

    // Task Cards Event Delegation (Dashboard & Tasks Workspace)
    dom.dashboardTaskGrid.addEventListener('click', handleTaskGridAction);
    dom.dashboardTaskGrid.addEventListener('change', handleTaskGridChange);
    dom.tasksGrid.addEventListener('click', handleTaskGridAction);
    dom.tasksGrid.addEventListener('change', handleTaskGridChange);

    // Kanban Layout Toggle & Drag-and-Drop Board Events
    dom.tasksLayoutButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.layoutMode;
        if (!VALID_LAYOUTS.includes(mode) || state.settings.taskLayout === mode) return;
        state.settings.taskLayout = mode;
        saveSettings();
        renderApp();
      });
    });

    dom.tasksKanban.addEventListener('click', (event) => {
      const addColBtn = event.target.closest('[data-kanban-add-status]');
      if (addColBtn) {
        openTaskModal(null, addColBtn.dataset.kanbanAddStatus);
        return;
      }
      handleTaskGridAction(event);
    });
    dom.tasksKanban.addEventListener('change', handleTaskGridChange);

    dom.tasksKanban.addEventListener('dragstart', (event) => {
      const card = event.target.closest('.task-card[data-task-id]');
      if (!card) return;
      if (event.dataTransfer) {
        event.dataTransfer.setData('text/plain', card.dataset.taskId);
        event.dataTransfer.effectAllowed = 'move';
      }
      card.classList.add('is-dragging');
    });

    dom.tasksKanban.addEventListener('dragend', () => {
      dom.tasksKanban.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
      dom.tasksKanban.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
    });

    dom.tasksKanban.addEventListener('dragover', (event) => {
      const colBody = event.target.closest('.kanban-column-body[data-kanban-status]');
      if (!colBody) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
      colBody.classList.add('is-drag-over');
    });

    dom.tasksKanban.addEventListener('dragleave', (event) => {
      const colBody = event.target.closest('.kanban-column-body[data-kanban-status]');
      if (!colBody) return;
      if (!colBody.contains(event.relatedTarget)) {
        colBody.classList.remove('is-drag-over');
      }
    });

    dom.tasksKanban.addEventListener('drop', (event) => {
      const colBody = event.target.closest('.kanban-column-body[data-kanban-status]');
      if (!colBody) return;
      event.preventDefault();
      colBody.classList.remove('is-drag-over');
      const taskId = event.dataTransfer ? event.dataTransfer.getData('text/plain') : '';
      const targetStatus = colBody.dataset.kanbanStatus;
      if (taskId && targetStatus) {
        quickUpdateStatus(taskId, targetStatus);
      }
    });

    dom.dashboardEmptyState.addEventListener('click', handleEmptyStateClick);
    dom.tasksEmptyState.addEventListener('click', handleEmptyStateClick);

    // Filter Toolbar Controls
    dom.filterSearchInput.addEventListener('input', (event) => {
      updateSearchQuery(event.target.value);
    });
    dom.filterStatus.addEventListener('change', (event) => {
      state.filters.status = event.target.value;
      renderApp();
    });
    dom.filterPriority.addEventListener('change', (event) => {
      state.filters.priority = event.target.value;
      renderApp();
    });
    dom.filterCategory.addEventListener('change', (event) => {
      state.filters.category = event.target.value;
      renderApp();
    });
    dom.filterSort.addEventListener('change', (event) => {
      state.filters.sort = event.target.value;
      renderApp();
    });
    dom.resetFiltersBtn.addEventListener('click', resetFilters);

    dom.clearCompletedBtn.addEventListener('click', promptClearCompleted);

    // Settings Form & Controls
    dom.settingsProfileForm.addEventListener('submit', (event) => {
      event.preventDefault();
      dom.settingsName.classList.remove('is-invalid');
      dom.errorSettingsName.hidden = true;

      const name = dom.settingsName.value.trim();
      const role = dom.settingsRole.value.trim();

      if (!name) {
        setFieldError(dom.settingsName, dom.errorSettingsName, 'Display name cannot be empty.');
        dom.settingsName.focus();
        return;
      }

      state.settings.profileName = name;
      state.settings.profileRole = role;
      saveSettings();
      renderApp();
      showToast('Profile settings saved.', 'success');
    });

    dom.themeOptionCards.forEach((card) => {
      card.addEventListener('click', () => {
        const chosenTheme = card.dataset.themeChoice;
        if (!VALID_THEMES.includes(chosenTheme)) return;
        state.settings.theme = chosenTheme;
        if (chosenTheme !== 'light') {
          state.settings.lastDarkTheme = chosenTheme;
        }
        saveSettings();
        applyTheme(chosenTheme);
        renderIcons();
        showToast(`Theme switched to ${card.querySelector('strong').textContent}.`, 'success');
      });
    });

    dom.settingDeadlineAlerts.addEventListener('change', (event) => {
      state.settings.deadlineAlerts = Boolean(event.target.checked);
      saveSettings();
      renderApp();
      showToast(
        state.settings.deadlineAlerts ? 'Deadline warning banner enabled.' : 'Deadline warning banner hidden.',
        'info'
      );
    });

    dom.settingDefaultSort.addEventListener('change', (event) => {
      const sortVal = event.target.value;
      if (!VALID_SORTS.includes(sortVal)) return;
      state.settings.defaultSort = sortVal;
      state.filters.sort = sortVal;
      saveSettings();
      renderApp();
      showToast('Default sort preference updated.', 'success');
    });

    dom.exportTasksBtn.addEventListener('click', exportTasksJSON);
    if (dom.exportCsvBtn) {
      dom.exportCsvBtn.addEventListener('click', exportTasksCSV);
    }
    dom.importTasksBtn.addEventListener('click', () => dom.importFileInput.click());
    dom.importFileInput.addEventListener('change', handleImportFileSelected);

    // Import Modal Events
    dom.importCancelBtn.addEventListener('click', closeImportModal);
    dom.importMergeBtn.addEventListener('click', () => {
      const tasks = state.pendingImportedTasks;
      closeImportModal();
      applyImportedTasks('merge', tasks);
    });
    dom.importReplaceBtn.addEventListener('click', () => {
      const tasks = state.pendingImportedTasks;
      closeImportModal();
      applyImportedTasks('replace', tasks);
    });
    dom.importModal.addEventListener('click', (event) => {
      if (event.target === dom.importModal) closeImportModal();
    });

    dom.restoreSampleBtn.addEventListener('click', () => {
      if (state.tasks.length === 0) {
        restoreSampleTasks();
        return;
      }
      openConfirmDialog({
        title: 'Restore Sample Tasks?',
        message: 'This will replace your current tasks with the 6 initial DevTrack sample tasks.',
        confirmLabel: 'Restore Samples',
        variant: 'info',
        onConfirm: restoreSampleTasks
      });
    });

    dom.deleteAllBtn.addEventListener('click', () => {
      if (state.tasks.length === 0) {
        showToast('There are no tasks to delete.', 'info');
        return;
      }
      openConfirmDialog({
        title: 'Delete All Tasks?',
        message: `Permanently delete all ${state.tasks.length} tasks from LocalStorage? This cannot be undone.`,
        confirmLabel: 'Delete All',
        variant: 'danger',
        onConfirm: deleteAllTasks
      });
    });

    // Subtask Editor Events inside Task Modal
    dom.subtaskAddBtn.addEventListener('click', addModalSubtask);
    dom.subtaskNewInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addModalSubtask();
      }
    });
    dom.subtaskEditorList.addEventListener('change', (event) => {
      const toggleEl = event.target.closest('[data-modal-sub-toggle]');
      if (!toggleEl) return;
      const subId = toggleEl.dataset.modalSubToggle;
      state.modalSubtasks = state.modalSubtasks.map((s) =>
        s.id === subId ? { ...s, completed: toggleEl.checked } : s
      );
      renderModalSubtasks();
    });
    dom.subtaskEditorList.addEventListener('click', (event) => {
      const removeBtn = event.target.closest('[data-modal-sub-remove]');
      if (!removeBtn) return;
      const subId = removeBtn.dataset.modalSubRemove;
      state.modalSubtasks = state.modalSubtasks.filter((s) => s.id !== subId);
      renderModalSubtasks();
    });

    // Task Modal Events
    dom.taskForm.addEventListener('submit', handleTaskFormSubmit);
    dom.taskForm.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        if (typeof dom.taskForm.requestSubmit === 'function') {
          dom.taskForm.requestSubmit();
        } else {
          dom.taskForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      }
    });
    if (dom.taskDescInput) {
      dom.taskDescInput.addEventListener('input', () => {
        updateCharCounter(dom.taskDescInput, dom.taskDescCounter);
      });
    }
    [
      [dom.taskTitleInput, dom.errorTaskTitle],
      [dom.taskStartDateInput, dom.errorTaskStartDate],
      [dom.taskDueDateInput, dom.errorTaskDueDate],
      [dom.settingsName, dom.errorSettingsName]
    ].forEach(([inputEl, errorEl]) => {
      if (!inputEl) return;
      const onFieldEdit = () => {
        clearFieldError(inputEl, errorEl);
        if (inputEl === dom.taskTitleInput) {
          updateCharCounter(dom.taskTitleInput, dom.taskTitleCounter);
        }
        if (inputEl === dom.taskDueDateInput) {
          syncDatePresetActiveState();
        }
        if (
          inputEl === dom.taskStartDateInput &&
          dom.taskDueDateInput.value &&
          dom.taskDueDateInput.value >= dom.taskStartDateInput.value
        ) {
          clearFieldError(dom.taskDueDateInput, dom.errorTaskDueDate);
        }
      };
      inputEl.addEventListener('input', onFieldEdit);
      inputEl.addEventListener('change', onFieldEdit);
    });
    if (dom.datePresetButtons) {
      dom.datePresetButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const offset = Number(btn.dataset.dueOffset);
          if (!Number.isFinite(offset)) return;
          const targetDate = addDaysToLocalDate(new Date(), offset);
          dom.taskDueDateInput.value = targetDate;
          if (dom.taskStartDateInput.value && dom.taskStartDateInput.value > targetDate) {
            dom.taskStartDateInput.value = targetDate;
            clearFieldError(dom.taskStartDateInput, dom.errorTaskStartDate);
          }
          clearFieldError(dom.taskDueDateInput, dom.errorTaskDueDate);
          syncDatePresetActiveState();
        });
      });
    }
    dom.taskModalClose.addEventListener('click', closeTaskModal);
    dom.taskModalCancel.addEventListener('click', closeTaskModal);
    dom.taskModal.addEventListener('click', (event) => {
      if (event.target === dom.taskModal) closeTaskModal();
    });

    // Confirmation Modal Events
    dom.confirmCancelBtn.addEventListener('click', closeConfirmDialog);
    dom.confirmOkBtn.addEventListener('click', () => {
      const cb = state.confirmCallback;
      closeConfirmDialog();
      if (typeof cb === 'function') cb();
    });
    dom.confirmModal.addEventListener('click', (event) => {
      if (event.target === dom.confirmModal) closeConfirmDialog();
    });

    // Command Palette Events
    if (dom.commandPaletteBtn) {
      dom.commandPaletteBtn.addEventListener('click', openCommandPalette);
    }
    if (dom.commandModal) {
      dom.commandModal.addEventListener('click', (event) => {
        if (event.target === dom.commandModal) closeCommandPalette();
      });
      dom.commandInput.addEventListener('input', () => {
        state.commandSelectedIndex = 0;
        renderCommandPaletteList();
      });
      dom.commandInput.addEventListener('keydown', (event) => {
        const items = getFilteredPaletteCommands();
        if (items.length === 0) return;

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          state.commandSelectedIndex = (state.commandSelectedIndex + 1) % items.length;
          renderCommandPaletteList();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          state.commandSelectedIndex = (state.commandSelectedIndex - 1 + items.length) % items.length;
          renderCommandPaletteList();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          const chosen = items[state.commandSelectedIndex];
          if (chosen) executeCommandById(chosen.id);
        }
      });
      dom.commandList.addEventListener('click', (event) => {
        const btn = event.target.closest('.command-item[data-command-id]');
        if (!btn) return;
        executeCommandById(btn.dataset.commandId);
      });
    }

    function isEditableTarget(target) {
      if (!target) return false;
      const tag = target.tagName ? target.tagName.toLowerCase() : '';
      return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target.isContentEditable);
    }

    function hasOpenOverlayModal() {
      return (
        !dom.taskModal.hidden ||
        !dom.confirmModal.hidden ||
        !dom.importModal.hidden ||
        Boolean(dom.commandModal && !dom.commandModal.hidden)
      );
    }

    function focusHeaderSearch() {
      if (state.activeScreen === 'landing') enterWorkspace('all-tasks');
      dom.headerSearchInput.focus();
      dom.headerSearchInput.select();
    }

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (dom.commandModal && !dom.commandModal.hidden) {
          closeCommandPalette();
        } else if (!dom.importModal.hidden) {
          closeImportModal();
        } else if (!dom.confirmModal.hidden) {
          closeConfirmDialog();
        } else if (!dom.taskModal.hidden) {
          closeTaskModal();
        } else if (!dom.notificationPopover.hidden) {
          closeNotificationPopover();
        } else if (dom.sidebar.classList.contains('open')) {
          closeMobileSidebar();
        } else if (document.activeElement === dom.headerSearchInput || document.activeElement === dom.filterSearchInput) {
          if (state.filters.search) {
            updateSearchQuery('');
          } else {
            document.activeElement.blur();
          }
        }
      } else if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'p') {
        event.preventDefault();
        if (state.activeScreen === 'landing') enterWorkspace('dashboard');
        openCommandPalette();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        focusHeaderSearch();
      } else if (
        event.key === '/' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !hasOpenOverlayModal() &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        focusHeaderSearch();
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        if (state.activeScreen === 'landing') enterWorkspace('all-tasks');
        if (!hasOpenOverlayModal()) {
          openTaskModal();
        }
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        toggleThemeMode();
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        if (state.activeScreen === 'landing') enterWorkspace('dashboard');
        toggleFocusTimer();
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'g') {
        event.preventDefault();
        state.settings.taskLayout = state.settings.taskLayout === 'board' ? 'grid' : 'board';
        saveSettings();
        if (state.activeScreen === 'landing' || !['all-tasks', 'my-tasks'].includes(state.activeView)) {
          switchView('all-tasks');
        } else {
          renderApp();
        }
        showToast(`Switched to ${state.settings.taskLayout === 'board' ? 'Kanban Board' : 'Grid'} view.`, 'info');
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && ['1', '2', '3', '4', '5'].includes(event.key)) {
        event.preventDefault();
        const targetView = VALID_VIEWS[Number(event.key) - 1];
        if (targetView) switchView(targetView);
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'r') {
        event.preventDefault();
        resetFilters();
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'h') {
        event.preventDefault();
        if (state.activeScreen === 'landing') {
          enterWorkspace(state.activeView);
        } else {
          showLandingPage();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    cacheDOM();
    loadSettings();
    loadTasks();
    loadFocusState();
    state.filters.sort = state.settings.defaultSort || 'newest';
    syncRouteFromHash();
    bindEvents();
    renderApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
