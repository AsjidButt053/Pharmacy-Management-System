import { Router } from "express";
import { addBatch, getBatchesByMedicine, getBatch, updateBatch, deactivateBatch } from "../controllers/medicineBatch.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(verifyToken, authorizeRoles("admin", "distributor"), addBatch);
router.route("/medicine/:medicineId").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getBatchesByMedicine);
router.route("/:id").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getBatch);
router.route("/:id").put(verifyToken, authorizeRoles("admin", "distributor"), updateBatch);
router.route("/:id/deactivate").put(verifyToken, authorizeRoles("admin", "distributor"), deactivateBatch);

export default router;