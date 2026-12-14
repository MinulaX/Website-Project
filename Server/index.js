import express from "express"; // ESmodules - This import statement allows us to use the inbuilt express functions
import cors from "cors";
import mongoose from "mongoose";
// environmental variables
import "dotenv/config";
import toDoRoutes from "./routes/toDoRoutes.js";

// const express = require('express'); // commonJS

// This is initialising express functionality - accessing the functionality can now be via 'app'
const app = express();

// MIDDLEWARE - something that runs/executes prior to the endpoints executing
// Two types of middleware:
// 1. Express specific

app.use(cors({ origin: "https://todoapp-frontend-6g63.onrender.com" })); // CORS middleware - Cross Origin Resource Sharing - * is a wildcard (all)
app.use(express.json()); // allows the server to read incoming JSON

// 2. Custom functions
// logging each endpoint request with endpoint method and time/date
app.use((req, res, next) => {
  console.log(
    `Method: ${req.method} | Date/Time: ${new Date().toLocaleString()}`,
  );
  next();
});

// this is a standalone function which can be called on individual routes instead of globally using app.use....
function logger(req, res, next) {
  console.log(
    `Method: ${req.method} | Date/Time: ${new Date().toLocaleString()}`,
  );
  if (req.method === "GET") {
    // can do validation checks inside middleware - and return a response based on the validation (instead of next())
    return res.status(401).send("unauthorised");
  }
  next();
}

// example of auth check (if auth functionality/framework such as AuthJS was setup)
function auth(req, res, next) {
  const token = req.header.token;
  if (!token)
    return res.status(401).send("no auth token in header of API call");
  const checkToken = checkTkn(token);
  if (checkToken === "invalid") return res.status(401).send("token invalid");
  next();
}

const PORT = process.env.PORT || "3000";

// routes
app.use("/tasks", toDoRoutes);

// BASE URL - http://localhost:3000

// ENDPOINT
// GET endpoint - first input is the route of the endpoint - then callback function
// callback() takes in three params/args - 1. Request (req) 2. Response (res) 3. next()
// For vast majority of endpoints - we only use req & res.
// app.get("/", (req, res) => {
//   res.send("Hello World");
//   if (user.userRole === "staff") {
//     //Get ALL
//   } else if (user.userRole === "student") {
//     // Get all by studentID
//   }
// });

// this endpoint is accessed via "baseurl/hello"
app.get("/hello", (req, res) => {
  res.send("Hello back to you!");
});

// app.listen spins up the server - first input is port number followed by a callback function.
// app.listen("3000", () => {
//   console.log("SERVER IS RUNNING!!");
// });
//
//

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username & Password are required" });
  }
  if (username.toLowerCase().trim() !== "admin" || password !== "12345") {
    return res
      .status(401)
      .json({ error: "Username or Password are incorrect, please try again" });
  }
  return res.status(200).json({ message: "/app", code: "54321" });
});

app.post("/subscribe", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "Name and Email are required" });
  }
  console.log(
    `User '${name}' has subscribed to the EQC newsletter using email '${email}'`,
  );
  return res.status(200).json({ name: name, email: email });
});

mongoose
  .connect(process.env.DBString, { dbName: "ToDoApp" })
  .then(() => {
    console.log("DB Connected");
    app.listen(PORT, () => {
      console.log(`Server is running on PORT: ${PORT}`);
    });
  })
  .catch((error) => {
    console.log(`Error connecting to DB: ${error}`);
  });
