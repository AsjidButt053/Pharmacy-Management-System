import { Employee } from "../models/employee.model.js";
import { User } from "../models/user.model.js";
import { Distributor } from "../models/distributor.model.js";

const getEmployeeProfile = async (req, res) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id })
            .populate("distributorId", "companyName address contactNumber");
            
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });
        
        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const addEmployee = async (req, res) => {
    try {
        const { name, email, phone, position } = req.body;
        
        const distributor = await Distributor.findOne({ userId: req.user._id });
        if (!distributor) return res.status(404).json({ message: "Distributor not found" });

        // Check if user email exists
        const emailLower = email.toLowerCase();
        const existingUser = await User.findOne({ email: emailLower });
        if (existingUser) {
            return res.status(400).json({ 
                message: `Email already registered as ${existingUser.role}` 
            });
        }

        // Auto-create user so they can login
        const user = await User.create({
            username: name.split(' ').join('').toLowerCase() + Math.floor(Math.random()*1000),
            email: emailLower,
            password: "password123", // Default password
            role: "employee",
            status: "active"
        });

        const employee = await Employee.create({
            distributorId: distributor._id,
            userId: user._id,
            name,
            phone,
            position,
            tasks: []
        });

        res.status(201).json({ employee, user });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const getEmployees = async (req, res) => {
    try {
        const distributor = await Distributor.findOne({ userId: req.user._id });
        if (!distributor) return res.status(404).json({ message: "Distributor not found" });

        const employees = await Employee.find({ distributorId: distributor._id }).populate("userId", "email status");
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const assignTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, dueDate } = req.body;

        const employee = await Employee.findById(id);
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        employee.tasks.push({ title, dueDate });
        await employee.save();

        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { id, taskId } = req.params;
        const { status } = req.body;

        const employee = await Employee.findById(id);
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        const task = employee.tasks.id(taskId);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.status = status;
        await employee.save();

        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) return res.status(404).json({ message: "Employee not found" });
        await User.findByIdAndDelete(employee.userId);
        res.status(200).json({ message: "Employee removed successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export {
    addEmployee,
    getEmployees,
    getEmployeeProfile,
    assignTask,
    updateTaskStatus,
    deleteEmployee
};
