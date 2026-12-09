import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/authRoutes.js";
import venueRoutes from "./src/routes/venueRoutes.js";
import termsRoutes from "./src/routes/termsRoutes.js";
import { initDb } from "./src/config/initDb.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => res.send("Sajilobihe Wedding Event Management API"));
app.get("/api/health", (req, res) => res.json({ status: "OK", message: "Server is healthy" }));
app.use("/api/auth", authRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/terms", termsRoutes);

initDb().then(() => {
  app.listen(PORT, () => console.log(`Server started on ${PORT}`));
});
