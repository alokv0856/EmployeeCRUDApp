const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

/* ==============================
   MongoDB Connection
============================== */

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("Connected to MongoDB"))
.catch((err) => console.log("MongoDB Connection Error:", err));

/* ==============================
   Employee Schema
============================== */

const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    unique: true
  },
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true,
    enum: ["HR", "IT", "Finance", "Marketing"]
  },
  designation: {
    type: String,
    required: true
  },
  salary: {
    type: Number,
    required: true,
    min: 0
  },
  dateOfJoining: {
    type: Date,
    required: true
  },
  employmentType: {
    type: String,
    required: true,
    enum: ["Full-time", "Part-time", "Contract"]
  },
  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  }
}, { timestamps: true });

/* Auto-generate Employee ID */
employeeSchema.pre("save", function () {
  if (!this.employeeId) {
    this.employeeId = "EMP" + Date.now();
  }
});


const Employee = mongoose.model("Employee", employeeSchema);

/* ==============================
   ROUTES
============================== */

/* Create Employee */
app.post("/employees", async (req, res, next) => {
  try {
    const employee = new Employee(req.body);
    await employee.save();
    res.status(201).json(employee);
  } catch (error) {
    next(error);
  }
});

/* Get All Employees */
app.get("/employees", async (req, res, next) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        next(error);
    }
});

app.get("/employees/search", async (req, res, next) => {
  try {
    const { name, department } = req.query;

    const query = {};

    if (name) {
      query.fullName = { $regex: name, $options: "i" };
    }

    if (department) {
      query.department = department;
    }

    const employees = await Employee.find(query);

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
});
/* Get Employee By ID */
app.get("/employees/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
});

/* Update Employee */
app.put("/employees/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
});

/* Delete Employee */
app.delete("/employees/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    next(error);
  }
});

/* Search Employee by Name or Department */

/* ==============================
   Global Error Handler
============================== */

app.use((error, req, res, next) => {

  if (error.code === 11000) {
    return res.status(400).json({
      message: "Duplicate field value",
      field: Object.keys(error.keyValue)
    });
  }

  res.status(500).json({
    message: "Internal Server Error",
    error: error.message
  });
});

/* ==============================
   Start Server
============================== */

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
