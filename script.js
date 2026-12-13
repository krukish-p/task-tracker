const form = document.querySelector("#task-form");
const title = document.querySelector("#title");
const description = document.querySelector("#description");
const priority = document.querySelector("#priority");
const error = document.querySelector("#title-error");
const tasks = document.querySelector("#tasks");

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
  const card = document.createElement("li");
  card.className = "panel";

  const heading = document.createElement("h2");
  heading.textContent = name;
  const badge = document.createElement("span");
  badge.className = priority.value;
  badge.textContent = priority.selectedOptions[0].textContent;
  card.append(heading, badge);

  const details = description.value.trim();
  if (details) {
    const text = document.createElement("p");
    text.textContent = details;
    card.append(text);
  }

  tasks.prepend(card);
  document.querySelector("#count").textContent = tasks.childElementCount;
  document.querySelector("#empty").hidden = true;
  form.reset();
  title.focus();
});
