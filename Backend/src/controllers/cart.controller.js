import { Cart } from "../models/cart.model.js";
import { Pharmacy } from "../models/pharmacy.model.js";
import { Medicine } from "../models/medicine.model.js";

/** Get cart for logged-in pharmacy */
const getCart = async (req, res) => {
    try {
        const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
        if (!pharmacy) return res.status(404).json({ message: "Pharmacy profile not found" });

        let cart = await Cart.findOne({ pharmacyId: pharmacy._id })
            .populate("items.medicineId", "name genericName category")
            .populate("items.distributorId", "companyName contactNumber");

        if (!cart) {
            cart = { pharmacyId: pharmacy._id, items: [], totalAmount: 0 };
        }

        const totalAmount = (cart.items || []).reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0
        );

        res.status(200).json({ cart, totalAmount });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/** Add or update item in cart */
const addToCart = async (req, res) => {
    try {
        const { medicineId, batchId, medicineName, quantity, unitPrice, distributorId } = req.body;

        if (!medicineId || !medicineName || !quantity || !unitPrice || !distributorId) {
            return res.status(400).json({ message: "All cart item fields are required" });
        }

        const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
        if (!pharmacy) return res.status(404).json({ message: "Pharmacy profile not found" });

        let cart = await Cart.findOne({ pharmacyId: pharmacy._id });

        if (!cart) {
            cart = new Cart({ pharmacyId: pharmacy._id, items: [] });
        }

        // Check if item already exists
        const existingIdx = cart.items.findIndex(
            (item) => item.medicineId.toString() === medicineId
        );

        if (existingIdx > -1) {
            cart.items[existingIdx].quantity = quantity;
            cart.items[existingIdx].unitPrice = unitPrice;
        } else {
            cart.items.push({ medicineId, batchId, medicineName, quantity, unitPrice, distributorId });
        }

        await cart.save();
        res.status(200).json({ message: "Cart updated", cart });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/** Remove item from cart */
const removeFromCart = async (req, res) => {
    try {
        const { medicineId } = req.params;
        const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
        if (!pharmacy) return res.status(404).json({ message: "Pharmacy profile not found" });

        const cart = await Cart.findOne({ pharmacyId: pharmacy._id });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        cart.items = cart.items.filter(
            (item) => item.medicineId.toString() !== medicineId
        );
        await cart.save();

        res.status(200).json({ message: "Item removed from cart", cart });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/** Clear entire cart */
const clearCart = async (req, res) => {
    try {
        const pharmacy = await Pharmacy.findOne({ userId: req.user._id });
        if (!pharmacy) return res.status(404).json({ message: "Pharmacy profile not found" });

        await Cart.findOneAndUpdate(
            { pharmacyId: pharmacy._id },
            { items: [] },
            { upsert: true }
        );

        res.status(200).json({ message: "Cart cleared" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export { getCart, addToCart, removeFromCart, clearCart };
