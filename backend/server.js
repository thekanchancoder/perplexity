import dns from "node:dns/promises";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";


// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;



// Connect to Database and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to start server due to DB connection error:", err);
    });

