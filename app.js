const storageKey = "routine-desktop-tasks";
const foldersKey = "routine-desktop-folders";

const taskForm = document.querySelector("#taskForm");
const folderForm = document.querySelector("#folderForm");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const todayLabel = document.querySelector("#todayLabel");
const calendarGrid = document.querySelector("#calendarGrid");
const prevMonthButton = document.querySelector("#prevMonthButton");
const nextMonthButton = document.querySelector("#nextMonthButton");
const monthMenu = document.querySelector("#monthMenu");
const monthTrigger = document.querySelector("#monthTrigger");
const monthValue = document.querySelector("#monthValue");
const monthOptions = document.querySelector("#monthOptions");
const yearMenu = document.querySelector("#yearMenu");
const yearTrigger = document.querySelector("#yearTrigger");
const yearValue = document.querySelector("#yearValue");
const yearOptions = document.querySelector("#yearOptions");
const totalTasks = document.querySelector("#totalTasks");
const activeTasks = document.querySelector("#activeTasks");
const doneTasks = document.querySelector("#doneTasks");
const tasksHeading = document.querySelector("#tasksHeading");
const selectedDateLabel = document.querySelector("#selectedDateLabel");
const taskCategory = document.querySelector("#taskCategory");
const taskTime = document.querySelector("#taskTime");
const filterButtons = document.querySelectorAll(".filter-chip");
const folderList = document.querySelector("#folderList");

const categoryMenu = document.querySelector("#categoryMenu");
const categoryTrigger = document.querySelector("#categoryTrigger");
const categoryValue = document.querySelector("#categoryValue");
const categoryOptions = document.querySelector("#categoryOptions");

const timeMenu = document.querySelector("#timeMenu");
const timeTrigger = document.querySelector("#timeTrigger");
const timeValue = document.querySelector("#timeValue");
const timePresetGrid = document.querySelector("#timePresetGrid");
const timeHour = document.querySelector("#timeHour");
const timeMinute = document.querySelector("#timeMinute");
const applyTimeButton = document.querySelector("#applyTimeButton");

let currentFilter = "all";
let currentFolder = "all";
let selectedDate = toDateKey(new Date());
let calendarView = new Date();

const defaultFolders = ["Работа", "Дом", "Учеба", "Личное"];
const timePresets = ["08:00", "09:00", "10:30", "12:00", "14:00", "16:30", "18:00", "20:00"];

const defaultTasks = [
    {
        id: crypto.randomUUID(),
        title: "Разобрать входящие письма",
        category: "Работа",
        time: "09:30",
        note: "Оставить только важные ответы и отметить follow-up.",
        done: false,
    },
    {
        id: crypto.randomUUID(),
        title: "Купить продукты домой",
        category: "Дом",
        time: "18:00",
        note: "Молоко, овощи и что-нибудь к завтраку.",
        done: true,
    },
];

function loadTasks() {
    const saved = localStorage.getItem(storageKey);

    if (!saved) {
        localStorage.setItem(storageKey, JSON.stringify(defaultTasks));
        return defaultTasks;
    }

    try {
        return JSON.parse(saved);
    } catch {
        localStorage.setItem(storageKey, JSON.stringify(defaultTasks));
        return defaultTasks;
    }
}

function loadFolders() {
    const saved = localStorage.getItem(foldersKey);

    if (!saved) {
        localStorage.setItem(foldersKey, JSON.stringify(defaultFolders));
        return [...defaultFolders];
    }

    try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
    } catch {
        // fallback below
    }

    localStorage.setItem(foldersKey, JSON.stringify(defaultFolders));
    return [...defaultFolders];
}

let tasks = loadTasks();
let folders = loadFolders();
tasks = normalizeTasks(tasks);

function saveTasks() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function saveFolders() {
    localStorage.setItem(foldersKey, JSON.stringify(folders));
}

function toDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDateLabel(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
    }).format(date);
}

function normalizeTasks(taskItems) {
    const todayKey = toDateKey(new Date());
    const normalized = taskItems.map((task) => ({
        ...task,
        date: task.date || todayKey,
    }));
    localStorage.setItem(storageKey, JSON.stringify(normalized));
    return normalized;
}

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function setMenuState(menu, trigger, isOpen) {
    menu.classList.toggle("is-open", isOpen);
    trigger.setAttribute("aria-expanded", String(isOpen));
}

function closeMenus(except = null) {
    [
        { menu: categoryMenu, trigger: categoryTrigger },
        { menu: timeMenu, trigger: timeTrigger },
        { menu: monthMenu, trigger: monthTrigger },
        { menu: yearMenu, trigger: yearTrigger },
    ].forEach(({ menu, trigger }) => {
        if (menu !== except) {
            setMenuState(menu, trigger, false);
        }
    });
}

function updateDateLabel() {
    const formatter = new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
    });

    todayLabel.textContent = formatter.format(new Date());
}

function syncCalendarViewFromSelectedDate() {
    const [year, month] = selectedDate.split("-").map(Number);
    calendarView = new Date(year, month - 1, 1);
}

function updateSelectedDate(dateKey, shouldSyncView = false) {
    selectedDate = dateKey;
    if (shouldSyncView) {
        syncCalendarViewFromSelectedDate();
    }
    updateSelectedDateLabel();
    renderCalendar();
    renderTasks();
}

function renderCalendarSelectors() {
    const monthNames = [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
    ];
    const currentYear = new Date().getFullYear();
    const yearStart = currentYear - 5;
    const yearEnd = currentYear + 5;

    monthOptions.innerHTML = "";
    yearOptions.innerHTML = "";
    monthValue.textContent = monthNames[calendarView.getMonth()];
    yearValue.textContent = String(calendarView.getFullYear());

    monthNames.forEach((name, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `menu-option${calendarView.getMonth() === index ? " is-active" : ""}`;
        button.textContent = name;
        button.addEventListener("click", () => {
            calendarView = new Date(calendarView.getFullYear(), index, 1);
            updateSelectedDate(`${calendarView.getFullYear()}-${String(calendarView.getMonth() + 1).padStart(2, "0")}-01`);
            setMenuState(monthMenu, monthTrigger, false);
        });
        monthOptions.append(button);
    });

    for (let year = yearStart; year <= yearEnd; year += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `menu-option${calendarView.getFullYear() === year ? " is-active" : ""}`;
        button.textContent = String(year);
        button.addEventListener("click", () => {
            calendarView = new Date(year, calendarView.getMonth(), 1);
            updateSelectedDate(`${calendarView.getFullYear()}-${String(calendarView.getMonth() + 1).padStart(2, "0")}-01`);
            setMenuState(yearMenu, yearTrigger, false);
        });
        yearOptions.append(button);
    }
}

function renderCalendar() {
    const now = new Date();
    const year = calendarView.getFullYear();
    const month = calendarView.getMonth();
    const todayKey = toDateKey(now);
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstWeekDay = (firstDay.getDay() + 6) % 7;
    const daysInMonth = lastDay.getDate();
    const weekNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    calendarGrid.innerHTML = "";
    renderCalendarSelectors();

    weekNames.forEach((name) => {
        const cell = document.createElement("div");
        cell.className = "calendar-name";
        cell.textContent = name;
        calendarGrid.append(cell);
    });

    for (let index = 0; index < firstWeekDay; index += 1) {
        const filler = document.createElement("div");
        filler.className = "calendar-day is-muted";
        calendarGrid.append(filler);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const cell = document.createElement("div");
        const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const isToday = dateKey === todayKey;
        const isSelected = dateKey === selectedDate;
        cell.className = `calendar-day${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}`;
        cell.textContent = String(day);
        cell.addEventListener("click", () => {
            updateSelectedDate(dateKey);
        });
        calendarGrid.append(cell);
    }
}

function updateSelectedDateLabel() {
    selectedDateLabel.textContent = formatDateLabel(selectedDate);
}

function renderFolderOptions() {
    taskCategory.innerHTML = "";

    folders.forEach((folder) => {
        const option = document.createElement("option");
        option.value = folder;
        option.textContent = folder;
        taskCategory.append(option);
    });

    if (!folders.includes(taskCategory.value)) {
        taskCategory.value = folders[0] || "";
    }

    categoryValue.textContent = taskCategory.value || "Выбери папку";
}

function renderCategoryMenu() {
    categoryOptions.innerHTML = "";

    folders.forEach((folder) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `menu-option${taskCategory.value === folder ? " is-active" : ""}`;
        button.innerHTML = `
            <span>${escapeHtml(folder)}</span>
            <span class="menu-option-note">${tasks.filter((task) => task.category === folder && task.date === selectedDate).length}</span>
        `;

        button.addEventListener("click", () => {
            taskCategory.value = folder;
            categoryValue.textContent = folder;
            renderCategoryMenu();
            setMenuState(categoryMenu, categoryTrigger, false);
        });

        categoryOptions.append(button);
    });
}

function syncTimeSelectors() {
    const [hour, minute] = (taskTime.value || "09:00").split(":");
    timeHour.value = hour;
    timeMinute.value = minute;
    timeValue.textContent = taskTime.value || "09:00";
}

function setTimeValue(value) {
    taskTime.value = value;
    syncTimeSelectors();
}

function renderTimeControls() {
    timePresetGrid.innerHTML = "";
    timeHour.innerHTML = "";
    timeMinute.innerHTML = "";

    for (let hour = 0; hour < 24; hour += 1) {
        const option = document.createElement("option");
        option.value = String(hour).padStart(2, "0");
        option.textContent = String(hour).padStart(2, "0");
        timeHour.append(option);
    }

    for (let minute = 0; minute < 60; minute += 5) {
        const option = document.createElement("option");
        option.value = String(minute).padStart(2, "0");
        option.textContent = String(minute).padStart(2, "0");
        timeMinute.append(option);
    }

    timePresets.forEach((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `time-preset${taskTime.value === value ? " is-active" : ""}`;
        button.textContent = value;

        button.addEventListener("click", () => {
            setTimeValue(value);
            renderTimeControls();
            setMenuState(timeMenu, timeTrigger, false);
        });

        timePresetGrid.append(button);
    });

    syncTimeSelectors();
}

function updateStats(visibleTasks) {
    totalTasks.textContent = String(visibleTasks.length);
    activeTasks.textContent = String(visibleTasks.filter((task) => !task.done).length);
    doneTasks.textContent = String(visibleTasks.filter((task) => task.done).length);
    emptyState.classList.toggle("is-visible", visibleTasks.length === 0);
}

function renderFolders() {
    folderList.innerHTML = "";
    const allFolders = [
        { name: "all", label: "Все задачи" },
        ...folders.map((folder) => ({ name: folder, label: folder })),
    ];

    allFolders.forEach((folder) => {
        const container = document.createElement("div");
        container.className = `folder-item${currentFolder === folder.name ? " is-active" : ""}`;

        const count = folder.name === "all"
            ? tasks.filter((task) => task.date === selectedDate).length
            : tasks.filter((task) => task.category === folder.name && task.date === selectedDate).length;

        container.innerHTML = `
            <button class="folder-content" type="button" data-folder="${escapeHtml(folder.name)}">
                <span class="folder-item-meta">
                    <span class="folder-dot"></span>
                    <span>${escapeHtml(folder.label)}</span>
                </span>
                <strong class="folder-count">${count}</strong>
            </button>
            ${folder.name === "all" ? "" : `<button class="folder-delete" type="button" data-delete-folder="${escapeHtml(folder.name)}" aria-label="Удалить папку">&times;</button>`}
        `;

        container.querySelector("[data-folder]")?.addEventListener("click", () => {
            currentFolder = folder.name;
            renderFolders();
            renderTasks();
        });

        container.querySelector("[data-delete-folder]")?.addEventListener("click", () => {
            deleteFolder(folder.name);
        });

        folderList.append(container);
    });
}

function deleteFolder(folderName) {
    if (folders.length <= 1) {
        return;
    }

    const fallbackFolder = folders.find((folder) => folder !== folderName) || defaultFolders[0];

    tasks = tasks.map((task) => (
        task.category === folderName ? { ...task, category: fallbackFolder } : task
    ));

    folders = folders.filter((folder) => folder !== folderName);

    if (currentFolder === folderName) {
        currentFolder = "all";
    }

    if (taskCategory.value === folderName) {
        taskCategory.value = fallbackFolder;
        categoryValue.textContent = fallbackFolder;
    }

    saveTasks();
    saveFolders();
    renderFolderOptions();
    renderCategoryMenu();
    renderTasks();
}

function getVisibleTasks() {
    let filtered = tasks.filter((task) => task.date === selectedDate);

    if (currentFolder !== "all") {
        filtered = filtered.filter((task) => task.category === currentFolder);
    }

    if (currentFilter === "active") {
        return filtered.filter((task) => !task.done);
    }

    if (currentFilter === "done") {
        return filtered.filter((task) => task.done);
    }

    return filtered;
}

function renderTasks() {
    const visibleTasks = getVisibleTasks();
    taskList.innerHTML = "";
    tasksHeading.textContent = currentFolder === "all"
        ? formatDateLabel(selectedDate)
        : `${currentFolder} · ${formatDateLabel(selectedDate)}`;

    visibleTasks
        .slice()
        .sort((first, second) => first.time.localeCompare(second.time))
        .forEach((task) => {
            const card = document.createElement("article");
            card.className = `task-card${task.done ? " is-done" : ""}`;

            card.innerHTML = `
                <div class="task-top">
                    <div>
                        <div class="task-title">${escapeHtml(task.title)}</div>
                    </div>
                </div>
                ${task.note ? `<p class="task-note">${escapeHtml(task.note)}</p>` : ""}
                <div class="task-bottom">
                    <div class="meta-row">
                        <span class="category-badge">${escapeHtml(task.category)}</span>
                        <span class="task-time">${escapeHtml(task.time)}</span>
                    </div>
                    <div class="task-actions">
                        <button class="toggle-button ${task.done ? "done" : ""}" data-action="toggle" data-id="${task.id}" type="button">
                            ${task.done ? "Вернуть" : "Готово"}
                        </button>
                        <button class="delete-button" data-action="delete" data-id="${task.id}" type="button">
                            Удалить
                        </button>
                    </div>
                </div>
            `;

            taskList.append(card);
        });

    updateStats(visibleTasks);
    renderFolders();
    renderCategoryMenu();
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(taskForm);
    const title = String(formData.get("title") || "").trim();

    if (!title) {
        return;
    }

    tasks.unshift({
        id: crypto.randomUUID(),
        title,
        category: String(formData.get("category") || folders[0] || "Личное"),
        time: String(formData.get("time") || "09:00"),
        note: String(formData.get("note") || "").trim(),
        date: selectedDate,
        done: false,
    });

    saveTasks();
    taskForm.reset();

    if (folders[0]) {
        taskCategory.value = folders[0];
        categoryValue.textContent = folders[0];
    }

    setTimeValue("09:00");
    renderTimeControls();
    renderTasks();
});

folderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(folderForm);
    const folderName = String(formData.get("folderName") || "").trim();

    if (!folderName) {
        return;
    }

    const alreadyExists = folders.some(
        (folder) => folder.toLowerCase() === folderName.toLowerCase(),
    );

    if (alreadyExists) {
        folderForm.reset();
        return;
    }

    folders.push(folderName);
    saveFolders();
    renderFolderOptions();
    renderCategoryMenu();
    folderForm.reset();
    currentFolder = folderName;
    taskCategory.value = folderName;
    categoryValue.textContent = folderName;
    renderTasks();
});

taskList.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
        return;
    }

    const action = target.dataset.action;
    const taskId = target.dataset.id;

    if (!action || !taskId) {
        return;
    }

    if (action === "toggle") {
        tasks = tasks.map((task) => (
            task.id === taskId ? { ...task, done: !task.done } : task
        ));
    }

    if (action === "delete") {
        tasks = tasks.filter((task) => task.id !== taskId);
    }

    saveTasks();
    renderTasks();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter || "all";

        filterButtons.forEach((chip) => {
            chip.classList.toggle("is-active", chip === button);
        });

        renderTasks();
    });
});

categoryTrigger.addEventListener("click", () => {
    const shouldOpen = !categoryMenu.classList.contains("is-open");
    closeMenus(shouldOpen ? categoryMenu : null);
    setMenuState(categoryMenu, categoryTrigger, shouldOpen);
});

timeTrigger.addEventListener("click", () => {
    const shouldOpen = !timeMenu.classList.contains("is-open");
    closeMenus(shouldOpen ? timeMenu : null);
    setMenuState(timeMenu, timeTrigger, shouldOpen);
});

applyTimeButton.addEventListener("click", () => {
    setTimeValue(`${timeHour.value}:${timeMinute.value}`);
    renderTimeControls();
    setMenuState(timeMenu, timeTrigger, false);
});

monthTrigger.addEventListener("click", () => {
    const shouldOpen = !monthMenu.classList.contains("is-open");
    closeMenus(shouldOpen ? monthMenu : null);
    setMenuState(monthMenu, monthTrigger, shouldOpen);
});

yearTrigger.addEventListener("click", () => {
    const shouldOpen = !yearMenu.classList.contains("is-open");
    closeMenus(shouldOpen ? yearMenu : null);
    setMenuState(yearMenu, yearTrigger, shouldOpen);
});

prevMonthButton.addEventListener("click", () => {
    calendarView = new Date(calendarView.getFullYear(), calendarView.getMonth() - 1, 1);
    const targetDate = `${calendarView.getFullYear()}-${String(calendarView.getMonth() + 1).padStart(2, "0")}-01`;
    updateSelectedDate(targetDate);
});

nextMonthButton.addEventListener("click", () => {
    calendarView = new Date(calendarView.getFullYear(), calendarView.getMonth() + 1, 1);
    const targetDate = `${calendarView.getFullYear()}-${String(calendarView.getMonth() + 1).padStart(2, "0")}-01`;
    updateSelectedDate(targetDate);
});

document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Node)) {
        return;
    }

    if (!categoryMenu.contains(target) && !timeMenu.contains(target) && !monthMenu.contains(target) && !yearMenu.contains(target)) {
        closeMenus();
    }
});

updateDateLabel();
syncCalendarViewFromSelectedDate();
updateSelectedDateLabel();
renderCalendar();
renderFolderOptions();
setTimeValue(taskTime.value || "09:00");
renderTimeControls();
renderTasks();
