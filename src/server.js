
const express = require("express");

const {
  getTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
} = require("./tasks");

const app = express();

app.use(express.json());

const VALID_STATUSES = ["To Do", "In Progress", "Done"];

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "Passed",
    message: "Task Manager API is running",
  });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
  res.json(getTasks());
});

// Get task by ID
app.get("/api/tasks/:id", (req, res) => {
  const task = getTaskById(req.params.id);

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  res.json(task);
});

// Create a new task
app.post("/api/tasks", (req, res) => {
  const { title, description, status } = req.body;

  // Validate title
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      message: "Title is required and must be a non-empty string",
    });
  }

  // Validate status if provided
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      message: "Invalid status. Allowed values: To Do, In Progress, Done",
    });
  }

  const task = addTask(title.trim(), description || "");

  if (status !== undefined) {
    task.status = status;
  }

  return res.status(201).json(task);
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
  const { title, description, status } = req.body;

  // Validate title if provided
  if (
    title !== undefined &&
    (typeof title !== "string" || !title.trim())
  ) {
    return res.status(400).json({
      message: "Title must be a non-empty string",
    });
  }

  // Validate status if provided
  if (
    status !== undefined &&
    !VALID_STATUSES.includes(status)
  ) {
    return res.status(400).json({
      message: "Invalid status. Allowed values: To Do, In Progress, Done",
    });
  }

  const task = updateTask(req.params.id, {
    ...req.body,
    title: title !== undefined ? title.trim() : undefined,
  });

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  return res.json(task);
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  const deleted = deleteTask(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  return res.json({
    message: "Task deleted successfully",
  });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Task Manager API running on port ${PORT}`);
});
