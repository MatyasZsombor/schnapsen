import { listen } from "colyseus";
import app from "./app.config.js";

// Listens on PORT, or 2567 by default.
void listen(app);
