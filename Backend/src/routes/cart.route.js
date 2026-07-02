import { Router } from "express";
import { getCart, addToCart, removeFromCart, clearCart } from "../controllers/cart.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

// All cart routes require pharmacy role
router.use(verifyToken, authorizeRoles("pharmacy"));

router.get("/", getCart);
router.post("/add", addToCart);
router.delete("/item/:medicineId", removeFromCart);
router.delete("/clear", clearCart);

export default router;
