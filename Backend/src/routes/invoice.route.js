import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { createInvoice, getInvoices, updateInvoiceStatus } from "../controllers/invoice.controller.js";

const router = Router();

router.route("/").post(verifyToken, authorizeRoles("distributor"), createInvoice);
router.route("/").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getInvoices);
router.route("/:id/status").put(verifyToken, authorizeRoles("distributor"), updateInvoiceStatus);

export default router;
