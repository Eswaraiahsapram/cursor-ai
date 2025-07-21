class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.updateCounter();
    }

    bindEvents() {
        // Form submission
        document.getElementById('addTodoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Clear completed button
        document.getElementById('clearCompleted').addEventListener('click', () => {
            this.clearCompleted();
        });

        // Handle Enter key in input
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTodo();
            }
        });
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (!text) return;

        const todo = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.saveTodos();
        this.render();
        this.updateCounter();
        
        input.value = '';
        input.focus();

        // Add success feedback
        this.showToast('Todo added!');
    }

    deleteTodo(id) {
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if (todoElement) {
            todoElement.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(todo => todo.id !== id);
                this.saveTodos();
                this.render();
                this.updateCounter();
                this.showToast('Todo deleted!');
            }, 300);
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
            this.updateCounter();
            
            const message = todo.completed ? 'Todo completed!' : 'Todo reactivated!';
            this.showToast(message);
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.render();
    }

    clearCompleted() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        if (completedCount === 0) return;

        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveTodos();
        this.render();
        this.updateCounter();
        this.showToast(`${completedCount} completed todo${completedCount > 1 ? 's' : ''} cleared!`);
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');
        const filteredTodos = this.getFilteredTodos();

        // Clear existing todos
        todoList.innerHTML = '';

        if (filteredTodos.length === 0) {
            emptyState.classList.add('show');
            
            // Update empty state message based on filter
            const emptyIcon = emptyState.querySelector('.empty-icon');
            const emptyTitle = emptyState.querySelector('h3');
            const emptyText = emptyState.querySelector('p');
            
            switch (this.currentFilter) {
                case 'active':
                    emptyIcon.textContent = '🎉';
                    emptyTitle.textContent = 'All done!';
                    emptyText.textContent = 'No active todos. Time to relax!';
                    break;
                case 'completed':
                    emptyIcon.textContent = '📋';
                    emptyTitle.textContent = 'No completed todos';
                    emptyText.textContent = 'Complete some todos to see them here!';
                    break;
                default:
                    emptyIcon.textContent = '📝';
                    emptyTitle.textContent = 'No todos yet';
                    emptyText.textContent = 'Add a todo above to get started!';
            }
        } else {
            emptyState.classList.remove('show');
            
            filteredTodos.forEach(todo => {
                const todoItem = this.createTodoElement(todo);
                todoList.appendChild(todoItem);
            });
        }
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', todo.id);

        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo('${todo.id}')">
                ${todo.completed ? '✓' : ''}
            </div>
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="app.deleteTodo('${todo.id}')" aria-label="Delete todo">
                ×
            </button>
        `;

        return li;
    }

    updateCounter() {
        const activeCount = this.todos.filter(todo => !todo.completed).length;
        const todoCount = document.getElementById('todoCount');
        const clearButton = document.getElementById('clearCompleted');
        const completedCount = this.todos.filter(todo => todo.completed).length;

        todoCount.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`;
        clearButton.disabled = completedCount === 0;
        clearButton.textContent = `Clear completed (${completedCount})`;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create new toast
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            font-size: 0.9rem;
            font-weight: 500;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 10);

        // Remove after delay
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 2000);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Focus input on '/' or 'n' key
    if ((e.key === '/' || e.key === 'n') && !e.target.matches('input, textarea')) {
        e.preventDefault();
        document.getElementById('todoInput').focus();
    }
    
    // Filter shortcuts
    if (e.altKey || e.metaKey) {
        switch(e.key) {
            case '1':
                e.preventDefault();
                app.setFilter('all');
                break;
            case '2':
                e.preventDefault();
                app.setFilter('active');
                break;
            case '3':
                e.preventDefault();
                app.setFilter('completed');
                break;
        }
    }
});

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TodoApp();
});

// Add some sample todos for demo purposes (only if no todos exist)
window.addEventListener('load', () => {
    if (app.todos.length === 0) {
        const sampleTodos = [
            'Welcome to your Todo App! 🎉',
            'Try adding a new todo above',
            'Click the checkbox to mark as complete',
            'Use filters to organize your view',
            'Delete this sample todo when ready'
        ];
        
        sampleTodos.forEach((text, index) => {
            const todo = {
                id: (Date.now() + index).toString(),
                text: text,
                completed: index === 2, // Mark one as completed for demo
                createdAt: new Date().toISOString()
            };
            app.todos.push(todo);
        });
        
        app.saveTodos();
        app.render();
        app.updateCounter();
    }
}); 