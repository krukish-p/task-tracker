const form = document.querySelector("#task-form");
const title = document.querySelector("#title");
const description = document.querySelector("#description");
const priority = document.querySelector("#priority");
const error = document.querySelector("#title-error");
const tasks = document.querySelector("#tasks");
const storageError = document.querySelector("#storage-error");
const storageKey = "task-tracker.tasks";
const priorityLabels = { low: "Низкий", medium: "Средний", high: "Высокий" };
let savedTasks = loadTasks();

function loadTasks() {
  try {
    const records = JSON.parse(localStorage.getItem(storageKey)) ?? [];
    if (Array.isArray(records)) return records;
  } catch {
    // При ошибке чтения оставляем сохранённые данные как есть.
  }
  storageError.textContent = "Не удалось загрузить сохранённые задачи.";
  return null;
}

function saveTasks(nextTasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(nextTasks));
  } catch {
    storageError.textContent = "Не удалось сохранить изменение в браузере.";
    return false;
  }

  savedTasks = nextTasks;
  storageError.textContent = "";
  return true;
}

function updateCount() {
  const count = tasks.childElementCount;
  document.querySelector("#count").textContent = count;
  document.querySelector("#empty").hidden = count > 0;
}

function clearError() {
  error.textContent = "";
  title.removeAttribute("aria-invalid");
}

title.addEventListener("input", () => {
  if (title.value.trim()) clearError();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  // Пробелы без текста тоже считаем пустым названием.
  const name = title.value.trim();
  if (!name) {
    error.textContent = "Введите название задачи.";
    title.setAttribute("aria-invalid", "true");
    title.focus();
    return;
  }

  clearError();
  if (!savedTasks) return;

  const task = {
    title: name,
    description: description.value.trim(),
    priority: priority.value,
    done: false,
  };
  if (!saveTasks([task, ...savedTasks])) return;

  tasks.prepend(createCard(task));
  updateCount();
  form.reset();
  title.focus();
});

function createCard(task) {
  const card = document.createElement("li");
  card.className = "panel";

  const heading = document.createElement("h2");
  heading.textContent = task.title;
  const badge = document.createElement("span");
  badge.className = task.priority;
  badge.textContent = priorityLabels[task.priority];
  card.append(heading, badge);

  if (task.description) {
    const text = document.createElement("p");
    text.textContent = task.description;
    card.append(text);
  }

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const status = document.createElement("span");
  status.className = "task-status";
  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-task";
  deleteButton.textContent = "Удалить";

  function updateStatus() {
    status.textContent = task.done ? "Готово" : "В работе";
    toggleButton.textContent = task.done ? "Вернуть в работу" : "Отметить готовой";
  }

  toggleButton.addEventListener("click", () => {
    const updatedTask = { ...task, done: !task.done };
    const nextTasks = savedTasks.map((item) => item === task ? updatedTask : item);
    if (!saveTasks(nextTasks)) return;
    task = updatedTask;
    updateStatus();
  });

  deleteButton.addEventListener("click", () => {
    if (!window.confirm(`Удалить задачу «${task.title}»?`)) return;
    if (!saveTasks(savedTasks.filter((item) => item !== task))) return;
    const neighbor = card.nextElementSibling ?? card.previousElementSibling;
    card.remove();
    updateCount();
    (neighbor?.querySelector("button") ?? title).focus();
  });

  updateStatus();
  actions.append(status, toggleButton, deleteButton);
  card.append(actions);
  return card;
}

for (const task of savedTasks ?? []) {
  tasks.append(createCard(task));
}
updateCount();
