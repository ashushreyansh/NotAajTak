import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import AskNews from "./AskNews.jsx";
import Briefing from "./Briefing.jsx";
import "./style.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <AskNews />
    <Briefing />
  </>,
);
