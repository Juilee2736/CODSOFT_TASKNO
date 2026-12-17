const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");

const otherCategoryBox = document.getElementById("otherCategoryBox");
const otherCategoryInput = document.getElementById("otherCategoryInput");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");
const categoryFilter = document.getElementById("categoryFilter");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");
const taskLabel = document.getElementById("taskLabel");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const formHeading = document.getElementById("formHeading");
const themeToggle = document.getElementById("themeToggle");

// Load tasks from Local Storage
let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("taskFlowTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let editingId = null;

// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("taskFlowTasks", JSON.stringify(tasks));
}

// Show or hide Other Category input
function updateOtherCategoryField() {
    const isOther = categoryInput.value === "Other";

    otherCategoryBox.classList.toggle("hidden", !isOther);
    otherCategoryInput.required = isOther;

    if (!isOther) {
        otherCategoryInput.value = "";
    }
}

categoryInput.addEventListener("change", updateOtherCategoryField);

// Update task statistics
function updateStats() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    totalCount.textContent = tasks.length;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;

    taskLabel.textContent =
        `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
}

// Format due date
function formatDate(date) {
    if (!date) return "No due date";

    const parts = date.split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Get category type
function getCategoryType(task) {
    if (task.categoryType) {
        return task.categoryType;
    }

    return task.category === "Other" ? "Other" : task.category;
}

// Create task element
function createTaskElement(task) {
    const item = document.createElement("article");

    item.className = `task-item ${task.completed ? "completed" : ""}`;

    // Completion checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = Boolean(task.completed);
    checkbox.setAttribute("aria-label", `Mark ${task.title} as completed`);
    checkbox.dataset.action = "toggle";
    checkbox.dataset.id = task.id;

    // Task content
    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const category = document.createElement("span");
    category.textContent = task.category;

    const priority = document.createElement("span");
    priority.textContent = `${task.priority} Priority`;
    priority.className = `priority-${String(task.priority).toLowerCase()}`;

    const dueDate = document.createElement("span");
    dueDate.textContent = `📅 ${formatDate(task.dueDate)}`;

    meta.append(category, priority, dueDate);
    content.append(title, meta);

    // Edit and Delete buttons
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.textContent = "✏️ Edit";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = task.id;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "🗑 Delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = task.id;

    actions.append(editBtn, deleteBtn);
    item.append(checkbox, content, actions);

    return item;
}

// Display tasks
function renderTasks() {
    taskList.replaceChildren();

    const searchText = searchInput.value.trim().toLowerCase();
    const status = filterInput.value;
    const category = categoryFilter.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            String(task.category).toLowerCase().includes(searchText);

        const matchesStatus =
            status === "All" ||
            (status === "Completed" && task.completed) ||
            (status === "Pending" && !task.completed);

        const matchesCategory =
            category === "All" ||
            getCategoryType(task) === category;

        return matchesSearch && matchesStatus && matchesCategory;
    });

    filteredTasks.forEach(task => {
        taskList.appendChild(createTaskElement(task));
    });

    emptyMessage.classList.toggle("hidden", filteredTasks.length > 0);

    emptyMessage.textContent = tasks.length === 0
        ? "✨ No tasks yet. Add your first task above!"
        : "No matching tasks found. Try another search or filter.";

    updateStats();
}

// Add or Edit Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title.length < 2) {
        alert("Please enter a task with at least 2 characters.");
        taskInput.focus();
        return;
    }

    const categoryType = categoryInput.value;
    const customCategory = otherCategoryInput.value.trim();

    if (categoryType === "Other" && !customCategory) {
        alert("Please enter your custom category.");
        otherCategoryInput.focus();
        return;
    }

    const taskData = {
        title: title,
        categoryType: categoryType,
        category: categoryType === "Other"
            ? customCategory
            : categoryType,
        priority: priorityInput.value,
        dueDate: dateInput.value
    };

    // Update existing task
    if (editingId !== null) {

        const task = tasks.find(item => item.id === editingId);

        if (task) {
            task.title = taskData.title;
            task.categoryType = taskData.categoryType;
            task.category = taskData.category;
            task.priority = taskData.priority;
            task.dueDate = taskData.dueDate;
        }

        editingId = null;

        submitBtn.textContent = "+ Add Task";
        formHeading.textContent = "Add a new task";
        cancelEdit.classList.add("hidden");

    } else {

        // Add new task
        tasks.unshift({
            id: Date.now().toString() +
                Math.random().toString(16).slice(2),

            ...taskData,
            completed: false
        });
    }

    saveTasks();

    taskForm.reset();
    priorityInput.value = "Medium";

    updateOtherCategoryField();
    renderTasks();
});

// Handle Edit and Delete
taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    // Edit Task
    if (action === "edit") {

        const task = tasks.find(item => item.id === id);

        if (!task) return;

        editingId = id;

        taskInput.value = task.title;

        const categoryType = getCategoryType(task);
        categoryInput.value = categoryType;

        updateOtherCategoryField();

        if (categoryType === "Other") {
            otherCategoryInput.value =
                task.category === "Other" ? "" : task.category;
        }

        priorityInput.value = task.priority;
        dateInput.value = task.dueDate || "";

        submitBtn.textContent = "Save Changes";
        formHeading.textContent = "Edit your task";

        cancelEdit.classList.remove("hidden");

        taskInput.focus();

        taskForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Delete Task
    if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        tasks = tasks.filter(item => item.id !== id);

        if (editingId === id) {
            resetEdit();
        }

        saveTasks();
        renderTasks();
    }
});

// Mark task as Completed or Pending
taskList.addEventListener("change", function(event) {

    if (!event.target.matches('input[data-action="toggle"]')) {
        return;
    }

    const id = event.target.dataset.id;

    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = event.target.checked;

        saveTasks();
        renderTasks();
    }
});

// Reset Edit Mode
function resetEdit() {

    editingId = null;

    taskForm.reset();

    priorityInput.value = "Medium";

    submitBtn.textContent = "+ Add Task";
    formHeading.textContent = "Add a new task";

    cancelEdit.classList.add("hidden");

    updateOtherCategoryField();
}

cancelEdit.addEventListener("click", resetEdit);

// Search and Filters
searchInput.addEventListener("input", renderTasks);

filterInput.addEventListener("change", renderTasks);

categoryFilter.addEventListener("change", renderTasks);

// Dark Mode
themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeToggle.textContent = darkMode ? "☀️" : "🌙";

    localStorage.setItem(
        "taskFlowDarkMode",
        darkMode ? "enabled" : "disabled"
    );
});

// Restore Dark Mode
if (localStorage.getItem("taskFlowDarkMode") === "enabled") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️";
}

// Footer Year
document.getElementById("year").textContent =
    new Date().getFullYear();

// Initial Display
updateOtherCategoryField();
renderTasks();