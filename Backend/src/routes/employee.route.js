import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { addEmployee, getEmployees, deleteEmployee, assignTask, updateTaskStatus, getEmployeeProfile } from "../controllers/employee.controller.js";

const router = Router();

// Employee self profile
router.route("/me").get(verifyToken, authorizeRoles("employee"), getEmployeeProfile);

// Distributor routes
router.route("/").post(verifyToken, authorizeRoles("distributor"), addEmployee);
router.route("/").get(verifyToken, authorizeRoles("distributor"), getEmployees);
router.route("/:id").delete(verifyToken, authorizeRoles("distributor"), deleteEmployee);
router.route("/:id/tasks").post(verifyToken, authorizeRoles("distributor"), assignTask);
router.route("/:id/tasks/:taskId").put(verifyToken, authorizeRoles("distributor", "employee"), updateTaskStatus);

export default router;
