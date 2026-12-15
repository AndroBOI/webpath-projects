const STORAGE_KEY = "todo-tasks";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const message = document.querySelector("#message");
const filters = document.querySelector("#filters");
const filterButtons = document.querySelectorAll(".filter");
const taskList = document.querySelector("#task-list");
const empty = document.querySelector("#empty");
const count = document.querySelector("#count");
const quote = document.querySelector("#quote");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    message.textContent = "Could not save your tasks in this browser.";
  }
}

function getVisibleTasks() {
  return tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = task.done ? "task done" : "task";
  li.dataset.id = task.id;

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  const text = document.createElement("span");
  text.textContent = task.text;
  label.append(checkbox, text);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("aria-label", `Delete ${task.text}`);

  li.append(label, deleteBtn);
  return li;
}

function render() {
  const items = getVisibleTasks().map(createTaskElement);
  taskList.replaceChildren(...items);
  empty.hidden = items.length > 0;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const remaining = tasks.filter((task) => !task.done).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
}

function addTask(rawText) {
  const text = rawText.trim();

  if (text === "") {
    message.textContent = "Task cannot be empty.";
    return;
  }

  const isDuplicate = tasks.some(
    (task) => task.text.toLowerCase() === text.toLowerCase(),
  );
  if (isDuplicate) {
    message.textContent = "That task already exists.";
    return;
  }

  tasks = [...tasks, { id: Date.now(), text, done: false }];
  message.textContent = "";
  input.value = "";
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  );
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

async function loadQuote() {
  try {
    const response = await fetch("https://dummyjson.com/quotes/random");
    if (!response.ok) {
      throw new Error("Request failed");
    }
    const data = await response.json();
    quote.textContent = `"${data.quote}" - ${data.author}`;
  } catch (error) {
    quote.textContent = "Could not load a quote right now.";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(input.value);
  input.focus();
});

input.addEventListener("input", () => {
  message.textContent = "";
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches("input[type='checkbox']")) return;
  const id = Number(event.target.closest("li").dataset.id);
  toggleTask(id);
});

taskList.addEventListener("click", (event) => {
  if (!event.target.matches(".delete")) return;
  const id = Number(event.target.closest("li").dataset.id);
  deleteTask(id);
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  currentFilter = button.dataset.filter;
  render();
});

render();
loadQuote();
