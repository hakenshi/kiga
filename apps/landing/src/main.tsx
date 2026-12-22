import "@kiga/ui/fonts.css";
import "@kiga/ui/globals.css";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import HomePage from "@/home-page";
import LandingTheme from "./sections/landing-theme";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const root = document.getElementById("root")!;
const page = (
  <StrictMode>
    <LandingTheme>
      <HomePage />
    </LandingTheme>
  </StrictMode>
);

if (import.meta.env.PROD) hydrateRoot(root, page);
else createRoot(root).render(page);
