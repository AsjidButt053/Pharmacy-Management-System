import { Router } from "express";
import { getSystemStats, getTopMedicines } from "../controllers/analytics.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyToken, authorizeRoles("admin"));

router.get("/stats", getSystemStats);
router.get("/top-medicines", getTopMedicines);

export default router;
