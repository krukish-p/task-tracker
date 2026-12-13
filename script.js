// Считаем записи в списке и показываем подсказку, если записей нет.
const tasks = document.querySelector("#tasks");
const count = tasks.childElementCount;

document.querySelector("#count").textContent = count;
document.querySelector("#empty").hidden = count > 0;
