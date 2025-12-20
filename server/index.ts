import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { registerRoutes } from "./routes";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const allowedOrigins = process.env.NODE_ENV === "production" 
  ? [process.env.FRONTEND_URL || ""]
  : ["http://localhost:5000", "http://localhost:5173", "http://0.0.0.0:5000", "http://127.0.0.1:5000"];

app.use(cors({
  origin: (origin, callback) => {
    if (process.env.NODE_ENV !== "production") {
      callback(null, true);
    } else if (!origin || allowedOrigins.some(allowed => origin.startsWith(allowed.split(':').slice(0, 2).join(':')))) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function main() {
  const server = await registerRoutes(app);

  if (process.env.NODE_ENV === "production") {
    const distPath = path.join(__dirname, "../dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (!req.path.startsWith("/api") && !req.path.startsWith("/ws")) {
        res.sendFile(path.join(distPath, "index.html"));
      } else {
        next();
      }
    });
  }

  const PORT = process.env.NODE_ENV === "production" ? 5000 : Number(process.env.PORT) || 3001;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

main().catch(console.error);
