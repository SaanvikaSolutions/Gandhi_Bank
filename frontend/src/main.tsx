  // @ts-ignore: Ignore missing type declarations for react-dom/client
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import { applySavedTextSize } from "./app/components/common/TextSizeControl";
  import "./styles/index.css";

  applySavedTextSize();

  createRoot(document.getElementById("root")!).render(<App />);
  
