import './style.css';

const STORAGE_KEY = 'taskflow.tasks';

const elements = {
  form: document.querySelector('#add-form'),
  input: document.querySelector('#task-input'),
  list: document.querySelector('#task-list'),
  count: document.querySelector('#task-count'),
  empty: document.querySelector('#empty-state'),
  clearCompleted: document.querySelector('#clear-completed'),
  status: document.querySelector('#status-message'),
};

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (task) =>
            task &&
            typeof task.id === 'string' &&
            typeof task.text === 'string' &&
            typeof task.completed === 'boolean',
        )
      : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    setStatus('Tasks could not be saved in this browser.');
  }
}

function setStatus(message) {
  elements.status.textContent = message;
  window.clearTimeout(setStatus.timeout);
  if (message) {
    setStatus.timeout = window.setTimeout(() => {
      elements.status.textContent = '';
    }, 3000);
  }
}

function render() {
  const remaining = tasks.filter((task) => !task.completed).length;
  const completed = tasks.length - remaining;
  elements.count.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
  elements.empty.hidden = tasks.length > 0;
  elements.clearCompleted.hidden = completed === 0;
  elements.list.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement('article');
    item.className = `task-item${task.completed ? ' is-complete' : ''}`;
    item.dataset.id = task.id;

    const label = document.createElement('label');
    label.className = 'task-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.className = 'task-checkbox';
    checkbox.setAttribute('aria-label', `${task.completed ? 'Mark incomplete' : 'Complete'}: ${task.text}`);

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.dataset.action = 'delete';
    deleteButton.setAttribute('aria-label', `Delete task: ${task.text}`);
    deleteButton.textContent = '×';

    label.append(checkbox, text);
    item.append(label, deleteButton);
    elements.list.append(item);
  });
}

function createTask(text) {
  return {
    id: crypto.randomUUID(),
    text,
    completed: false,
  };
}

elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = elements.input.value.trim();
  if (!text) return;

  tasks.unshift(createTask(text));
  saveTasks();
  render();
  elements.input.value = '';
  setStatus('Task added.');
  elements.input.focus();
});

elements.list.addEventListener('change', (event) => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.matches('.task-checkbox')) return;

  const item = event.target.closest('.task-item');
  const task = tasks.find((candidate) => candidate.id === item?.dataset.id);
  if (!task) return;

  task.completed = event.target.checked;
  saveTasks();
  render();
  setStatus(task.completed ? 'Task completed.' : 'Task marked active.');
});

elements.list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;

  const item = button.closest('.task-item');
  const taskIndex = tasks.findIndex((task) => task.id === item?.dataset.id);
  if (taskIndex === -1) return;

  tasks.splice(taskIndex, 1);
  saveTasks();
  render();
  setStatus('Task deleted.');
});

elements.clearCompleted.addEventListener('click', () => {
  const completedCount = tasks.filter((task) => task.completed).length;
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
  setStatus(`${completedCount} ${completedCount === 1 ? 'task' : 'tasks'} cleared.`);
});

render();
