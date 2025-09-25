async function fetchResults() {
  try {
    const res = await fetch('/results/data', { credentials: 'include' });
    if (!res.ok) {
      if (res.status === 401) {
        window.location.href = '/auth/github';
      }
      throw new Error('Failed to fetch results');
    }

    const { user, todos } = await res.json();

    // Fill user info
    document.getElementById('username').textContent = user.username;
    document.getElementById('profileLink').href = user.profileUrl;
    document.getElementById('avatar').src = user.avatar;

    // Fill todos table
    const tbody = document.getElementById('results-todo-list');
    tbody.innerHTML = '';
    todos.forEach(todo => {
      const tr = document.createElement('tr');

      const tdText = document.createElement('td');
      tdText.textContent = todo.text;
      if (todo.completed) tdText.classList.add('completed');

      const tdStatus = document.createElement('td');
      tdStatus.textContent = todo.completed ? 'Completed' : 'Pending';

      tr.appendChild(tdText);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error(err);
  }
}

// Run on page load
fetchResults();
