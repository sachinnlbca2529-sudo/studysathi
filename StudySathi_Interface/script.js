// StudySathi - Homework & Tasks
// This demo stores tasks in this browser using localStorage.

const form = document.getElementById("task-form");
const subjectInput = document.getElementById("subject");
const titleInput = document.getElementById("task-title");
const dateInput = document.getElementById("due-date");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const submitTaskButton = document.getElementById("submit-task-button");
const cancelEditButton = document.getElementById("cancel-edit-button");

let tasks = JSON.parse(localStorage.getItem("studySathiTasks") || "[]");
let currentFilter = "all";
let editingTaskId = null;

function saveTasks() {
  localStorage.setItem("studySathiTasks", JSON.stringify(tasks));
}

function daysUntil(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateString + "T00:00:00");
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
}

function getPriority(task) {
  const days = daysUntil(task.dueDate);
  if (days <= 2) return "urgent";
  if (days <= 7) return "soon";
  return "later";
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  if (daysUntil(dateString) === 0) return "Today";
  if (daysUntil(dateString) === 1) return "Tomorrow";
  return date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function visibleTasks() {
  return tasks.filter(task => {
    if (currentFilter === "completed") return task.completed;
    if (currentFilter === "all") return true;
    return !task.completed && getPriority(task) === currentFilter;
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

function renderTasks() {
  taskList.innerHTML = "";
  const filtered = visibleTasks();
  emptyMessage.hidden = filtered.length !== 0;

  filtered.forEach(task => {
    const priority = getPriority(task);
    const article = document.createElement("article");
    article.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "complete-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as completed");
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const info = document.createElement("div");
    info.className = "task-info";

    const subject = document.createElement("span");
    subject.className = "task-subject";
    subject.textContent = task.subject;

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const date = document.createElement("span");
    date.textContent = `▣  ${formatDate(task.dueDate)}`;

    meta.appendChild(date);

    if (!task.completed) {
      const priorityTag = document.createElement("span");
      priorityTag.className = `priority ${priority}`;
      const label = priority.charAt(0).toUpperCase() + priority.slice(1);
      priorityTag.textContent = `${priority === "urgent" ? "🔴" : priority === "soon" ? "🟡" : "🟢"} ${label}`;
      meta.appendChild(priorityTag);
    } else {
      const completedTag = document.createElement("span");
      completedTag.className = "priority later";
      completedTag.textContent = "✓ Completed";
      meta.appendChild(completedTag);
    }

    info.append(subject, title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEditing(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    deleteButton.textContent = "▤";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(editButton, deleteButton);
    article.append(checkbox, info, actions);
    taskList.appendChild(article);
  });

  updateStats();
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const subject = subjectInput.value.trim();
  const title = titleInput.value.trim();
  const dueDate = dateInput.value;

  if (!subject || !title || !dueDate) return;

  if (editingTaskId !== null) {
    tasks = tasks.map(task => task.id === editingTaskId
      ? { ...task, subject, title, dueDate }
      : task
    );
    editingTaskId = null;
    submitTaskButton.innerHTML = "<span>＋</span> Add Task";
    cancelEditButton.hidden = true;
  } else {
    tasks.push({
      id: Date.now(),
      subject,
      title,
      dueDate,
      completed: false
    });
  }

  saveTasks();
  form.reset();
  currentFilter = "all";
  document.querySelectorAll(".filter-button").forEach(button => {
    button.classList.toggle("selected", button.dataset.filter === "all");
  });
  renderTasks();
});

function startEditing(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  editingTaskId = id;
  subjectInput.value = task.subject;
  titleInput.value = task.title;
  dateInput.value = task.dueDate;
  submitTaskButton.textContent = "Save Changes";
  cancelEditButton.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  subjectInput.focus();
}

function cancelEditing() {
  editingTaskId = null;
  form.reset();
  submitTaskButton.innerHTML = "<span>＋</span> Add Task";
  cancelEditButton.hidden = true;
}

cancelEditButton.addEventListener("click", cancelEditing);

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  if (editingTaskId === id) cancelEditing();
  saveTasks();
  renderTasks();
}

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
    renderTasks();
  });
});

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const rate = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("dash-total").textContent = total;
  document.getElementById("dash-completed").textContent = completed;
  document.getElementById("dash-pending").textContent = pending;
  document.getElementById("stats-total").textContent = total;
  document.getElementById("stats-completed").textContent = completed;
  document.getElementById("stats-rate").textContent = `${rate}%`;
  document.getElementById("progress-fill").style.width = `${rate}%`;
  document.getElementById("progress-caption").textContent =
    total ? `${completed} of ${total} tasks completed (${rate}%).` : "Complete a task to start building your progress.";
}

// Sidebar page navigation
function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active-page"));
  document.getElementById(`${pageName}-page`).classList.add("active-page");
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.page === pageName);
  });
}

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => showPage(link.dataset.page));
});

document.querySelector("[data-go-tasks]").addEventListener("click", () => showPage("tasks"));

// Simple 25-minute Pomodoro timer
let remainingSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const minutes = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
  const seconds = (remainingSeconds % 60).toString().padStart(2, "0");
  document.getElementById("timer-display").textContent = `${minutes}:${seconds}`;
}

document.getElementById("timer-start").addEventListener("click", () => {
  const button = document.getElementById("timer-start");
  const status = document.getElementById("timer-status");

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    button.textContent = "Resume";
    status.textContent = "Paused";
    return;
  }

  if (remainingSeconds === 0) return;
  button.textContent = "Pause";
  status.textContent = "Focus time — you've got this!";

  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    updateTimerDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      button.textContent = "Start";
      status.textContent = "Session complete. Great work!";
    }
  }, 1000);
});

document.getElementById("timer-reset").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  remainingSeconds = 25 * 60;
  updateTimerDisplay();
  document.getElementById("timer-start").textContent = "Start";
  document.getElementById("timer-status").textContent = "Ready when you are";
});

// Set date input's initial value to today.
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.value = localToday;

renderTasks();
updateTimerDisplay();
