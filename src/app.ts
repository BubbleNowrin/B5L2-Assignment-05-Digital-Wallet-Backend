import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import apiRoutes from "./routes/router";

dotenv.config();

const app = express();

// middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Digital Wallet API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/v1/auth",
      wallets: "/api/v1/wallets",
      transactions: "/api/v1/transactions",
      users: "/api/v1/users",
   
    },
    timestamp: new Date().toISOString(),
  });
});


// API routes with versioning
app.use("/api/v1", apiRoutes);

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

export default app;
