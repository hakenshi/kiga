import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import HomePage from "@/home-page";
import LandingTheme from "./sections/landing-theme";

export const html = renderToString(
  <StrictMode>
    <LandingTheme>
      <HomePage />
    </LandingTheme>
  </StrictMode>,
);
