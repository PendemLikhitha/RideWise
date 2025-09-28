    // import express from "express";
    // import mongoose from "mongoose";
    // import cors from "cors";
    // import dotenv from "dotenv";
    // import authRoutes from "./routes/authRoutes.js";
    // import rideRoutes from "./routes/rideRoutes.js";

    // dotenv.config();

    // const app = express();
    // app.use(express.json());
    // app.use(cors());

    // const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ridewise";
    // const PORT = process.env.PORT || 5000;

    // mongoose.connect(MONGO_URI, { })
    //   .then(() => console.log("✅ MongoDB connected"))
    //   .catch(err => console.error("MongoDB error:", err.message));

    // app.get("/", (req, res) => res.send("RideWise Backend OK"));
    // app.use("/api/auth", authRoutes);
    // app.use("/api/rides", rideRoutes);

    // app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
    import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import rideRoutes from "./routes/rideRoutes.js";
import { authMiddleware } from "./middleware/authMiddleware.js";  // ✅ import

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ridewise";
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGO_URI, {})
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err.message));

app.get("/", (req, res) => res.send("RideWise Backend OK"));

// Public routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/rides", authMiddleware, rideRoutes);  // ✅ secure rides

app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
