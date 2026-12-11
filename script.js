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
    SETTINGS: 'devtrack_settings_v1'
  };

  const VALID_STATUSES = ['To Do', 'In Progress', 'Completed'];
  const VALID_PRIORITIES = ['High', 'Medium', 'Low'];
  const VALID_THEMES = ['navy', 'obsidian', 'light', 'dark'];
  const VALID_SORTS = ['newest', 'deadline', 'priority'];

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
    defaultSort: 'newest'
  };

  const DONUT_RADIUS = 46;
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const state = {
    tasks: [],
    settings: { ...DEFAULT_SETTINGS },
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
    lastFocusedElement: null
  };

  /* ------------------------------------------------------------------------
     DOM Element References
     ------------------------------------------------------------------------ */
  const dom = {};

  function cacheDOM() {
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

    // Header
    dom.welcomeHeading = document.getElementById('welcome-heading');
    dom.currentDateDisplay = document.getElementById('current-date-display');
    dom.headerSearchWrap = document.querySelector('.header-search');
    dom.headerSearchInput = document.getElementById('header-search-input');
    dom.headerSearchClear = document.getElementById('header-search-clear');
    dom.headerAddTaskBtn = document.getElementById('header-add-task-btn');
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
    dom.tasksAddBtn = document.getElementById('tasks-add-btn');
    dom.filterSearchInput = document.getElementById('filter-search-input');
    dom.filterStatusWrapper = document.getElementById('filter-status-wrapper');
    dom.filterStatus = document.getElementById('filter-status');
    dom.filterPriority = document.getElementById('filter-priority');
    dom.filterCategory = document.getElementById('filter-category');
    dom.filterSort = document.getElementById('filter-sort');
    dom.resetFiltersBtn = document.getElementById('reset-filters-btn');
    dom.tasksGrid = document.getElementById('tasks-grid');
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
    dom.taskCategoryInput = document.getElementById('task-category');
    dom.taskPriorityInput = document.getElementById('task-priority');
    dom.taskStatusInput = document.getElementById('task-status');
    dom.taskStartDateInput = document.getElementById('task-start-date');
    dom.taskDueDateInput = document.getElementById('task-due-date');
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
        defaultSort: VALID_SORTS.includes(parsed.defaultSort) ? parsed.defaultSort : DEFAULT_SETTINGS.defaultSort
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

    if (dom.themeToggleBtn) {
      const nextLabel = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
      dom.themeToggleBtn.setAttribute('aria-label', nextLabel);
      dom.themeToggleBtn.setAttribute('title', nextLabel);
      dom.themeToggleBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    }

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
  function buildTaskCardHTML(task) {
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
    }

    const descText = task.description
      ? escapeHTML(task.description)
      : '<span style="opacity:0.65;font-style:italic;">No description provided.</span>';

    const startMeta = task.startDate
      ? `<span class="date-chip" title="Start date"><i data-lucide="play"></i>Start: ${escapeHTML(formatDisplayDate(task.startDate))}</span>`
      : '<span class="date-chip">Start: —</span>';

    return `
      <article class="task-card ${cardStateClass}" data-task-id="${escapeHTML(task.id)}">
        <div class="task-card-badges">
          <div class="task-badges-left">
            <span class="category-tag">${escapeHTML(task.category)}</span>
            <span class="priority-badge ${priorityClass}">${escapeHTML(task.priority)}</span>
          </div>
          ${deadlinePillHTML}
        </div>

        <div class="task-card-body">
          <h3 class="task-title">${escapeHTML(task.title)}</h3>
          <p class="task-desc">${descText}</p>
        </div>

        <div class="task-meta-dates">
          ${startMeta}
          <span class="date-chip ${dueDateClass}" title="Due date">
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
                 <i data-lucide="sparkles"></i>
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
    dom.vizCompletionPill.textContent = `${stats.completionPct}% Done`;
    dom.vizCompletionPct.textContent = `${stats.completionPct}%`;
    dom.vizCompletionCaption.textContent = `${stats.completed} of ${stats.total} task${stats.total === 1 ? '' : 's'} completed`;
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
      dom.priorityInsightText.textContent = 'All high-priority tasks are completed!';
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
      dom.dashboardTasksSubheading.textContent = 'Prioritized by deadlines and urgency';
      const activeOnly = state.tasks.filter((t) => t.status !== 'Completed');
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

  function renderTasksWorkspace(stats) {
    const viewName = state.activeView;
    if (!['all-tasks', 'my-tasks', 'completed'].includes(viewName)) return;

    const viewMeta = {
      'all-tasks': {
        title: 'All Tasks',
        subtitle: 'Search, filter, prioritize, and update all tracked development tasks.'
      },
      'my-tasks': {
        title: 'My Tasks',
        subtitle: 'Focused active development queue (To Do and In Progress tasks).'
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

    if (visibleTasks.length > 0) {
      dom.tasksEmptyState.hidden = true;
      dom.tasksGrid.innerHTML = visibleTasks.map(buildTaskCardHTML).join('');
      return;
    }

    dom.tasksGrid.innerHTML = '';

    const hasFiltersApplied =
      state.filters.search.trim() !== '' ||
      (viewName !== 'completed' && state.filters.status !== 'all') ||
      state.filters.priority !== 'all' ||
      state.filters.category !== 'all';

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
    dom.sidebarProgressNote.textContent = `${stats.completed} of ${stats.total} tasks completed`;

    dom.settingsStorageSummary.textContent = `${stats.total} task${stats.total === 1 ? '' : 's'} currently stored in Browser LocalStorage.`;
  }

  function renderApp() {
    const stats = computeStats(state.tasks);

    applyTheme(state.settings.theme);
    renderHeaderAndProfile();
    renderSidebarAndStorageSummary(stats);
    renderNotifications(stats);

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
  function switchView(viewName) {
    if (!['dashboard', 'all-tasks', 'my-tasks', 'completed', 'settings'].includes(viewName)) {
      return;
    }
    state.activeView = viewName;
    closeMobileSidebar();
    closeNotificationPopover();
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
      updatedAt: Date.now()
    };

    saveTasks();
    renderApp();
    showToast(`Task "${payload.title}" updated.`, 'success');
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

  function exportTasksJSON() {
    const payload = JSON.stringify(state.tasks, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `devtrack-tasks-${getLocalDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Tasks exported as JSON.', 'success');
  }

  /* ------------------------------------------------------------------------
     Modals & Validation
     ------------------------------------------------------------------------ */
  function clearTaskFormErrors() {
    [dom.taskTitleInput, dom.taskStartDateInput, dom.taskDueDateInput].forEach((input) => {
      input.classList.remove('is-invalid');
    });
    [dom.errorTaskTitle, dom.errorTaskStartDate, dom.errorTaskDueDate].forEach((errEl) => {
      errEl.textContent = '';
      errEl.hidden = true;
    });
  }

  function setFieldError(inputEl, errorEl, message) {
    inputEl.classList.add('is-invalid');
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function openTaskModal(taskToEdit = null) {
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
    } else {
      dom.taskModalTitle.textContent = 'Create New Task';
      dom.taskSubmitBtn.textContent = 'Create Task';
      dom.taskForm.reset();
      dom.taskIdInput.value = '';
      dom.taskCategoryInput.value = 'Frontend';
      dom.taskPriorityInput.value = 'Medium';
      dom.taskStatusInput.value = 'To Do';
      dom.taskStartDateInput.value = getLocalDateString();
      dom.taskDueDateInput.value = addDaysToLocalDate(new Date(), 3);
    }

    dom.taskModal.hidden = false;
    dom.taskTitleInput.focus();
  }

  function closeTaskModal() {
    dom.taskModal.hidden = true;
    clearTaskFormErrors();
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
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
      dueDate: dom.taskDueDateInput.value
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
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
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
    }
  }

  function handleTaskGridChange(event) {
    const selectEl = event.target.closest('select[data-action="quick-status"]');
    if (!selectEl) return;
    const taskId = selectEl.dataset.taskId;
    quickUpdateStatus(taskId, selectEl.value);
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

  function bindEvents() {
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

    // Header Dark / Light Mode Quick Toggle
    if (dom.themeToggleBtn) {
      dom.themeToggleBtn.addEventListener('click', () => {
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
      });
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
    dom.reviewUrgentBtn.addEventListener('click', () => {
      state.filters.sort = 'deadline';
      state.filters.status = 'all';
      switchView('my-tasks');
    });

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

    dom.clearCompletedBtn.addEventListener('click', () => {
      const completedCount = state.tasks.filter((t) => t.status === 'Completed').length;
      if (completedCount === 0) return;
      openConfirmDialog({
        title: 'Clear Completed Tasks?',
        message: `Remove all ${completedCount} completed task${completedCount === 1 ? '' : 's'} from your workspace?`,
        confirmLabel: 'Clear Completed',
        variant: 'danger',
        onConfirm: clearCompletedTasks
      });
    });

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

    // Task Modal Events
    dom.taskForm.addEventListener('submit', handleTaskFormSubmit);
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

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (!dom.confirmModal.hidden) {
          closeConfirmDialog();
        } else if (!dom.taskModal.hidden) {
          closeTaskModal();
        } else if (!dom.notificationPopover.hidden) {
          closeNotificationPopover();
        } else if (dom.sidebar.classList.contains('open')) {
          closeMobileSidebar();
        }
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dom.headerSearchInput.focus();
        dom.headerSearchInput.select();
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
    state.filters.sort = state.settings.defaultSort || 'newest';
    bindEvents();
    renderApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
