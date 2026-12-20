import { render } from "preact";
import { App } from "./App";
import { startRouter } from "./lib/router";
import { startStorage } from "./lib/storage";
import "./styles/app.css";

const root = document.getElementById("app");
if (!root) throw new Error("Missing #app element");

startRouter();
render(<App />, root);

// After the first paint: ask to keep data, and open the database (Dexie loads as its own chunk).
void startStorage().catch((err: unknown) => console.error("Storage setup failed", err));
