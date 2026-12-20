import { render } from "preact";
import { App } from "./App";
import { startRouter } from "./lib/router";
import { startTheme } from "./lib/theme";
import "./styles/app.css";

const root = document.getElementById("app");
if (!root) throw new Error("Missing #app element");

startTheme();
startRouter();
render(<App />, root);
