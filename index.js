const express = require("express");
const fs = require("fs");
const mongoose = require("mongoose");

const app = express();
const PORT = 8000;

// connect to MongoDB
// mongoose.connect("mongodb://127.0.0.1:27017/node-learning");

const dbStart = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/node-learning"); // returns a promise
    console.log("Connected to MongoDB successfully");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
};

dbStart();

//create a schema for the data which is basically the structure of the data
const user = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    jobTitle: {
      type: String,
    },
    gender: {
      type: String,
    },
  },
  { timestamps: true }
);

//create a model from the schema
// a model is a class that we can use to create and read documents from the collection
const User = mongoose.model("User", user);

// Middleware to parse raw JSON data
app.use(express.json());
// middleware to parse JSON data when sent as x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

// sample Middleware can be used to log the request or modify the request object
app.use((req, res, next) => {
  console.log("hello from middleware 1");
  //res.json({ msg: "hello from middleware 1" });
  next();
});

app.use((req, res, next) => {
  console.log("hello from middleware 2");
  //res.end("hey");
  next();
});

// Middle to log request details
app.use((req, res, next) => {
  console.log("hello from middleware 3");
  console.log(`${req.method} ${req.originalUrl}`);
  console.log("params", req.params);
  console.log("query", req.query);
  console.log("body", req.body);
  next();
});

// define the routes here

// app.get("/api/users", (req, res) => {
//   console.log("Requested URL:", req.url);
//   console.log("Method:", req.method);
//   console.log("Route params:", req.params);
//   console.log("Query params:", req.query);
//   console.log("Headers:", req.headers);
//   return res.json(users);
// });

app.get("/users", async (req, res) => {
  const allDBUsers = await User.find({});
  console.log(allDBUsers);
  const html = `<ul>
  ${allDBUsers
    .map((Users) => {
      return `<li>${Users.firstName} - ${Users.email}</li>`;
    })
    .join("")} 
  </ul>`;
  res.send(html);
});

app
  .route("/api/users")
  .get(async (req, res) => {
    console.log("Requested URL:", req.url);
    console.log("Method:", req.method);
    console.log("Route params:", req.params);
    console.log("Query params:", req.query);
    console.log("Headers:", req.headers);
    const allDBUsers = await User.find({}); // to list all the users in the DB
    console.log(allDBUsers);
    return res.json(allDBUsers);
  })
  .post(async (req, res) => {
    console.log("Requested URL:", req.url);
    console.log("Method:", req.method);
    console.log("Route params:", req.params);
    console.log("Query params:", req.query);
    console.log("Headers:", req.headers);
    const body = req.body;
    console.log(body);
    const resultData = await User.create({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      gender: body.gender,
      jobTitle: body.jobTitle,
    });
    console.log(resultData);
    return res.json({
      status: "User created successfully",
      user: resultData,
    });
  });

app
  .route("/api/users/:id") // dynamic path parameter
  .get(async (req, res) => {
    //console.log(req);
    const id = req.params.id;
    console.log(id);
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ status: "User not found" });
    }
    return res.json(user);
  })
  .put(async (req, res) => {
    const id = req.params.id;
    console.log(id);
    const updatedUser = await User.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!user) {
      return res.status(404).json({ status: "User not found" });
    }

    return res.json({ status: "User updated successfully", user: updatedUser });
  })

  .delete(async (req, res) => {
    const id = req.params.id;
    console.log(id);
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ status: "User not found" });
    }
    return res.json({ status: "User deleted successfully", user: user });
  });

// app.get("/api/users/:id", (req, res) => {
//   //console.log(req);
//   const id = Number(req.params.id);
//   console.log(id);
//   const user = users.find((user) => {
//     return user.id === id;
//   });
//   return res.json(user);
// });

// app.post("/api/users", (req, res) => {
//   // create new user
//   return res.json({ status: "pending" });
// });

// to start the server on port use listen method
app.listen(PORT, () => {
  console.log(`server started at port ${PORT}`);
});
