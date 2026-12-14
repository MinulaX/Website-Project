import mongoose from "mongoose";

const toDoSchema = mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: String,
  startDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  isCompleted: { type: Boolean, default: false },
  //   userID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, - this is an example of
  // connecting/relationship between two difference schemas.
});

const toDoModel = mongoose.model("tasks", toDoSchema);

export default toDoModel;

// trim: true/false
// lowercase: true;
// default: "";

// Potential schema for to do tasks
// - startDate
// - location
// - dueDate
// - duration
// - participants
// - description
// - title
// - isCompleted
