// FRONT-END (CLIENT) JAVASCRIPT HERE

// Submit new book
const submit = async function (event) {
  event.preventDefault();

  const nameinput = document.querySelector("#name");
  const bookinput = document.querySelector("#btitle");
  const checkedinput = document.querySelector("#checkeddate");
  const returninput = document.querySelector("#returndate");

  const json = {
    name: nameinput.value,
    btitle: bookinput.value,
    checkeddate: checkedinput.value,
    returndate: returninput.value,
  };

  await fetch("/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(json),
  });

  nameinput.value = "";
  bookinput.value = "";
  checkedinput.value = "";
  returninput.value = "";

  await updateTable();
};

// Load table on page load
window.onload = function () {
  const button = document.querySelector("button");
  button.onclick = submit;
  updateTable();
};

// Update the displayed table
async function updateTable() {
  const response = await fetch("/getdata");
  const data = await response.json();

  const tableBody = document.getElementById("LibraryTable");
  tableBody.innerHTML = "";

  data.forEach((entry) => {
    const newRow = document.createElement("tr");

    // Cells
    const nameCell = document.createElement("td");
    const bookCell = document.createElement("td");
    const checkedCell = document.createElement("td");
    const returnCell = document.createElement("td");
    const daysCell = document.createElement("td");

    nameCell.textContent = entry.name;
    bookCell.textContent = entry.btitle;
    checkedCell.textContent = entry.checkeddate;
    returnCell.textContent = entry.returndate;

    // Days calculation
    if (entry.checkeddate && entry.returndate) {
      const checked = new Date(entry.checkeddate);
      const returned = new Date(entry.returndate);
      const days = (returned - checked) / (1000 * 60 * 60 * 24);
      if (isNaN(days)) daysCell.textContent = "Invalid date";
      else if (days < 0) daysCell.textContent = "Time traveled?";
      else daysCell.textContent = days.toFixed(1);
    } else {
      daysCell.textContent = "Book not returned";
    }

    // Edit button
    const editCell = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.className = "button is-small is-info"; // blue edit button
    editBtn.textContent = "Edit";
    editBtn.onclick = () => openEditForm(entry);
    editCell.appendChild(editBtn);

    // Delete button
    const deleteCell = document.createElement("td");
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "button is-small is-danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = async () => {
      await fetch("/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: entry._id }),
      });
      updateTable();
    };
    deleteCell.appendChild(deleteBtn);

    newRow.appendChild(nameCell);
    newRow.appendChild(bookCell);
    newRow.appendChild(checkedCell);
    newRow.appendChild(returnCell);
    newRow.appendChild(daysCell);
    newRow.appendChild(editCell);
    newRow.appendChild(deleteCell);

    tableBody.appendChild(newRow);
  });
}

// 🧠 Edit form handler
function openEditForm(entry) {
  const newName = prompt("Enter new name:", entry.name);
  const newTitle = prompt("Enter new book title:", entry.btitle);
  const newChecked = prompt("Enter new checked-out date:", entry.checkeddate);
  const newReturn = prompt("Enter new return date:", entry.returndate);

  if (newName && newTitle) {
    fetch("/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        _id: entry._id,
        name: newName,
        btitle: newTitle,
        checkeddate: newChecked,
        returndate: newReturn,
      }),
    }).then(updateTable);
  }
}
