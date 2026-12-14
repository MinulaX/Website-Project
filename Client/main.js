/*
+++++ PLAN ++++++

-- new comment for git example
--

- DECLARE GLOBAL VARIABLES 

- DECLARE GLOBAL LISTENERS

- FUNCTIONS:
1. INIT
2. FETCH TASKS
3. RENDER DATA
4. HANDLE POST 
5. HANDLE EDIT (POPOVER)
6. HANDLE DELETE
7. ERROR & SUCCESS MESSAGING
8. LOADER/SPINNER
9. HELPER FUNCTIONS
10. FILTERING

----------------- END PLAN ------------------------
*/

// GLOBAL VARIABLES
let tasks;
let filteredState = false;
const newForm = document.getElementById("taskForm");
const editForm = document.getElementById("editForm");
const loader = document.querySelector(".loader");
const eMsg = document.getElementById("errorMessage");
const sMsg = document.getElementById("successMessage");
const popover = document.getElementById("popoverDiv");
const tasksTable = document.getElementById("tasks");
const closePopover = document.getElementById("closePopover");
const globalActions = document.getElementById("globalActions");
const resetBtn = document.querySelector(".filter-reset");
// const baseURL = "http://localhost:3000/tasks";
const baseURL = "https://todoapp-kpvc.onrender.com/tasks";

// GLOBAL LISTENERS
//// NEW TASK SUBMISSION
//// EDIT FORM SUBMISSION
//// DELETE BUTTON
//// EDIT BUTTON
//// MARK AS COMPLETED
//// CLOSE POPOVER
//// GLOBAL ACTIONS

// new task submission
newForm.addEventListener("submit", postTask);

// edit task submission
editForm.addEventListener("submit", editTask);

// edit / delete / completed button click
// using parent container for the listener then validate target.classname
// avoids multiple btn click listenerss
tasksTable.addEventListener("click", (e) => {
  if (e.target.className === "del-btn") {
    const id = e.target.dataset.id;
    deleteTask(id);
    return;
  } else if (e.target.className === "edit-btn") {
    const id = e.target.dataset.id;
    editPopover(id);
    return;
  } else if (e.target.className === "complete-btn") {
    const id = e.target.dataset.id;
    completeTask(id);
    return;
  } else return;
});

//close popover
closePopover.addEventListener("click", () => {
  popover.style.display = "none";
});

// global action listeners
// same as edit/delete/complete buttons - using parent container for click listener
globalActions.addEventListener("click", (e) => {
  if (e.target.className === "delete-all-btn") {
    deleteAllTasks();
    return;
  } else if (e.target.className === "filter-notcompleted") {
    filterNotCompleted();
    return;
  } else if (e.target.className === "filter-overdue") {
    filterOverdue();
    return;
  } else if (e.target.className === "filter-reset") {
    fetchTasks();
    return;
  } else return;
});

// INIT FUNCTION
// in this example only one function is executing on load,
// but for a bigger app/site, there would be multiple functions on load
// so good habbit to use an init()
// remember: due to 'hoisting' - arrow functions declared below init() will not be able to run
function init() {
  fetchTasks();
}

// runs init() on load
init();

// POST NEW TASK
async function postTask(e) {
  // prevent default stops the default form submission behaviour of auto refreshing the page.
  e.preventDefault();
  const btn = document.getElementById("createBtn");
  btn.disabled = true;
  btn.textContent = "Saving...";

  // takes the form data and formats it into a single, structured object
  const data = Object.fromEntries(new FormData(newForm));

  // Deconstruct form data - only have to do this if not all fields are required or have different values (e.g. bools)
  const { title, description, startDate, dueDate, location, isCompleted } =
    data;

  console.log(data);

  const task = {
    // title,
    // description,
    // dueDate,

    // ...data pastes out the entire object values, anything underneath that will then overide it
    ...data,

    startDate: startDate ?? null,
    location: location ?? null,
    isCompleted: isCompleted ? true : false,
  };

  const url = `${baseURL}/create`;
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  };
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      errorMessage("Error occured during task creation");
      return;
    }
    const data = await response.json();
    successMessage(data.message);
    fetchTasks();

    // this resets the form to 'start fresh' which is good UI/UX for new form submissions
    newForm.reset();
  } catch (error) {
    errorMessage(error);
  } finally {
    btn.disabled = false;
    btn.textContent = "Create Task";
  }
}

// MARK TASK AS COMPLETED
async function completeTask(id) {
  if (!id) {
    errorMessage("Nil ID passed into task complete function");
    return;
  }
  const selectedTask = tasks.find((t) => t.id === id);
  if (selectedTask.isCompleted) {
    errorMessage("Task is already marked as completed.");
    return;
  }
  try {
    const response = await fetch(`${baseURL}/completed/${id}`, {
      method: "PATCH",
    });
    if (!response.ok) {
      errorMessage("Error occured during mark task as complete function");
      return;
    }
    const data = await response.json();
    successMessage(data.message);
    fetchTasks();
  } catch (error) {
    errorMessage(error);
  }
}

// DELETE TASK BY ID
async function deleteTask(id) {
  if (!id) {
    errorMessage("Nil ID passed into delete function");
    return;
  }
  const confirmed = confirm("Are you sure you want to delete this task?");
  if (!confirmed) return;
  try {
    const deleteTask = await fetch(`${baseURL}/delete/${id}`, {
      method: "DELETE",
    });
    console.log(deleteTask);
    if (!deleteTask.ok) {
      errorMessage("Error occured during task deletion");
      return;
    }
    const response = await deleteTask.json();
    successMessage(response.message);
    fetchTasks();
  } catch (error) {
    errorMessage(error);
  }
}

// DELETE ALL TASKS
async function deleteAllTasks() {
  const confirmed = confirm("Are you sure you want to delete all tasks?");
  if (!confirmed) return;
  try {
    const deleteTasks = await fetch(`${baseURL}/delete/all`, {
      method: "DELETE",
    });
    console.log(deleteTasks);
    if (!deleteTasks.ok) {
      errorMessage("Error occured during all tasks deletion");
      return;
    }
    const response = await deleteTasks.json();
    successMessage(response.message);
    fetchTasks();
  } catch (error) {
    errorMessage(error);
  }
}

// EDIT TASKS FUNCTIONS
//// TRIGGER POPOVER
function editPopover(id) {
  if (!id) {
    errorMessage("Nil ID passed into edit popover function");
    return;
  }
  const selectTask = tasks.find((t) => t.id === id);
  if (!selectTask) {
    errorMessage("Task cannot be edited due to invalid ID");
    return;
  }
  document.getElementById("editId").value = id;
  document.getElementById("editTitle").value = selectTask.title;
  document.getElementById("editDescription").value = selectTask.description;
  document.getElementById("editLocation").value = selectTask.location;
  document.getElementById("editStartDate").value = selectTask.startDate.slice(
    0,
    10,
  );
  document.getElementById("editDueDate").value = selectTask.dueDate.slice(
    0,
    10,
  );
  document.getElementById("editCheckBox").checked = selectTask.isCompleted
    ? true
    : false;
  popover.style.display = "flex";
}

// EDIT TASK FORM SUBMITION
async function editTask(e) {
  e.preventDefault();
  const btn = document.getElementById("editBtn");
  btn.disabled = true;
  btn.textContent = "Saving...";
  const data = Object.fromEntries(new FormData(editForm));
  const { id, title, description, startDate, dueDate, location, isCompleted } =
    data;
  if (!id) {
    errorMessage("Nil ID passed into edit submission function");
    return;
  }
  console.log(data);
  const task = {
    // id,
    // title,
    // description,
    // dueDate,
    ...data,
    startDate: startDate ?? null,
    location: location ?? null,
    isCompleted: isCompleted ? true : false,
  };
  try {
    const response = await fetch(`${baseURL}/edit/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    });
    if (!response.ok) {
      errorMessage("Error during edit task submission");
      return;
    }
    const success = await response.json();
    console.log(success);
    successMessage(success.message);
    fetchTasks();
    editForm.reset();
    popover.style.display = "none";
  } catch (error) {
    errorMessage(error);
  } finally {
    btn.disabled = false;
    btn.textContent = "Update Task";
  }
}

// FETCH ALL TASKS
async function fetchTasks() {
  triggerLoader(true);
  try {
    const response = await fetch(baseURL);
    if (!response.ok) {
      throw new Error("Unknown error encountered during task fetch");
    }
    const data = await response.json();

    // remember - data returns an entire 'response' object, need to target usbale data within that hence data.data
    tasks = data.data;
    console.log(data.data);
    renderTasks(data.data);
    toggleFilteredState(false);
  } catch (error) {
    errorMessage(error);
    triggerLoader(false);
  }
}

// RENDER TASKS INTO TABLE/UI
function renderTasks(data) {
  if (!data) {
    errorMessage("No data passed into render function");
    return;
  }
  const tbody = document.querySelector("tbody");
  tbody.innerHTML = "";
  if (data.length === 0) {
    globalActions.style.display = "none";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = "7";
    td.innerHTML = `<em>Nil Tasks</em>`;
    tr.appendChild(td);
    tbody.appendChild(tr);
    triggerLoader(false);
    return;
  }

  for (const task of data) {
    const tr = document.createElement("tr");
    if (task.isCompleted) {
      tr.classList.add("completed");
    } else if (new Date(task.dueDate) < new Date()) {
      tr.classList.add("overdue");
    }
    const title = tableData(task.title, "row-title");
    const description = tableData(task.description, "row-description");
    const location = tableData(
      task.location ? task.location : "N/A",
      "row-location",
    );
    const startDate = tableData(formatDate(task.startDate), "row-startDate");
    const dueDate = tableData(formatDate(task.dueDate), "row-dueDate");
    const isCompleted = tableData(
      task.isCompleted ? "YES" : "NO",
      "row-isCompleted",
    );
    const actions = document.createElement("td");
    actions.classList.add("row-actions");
    actions.innerHTML = `<button class="edit-btn" data-id="${task.id}">EDIT</button><button class="del-btn" data-id="${task.id}">DELETE</button><button class="complete-btn" data-id="${task.id}">COMPLETED</button>`;
    tr.append(
      title,
      description,
      location,
      startDate,
      dueDate,
      isCompleted,
      actions,
    );
    tbody.appendChild(tr);
  }
  globalActions.style.display = "flex";
  triggerLoader(false);
}

// HELPER FUNCTIONS
//// CREATE TD ELEMENT AND ADD CLASS NAME TO ELEMENT
function tableData(text, css) {
  const td = document.createElement("td");
  td.textContent = text ?? "";
  if (css) {
    td.classList.add(css);
    return td;
  } else return td;
}

// FORMAT DATE FROM ISO DATE TO DD/MM/YYYY
function formatDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB").format(new Date(date));
}

// ERROR MESSAGE DISPLAY/TOGGLE
function errorMessage(message) {
  if (!message) {
    eMsg.textContent = "Unknown Error has occured";
    eMsg.classList.add("active");
    setTimeout(() => {
      eMsg.classList.remove("active");
    }, 4000);
  } else {
    eMsg.textContent = message;
    eMsg.classList.add("active");
    setTimeout(() => {
      eMsg.classList.remove("active");
    }, 4000);
  }
}

// SUCCESS MESSAGE DISPLAY/TOGGLE
function successMessage(message) {
  if (!message) return;
  sMsg.textContent = message;
  sMsg.classList.add("active");
  setTimeout(() => {
    sMsg.classList.remove("active");
  }, 4000);
}

// LOADER/SPINNER TOGGLE/DISPLAY
function triggerLoader(bool = false) {
  if (bool) {
    tasksTable.style.display = "none";
    loader.style.display = "block";
  } else {
    loader.style.display = "none";
    tasksTable.style.display = "block";
  }
}

// TOGGLE FILTERED STATE TO DYNAMICALLY DISPLAY RESET BTN BASED ON STATE
function toggleFilteredState(bool = false) {
  filteredState = bool;
  resetBtn.style.display = filteredState ? "block" : "none";
}

// FILTERS
//// FILTER BY OVERDUE TASKS (BE FILTERING VIA URL QUERY)
async function filterOverdue() {
  triggerLoader(true);
  try {
    const response = await fetch(`${baseURL}/get?filter=overdue`);
    if (!response.ok) {
      errorMessage("Error occured during overdue filter function");
      return;
    }
    const data = await response.json();
    renderTasks(data.data);
    successMessage("Displaying only overdue tasks (BE filtering)");
    toggleFilteredState(true);
  } catch (error) {
    errorMessage(error);
    console.log("ERROR:", error);
  } finally {
    triggerLoader(false);
  }
}

// FILTER BY NOT COMPLETED TASKS (FRONTEND CLIENT SIDE FILTERING)
function filterNotCompleted() {
  const filtered = tasks.filter((t) => t.isCompleted === false);
  renderTasks(filtered);
  successMessage("Displaying only uncompleted tasks (frontend filtering");
  toggleFilteredState(true);
}
