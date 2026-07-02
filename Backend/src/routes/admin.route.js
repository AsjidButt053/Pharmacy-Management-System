import { Router } from "express";
import { blockUser, getReports } from "../controllers/admin.controller.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/block/:id").put(verifyToken, authorizeRoles("admin"), blockUser);
router.route("/reports").get(verifyToken, authorizeRoles("admin"), getReports);

export default router;