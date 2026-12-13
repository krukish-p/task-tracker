const form = document.querySelector("#task-form");
const title = document.querySelector("#title");
const description = document.querySelector("#description");
const priority = document.querySelector("#priority");
const error = document.querySelector("#title-error");
const tasks = document.querySelector("#tasks");
const search = document.querySelector("#task-search");
const statusFilter = document.querySelector("#status-filter");
const storageError = document.querySelector("#storage-error");
const demoButton = document.querySelector("#load-demo");
const storageKey = "task-tracker.tasks";
const priorityLabels = { low: "Низкий", medium: "Средний", high: "Высокий" };
const demoTasks = [
  {
    title: "Уточнить сроки по заявке",
    description: "Ответить клиенту и согласовать дату сдачи.",
    priority: "high",
    done: false,
  },
  {
    title: "Подготовить черновик макета",
    description: "Собрать первый вариант страницы для обсуждения.",
    priority: "medium",
    done: false,
  },
  {
    title: "Разобрать материалы клиента",
    description: "Сохранить присланные фотографии и тексты.",
    priority: "low",
    done: true,
  },
];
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

function renderTasks() {
  const allTasks = savedTasks ?? [];
  const query = search.value.trim().toLowerCase();
  const status = statusFilter.value;
  const visibleTasks = allTasks.filter((task) => {
    const matchesTitle = task.title.toLowerCase().includes(query);
    const matchesStatus = status === "all" || task.done === (status === "done");
    return matchesTitle && matchesStatus;
  });

  tasks.replaceChildren(...visibleTasks.map(createCard));
  document.querySelector("#count").textContent = allTasks.length;
  document.querySelector("#done-count").textContent = allTasks.filter((task) => task.done).length;
  document.querySelector("#empty").hidden = allTasks.length > 0;
  document.querySelector("#no-results").hidden = allTasks.length === 0 || visibleTasks.length > 0;
  demoButton.disabled = savedTasks === null;
}

function refreshAfterAction(card) {
  const index = Array.from(tasks.children).indexOf(card);
  renderTasks();
  const nextCard = tasks.children[index] ?? tasks.lastElementChild;
  (nextCard?.querySelector("button") ?? statusFilter).focus();
}

search.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);

demoButton.addEventListener("click", () => {
  if (!savedTasks || savedTasks.length > 0) return;

  // Список мог измениться в другой вкладке.
  savedTasks = loadTasks();
  if (!savedTasks || savedTasks.length > 0) {
    renderTasks();
    return;
  }
  if (!saveTasks(demoTasks)) return;

  search.value = "";
  statusFilter.value = "all";
  renderTasks();
  search.focus();
});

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

  renderTasks();
  form.reset();
  title.focus();
});

function createCard(task) {
  const card = document.createElement("li");
  card.className = "panel";

  const heading = document.createElement("h2");
  heading.textContent = task.title;
  const badge = document.createElement("span");
  badge.className = `priority-badge ${task.priority}`;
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
  status.textContent = task.done ? "Готово" : "В работе";
  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.textContent = task.done ? "Вернуть в работу" : "Отметить готовой";
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-task";
  deleteButton.textContent = "Удалить";

  toggleButton.addEventListener("click", () => {
    const updatedTask = { ...task, done: !task.done };
    const nextTasks = savedTasks.map((item) => item === task ? updatedTask : item);
    if (!saveTasks(nextTasks)) return;
    refreshAfterAction(card);
  });

  deleteButton.addEventListener("click", () => {
    if (!window.confirm(`Удалить задачу «${task.title}»?`)) return;
    if (!saveTasks(savedTasks.filter((item) => item !== task))) return;
    refreshAfterAction(card);
  });

  actions.append(status, toggleButton, deleteButton);
  card.append(actions);
  return card;
}

renderTasks();
