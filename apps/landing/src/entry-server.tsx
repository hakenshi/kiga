import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import HomePage from "@/home-page";

export const html = renderToString(
  <StrictMode>
    <HomePage />
  </StrictMode>,
);
