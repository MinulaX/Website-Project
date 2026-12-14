import { Router } from "express"; // Importing the router functionality from express
import toDoModel from "../models/toDoModel.js"; // importing our todomodel schema
import { v4 } from "uuid";

// creating a variable from the Router()
const router = Router();

// Everything below is going to be our 'Tasks' routes/endpoints

// GET - Get all tasks
// PUT/PATCH by id - Edit a task
// DELETE by id - delete a task
// DELETE - Delete ALL tasks
// POST - Create a task
// PATCH - mark as complete
// GET - Get by filter/query  (get only not completed tasks, get only complete tasks, get only overdue tasks)
// for filtering/query - can either use separate endpoint OR params string query (http://localhost:3000/tasks?filter=overdue)
// find({task.date < date.now})

// We are not doing the below - but this is what you would do if you incorporated auth/users in your project
// GET by userID (logged in user) - Get the tasks that are created by the logged in user

// http://localhost:3000/tasks/
// GET ALL TASKS
router.get("/", async (req, res) => {
  // must be async when querying DB
  try {
    const tasks = await toDoModel.find().sort({ isCompleted: 1, dueDate: 1 });
    // for .sort() - '1' is for sort by ascending (low-high, oldest to newest, false (0) to true (1)) | '-1' is descending order

    if (!tasks) {
      return res.status(500).json({ error: "Get All Tasks Failed" });
    }
    res.status(200).json({ data: tasks });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

//http://localhost:3000/tasks/create
router.post("/create", async (req, res) => {
  // destructuring incoming data
  const { title, description, dueDate, startDate, location, isCompleted } =
    req.body;

  console.log("req.body:", req.body);

  // validating mandatory/required inputs
  if (!title || !description || !dueDate) {
    return res
      .status(400)
      .json({ error: "Title, Description & DueDate are all required" });
  }

  const toDoId = v4();
  try {
    const newTask = {
      id: toDoId,
      title: title,
      description: description,
      dueDate: dueDate,
      startDate: startDate ? startDate : undefined,
      location: location ? location : null,
      isCompleted: isCompleted ? true : false,
    };

    const createTask = await toDoModel.create(newTask);
    console.log("await createTask", createTask);
    if (!createTask) {
      return res
        .status(500)
        .json({ error: "Server Error during task creation" });
    }
    res
      .status(201)
      .json({ message: "Task created succesfully", data: createTask });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: `Post Catch Block Error: ${error}` });
  }
});

// UPDATE TASK
router.put("/edit/:id", async (req, res) => {
  const id = req.params.id;
  const { title, description, dueDate, startDate, location, isCompleted } =
    req.body;
  location: "null";
  if (!title || !description || !dueDate) {
    return res
      .status(400)
      .json({ error: "Title, Description & DueDate are all required" });
  }
  try {
    const existingTask = await toDoModel.findOne({ id: id });
    if (!existingTask) {
      return res
        .status(404)
        .json({ error: `Task with id: ${id} does not exist` });
    }
    const task = {
      id: id,
      title: title,
      description: description,
      dueDate: dueDate,
      startDate: startDate ? startDate : existingTask.startDate,
      location: location ? location : existingTask.location,
      isCompleted:
        isCompleted !== undefined ? isCompleted : existingTask.isCompleted,
    };
    const updateTask = await toDoModel.findOneAndUpdate({ id: id }, task, {
      returnDocument: "after",
    });
    console.log("updateTask:", updateTask);
    if (!updateTask) {
      return res
        .status(500)
        .json({ error: "Error occured during task update" });
    }
    res.status(200).json({
      message: `Task with id: ${id} updated successfully`,
      data: updateTask,
    });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

// MARK AS COMPLETE
router.patch("/completed/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const completedTask = await toDoModel.findOneAndUpdate(
      { id: id },
      { isCompleted: true },
      { returnDocument: "after" },
    );
    console.log("completedTask:", completedTask);
    if (!completedTask) {
      return res.status(404).json({
        error: `Task with id: ${id} does not exist - if the error persists, contact administrators (ERR: 0403489)`,
      });
    }
    res.status(200).json({
      message: `Task with id: ${id} marked as completed`,
      data: completedTask,
    });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

// DELETE ALL
router.delete("/delete/all", async (req, res) => {
  try {
    const deleteAll = await toDoModel.deleteMany();
    console.log(deleteAll);
    if (!deleteAll) {
      return res
        .status(500)
        .json({ error: "Error occured during delete all function" });
    } else if (deleteAll.deletedCount === 0) {
      return res.status(400).json({ error: "No tasks to delete" });
    }
    res.status(200).json({
      message: `${deleteAll.deletedCount} Tasks Deleted Successfully`,
    });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

// DELETE BY ID
router.delete("/delete/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const deleteTask = await toDoModel.findOneAndDelete({ id: id });
    if (!deleteTask) {
      return res
        .status(404)
        .json({ error: `Task with ID: ${id} does not exist.` });
    }
    res
      .status(200)
      .json({ message: `Task with ID: ${id} deleted successfully` });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

router.get("/get", async (req, res) => {
  const { filter } = req.query;
  console.log("filter:", filter);
  if (!filter) {
    return res
      .status(400)
      .json({ error: "A filter query is required for this endpoint" });
  }
  const validFilters = ["overdue", "notcompleted"];
  if (!validFilters.includes(filter.toLowerCase())) {
    return res.status(400).json({
      error: `Invalid filter - Valid options are: ${validFilters.join(", ")}`,
    });
  }
  let taskFilter = {};
  if (filter === "overdue") {
    taskFilter = {
      dueDate: { $lt: new Date() },
      isCompleted: false,
    };
  } else {
    taskFilter = {
      isCompleted: false,
    };
  }
  try {
    const filteredTasks = await toDoModel.find(taskFilter).sort({ dueDate: 1 });
    res.status(200).json({ data: filteredTasks });
  } catch (error) {
    res.status(500).json({ error: `${error}` });
  }
});

export default router;
