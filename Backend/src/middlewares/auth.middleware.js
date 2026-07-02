import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

export const verifyToken = async (req, res, next) => {
    try {
        // get token from header
        const token = req.headers.authorization?.split(" ")[1]; // "Bearer <token>"

        if (!token) {
            return res.status(401).json({ message: "Unauthorized, no token provided" });
        }

        // verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // find user from token
        const user = await User.findById(decoded._id).select("-password");

        if (!user) {
            return res.status(401).json({ message: "Unauthorized, user not found" });
        }

        if (user.status === "pending") {
            return res.status(403).json({ message: "Account pending approval" });
        }

        if (user.status === "blocked") {
            return res.status(403).json({ message: "Account has been blocked" });
        }

        // attach user to request
        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({ message: "Unauthorized, invalid token" });
    }
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied, required role: ${roles.join(" or ")}`
            });
        }
        next();
    };
};