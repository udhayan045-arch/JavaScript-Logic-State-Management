// State Management Array (Reads from window.localStorage on initiation)
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// DOM Elements Selection
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');

// Local Storage Sync Function
function syncLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Render Core: Rebuilds UI Dynamically based on State and Filter
function renderApp() {
    todoList.innerHTML = '';
    
    // Advanced Filtering implementation
    const filtered = todos.filter(item => {
        if (currentFilter === 'active') return !item.completed;
        if (currentFilter === 'completed') return item.completed;
        return true; // 'all'
    });

    // Dynamic Element Creation & Attribute Injection
    filtered.forEach(item => {
        const li = document.createElement('li');
        li.dataset.id = item.id;
        if (item.completed) li.classList.add('completed');

        li.innerHTML = `
            <span class="text-node">${item.text}</span>
            <div class="actions">
                <button class="status-btn">${item.completed ? 'Undo' : 'Done'}</button>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;
        todoList.appendChild(li);
    });
}

// CRUD - CREATE operation
function addNewTodo() {
    const textValue = todoInput.value.trim();
    if (!textValue) return;

    todos.push({
        id: Date.now().toString(), // Dynamic unique ID
        text: textValue,
        completed: false
    });

    todoInput.value = '';
    syncLocalStorage();
    renderApp();
}

// CRUD - UPDATE & DELETE operations via Event Delegation
todoList.addEventListener('click', (event) => {
    const itemElement = event.target.closest('li');
    if (!itemElement) return;
    const targetId = itemElement.dataset.id;

    // UPDATE: Toggle Completed State
    if (event.target.classList.contains('status-btn')) {
        todos = todos.map(t => t.id === targetId ? { ...t, completed: !t.completed } : t);
    }

    // UPDATE: Edit Content Text
    if (event.target.classList.contains('edit-btn')) {
        const matchingTodo = todos.find(t => t.id === targetId);
        const updatePrompt = prompt('Modify task description:', matchingTodo.text);
        if (updatePrompt && updatePrompt.trim()) {
            todos = todos.map(t => t.id === targetId ? { ...t, text: updatePrompt.trim() } : t);
        }
    }

    // DELETE: Remove Item completely from state
    if (event.target.classList.contains('delete-btn')) {
        todos = todos.filter(t => t.id !== targetId);
    }

    syncLocalStorage();
    renderApp();
});

// Event Triggers for Submission
addBtn.addEventListener('click', addNewTodo);
todoInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addNewTodo(); });

// Event Triggers for Filter Navigation Buttons
filterButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderApp();
    });
});

// Initial Load Rendering Execution
renderApp();
