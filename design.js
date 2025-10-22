let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const tasksContainer = document.getElementById('tasksContainer');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearSection = document.getElementById('clearSection');
const toast = document.getElementById('toast');

// Initialize
loadTasks();
renderTasks();

// Event Listeners
taskForm.addEventListener('submit', addTask);
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks();
    });
});
clearCompletedBtn.addEventListener('click', clearCompleted);

// Add Task
function addTask(e) {
    e.preventDefault();

    const taskText = taskInput.value.trim();
    if (taskText === '') {
        showToast('Please enter a task', 'error');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
    showToast('Task added successfully!', 'success');
}

// Toggle Task Completion
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    showToast('Task deleted', 'success');
}

// Clear Completed Tasks
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    showToast('Completed tasks cleared', 'success');
}

// Render Tasks
function renderTasks() {
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    document.getElementById('totalTasks').textContent = tasks.length;
    document.getElementById('activeTasks').textContent = tasks.filter(t => !t.completed).length;
    document.getElementById('completedTasks').textContent = tasks.filter(t => t.completed).length;

    const hasCompleted = tasks.some(t => t.completed);
    clearSection.style.display = hasCompleted ? 'block' : 'none';

    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                ${currentFilter === 'all'
                    ? 'No tasks yet. Add one to get started!'
                    : currentFilter === 'active'
                    ? 'No active tasks'
                    : 'No completed tasks'}
            </div>
        `;
        return;
    }

    tasksContainer.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="btn-delete" onclick="deleteTask(${task.id})">🗑️ Delete</button>
        </div>
    `).join('');
}

// Save tasks
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Load tasks
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) tasks = JSON.parse(savedTasks);
}

// Toast
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
