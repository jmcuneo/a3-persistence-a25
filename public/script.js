async function fetchTodos() {
  try {
    const res = await fetch('/todos', { credentials: 'include' });

    if (res.status === 401) {
      // Not logged in, redirect to GitHub login
      window.location.href = '/auth/github';
      return;
    }

    const todos = await res.json();

    const tbody = document.getElementById('todo-list');
    const count = document.getElementById('task-count');

    tbody.innerHTML = '';
    count.textContent = `${todos.length} task${todos.length !== 1 ? 's' : ''}`;

    todos.forEach(todo => {
      const tr = document.createElement('tr');

      // Task text
      const tdText = document.createElement('td');
      tdText.textContent = todo.text;
      if (todo.completed) tdText.classList.add('completed');

      // Actions
      const tdActions = document.createElement('td');
      tdActions.className = "text-end";

      // Edit button
      const editBtn = document.createElement('button');
      editBtn.className = "btn btn-sm btn-outline-primary me-2";
      editBtn.innerHTML = '<i class="bi bi-pencil"></i>';
      editBtn.onclick = async () => {
        const newText = prompt("Edit task:", todo.text);
        if (newText && newText.trim()) {
          await fetch(`/todos/${todo._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: newText.trim() }),
            credentials: 'include'
          });
          fetchTodos();
        }
      };

      // Toggle complete button
      const toggleBtn = document.createElement('button');
      toggleBtn.className = "btn btn-sm btn-outline-success me-2";
      toggleBtn.innerHTML = todo.completed
        ? '<i class="bi bi-arrow-counterclockwise"></i>'
        : '<i class="bi bi-check-lg"></i>';
      toggleBtn.onclick = async () => {
        await fetch(`/todos/${todo._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completed: !todo.completed }),
          credentials: 'include'
        });
        fetchTodos();
      };

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = "btn btn-sm btn-outline-danger";
      delBtn.innerHTML = '<i class="bi bi-trash"></i>';
      delBtn.onclick = async () => {
        await fetch(`/todos/${todo._id}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        fetchTodos();
      };

      tdActions.appendChild(editBtn);
      tdActions.appendChild(toggleBtn);
      tdActions.appendChild(delBtn);

      tr.appendChild(tdText);
      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error("Error fetching todos:", err);
  }
}

// Handle new todo form submission
document.getElementById('todo-form').addEventListener('submit', async e => {
  e.preventDefault();

  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;

  try {
    const res = await fetch('/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      credentials: 'include'
    });

    if (res.status === 401) {
      // User not logged in - redirect to github
      window.location.href = '/auth/github';
      return;
    }

    if (!res.ok) throw new Error("Failed to add todo");

    input.value = '';
    fetchTodos();
  } catch (err) {
    console.error("Error adding todo:", err);
  }
});

// Initial fetch
fetchTodos();
