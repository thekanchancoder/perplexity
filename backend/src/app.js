import express from "express";

import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";

const app = express();

// Basic middleware configuration


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Base health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy and running!"
    });
});


app.use("/api/auth", authRouter);

export default app;

