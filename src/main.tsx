import { getCurrentWindow } from "@tauri-apps/api/window";
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app";
import { WidgetApp } from "./widget/widget-app";

// Both windows load this page; the quick timer widget's window has its own label (ADR 0025).
const isWidget = getCurrentWindow().label === "widget";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>{isWidget ? <WidgetApp /> : <App />}</React.StrictMode>,
);
