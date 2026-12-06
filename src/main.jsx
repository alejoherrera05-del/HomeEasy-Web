import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import "./styles/base.css";
import "./styles/approved-foundation.css";
import "./hero/heroScene.css";
import "./styles/approved-experience.css";
import "./styles/recommender.css";
import "./styles/catalog.css";
import "./styles/catalog-3d.css";
import "./styles/wallpaper.css";
import "./styles/service.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
