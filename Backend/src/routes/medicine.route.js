import { Router } from "express";
import { addMedicine, getAllMedicines, getMedicine, updateMedicine, deactivateMedicine, searchCommonMedicines } from "../controllers/medicine.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/search").get(verifyToken, searchCommonMedicines);
router.route("/").post(verifyToken, authorizeRoles("distributor", "employee", "admin"), addMedicine);
router.route("/").get(verifyToken, authorizeRoles("distributor", "pharmacy", "employee", "admin"), getAllMedicines);
router.route("/:id").get(verifyToken, authorizeRoles("distributor", "pharmacy", "employee", "admin"), getMedicine);
router.route("/:id").put(verifyToken, authorizeRoles("distributor", "employee", "admin"), updateMedicine);
router.route("/:id").delete(verifyToken, authorizeRoles("distributor", "employee", "admin"), deactivateMedicine);

export default router;