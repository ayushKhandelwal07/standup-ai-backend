import "dotenv/config";
import express from "express";
import cors from "cors";
import "./Database/db";
import { authRoutes, standupRoutes, teamRoutes } from "./routes";
import dotenv from 'dotenv';
dotenv.config({ path: "./.env" });


const app = express();

// CORS configuration
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

// Health check route
app.get("/health", (req, res) => {
  res.json({
    status: "running",
    uptime: process.uptime(),
    timestamp: Date.now(),
    cur_date: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/standups", standupRoutes);
app.use("/api/teams", teamRoutes);

app.listen(3000, () => {
  console.log("Server is running on PORT 3000");
}); 