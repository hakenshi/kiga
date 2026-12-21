import { Angry, BatteryFull, Frown, Laugh, Meh, Signal, Smile, X } from "lucide-react";
import { Mesh, SRGBColorSpace, Texture, type Object3D } from "three";

export interface EditorProps {
  text?: string;
  initial?: string;
  time?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  background?: string;
  foreground?: string;
  primary?: string;
  primaryForeground?: string;
}

/** Uma URL de imagem ou os dados do editor. */
export type PhoneScreen = string | EditorProps;

export const DEFAULT_NOTE_TEXT =
  "Minha voz tremeu um pouco na reunião, mas dessa vez eu falei.";

export default function Editor({ screen = {} }: { screen?: PhoneScreen }) {
  const {
    text = DEFAULT_NOTE_TEXT,
    initial = "M",
    time = "16:46",
    mood = 4,
    background = "#0e0e10",
    foreground = "#fafafa",
    primary = "#fafafa",
    primaryForeground = "#18181b",
  } = typeof screen === "string" ? {} : screen;
  const row = { display: "flex", alignItems: "center", gap: 4 };
  const active = { background: primary, color: primaryForeground };
  const line = `1px solid color-mix(in srgb, ${foreground} 12%, transparent)`;

  return (
    <svg data-screen="" width="900" height="1954" viewBox="0 0 450 977" aria-hidden="true">
      <foreignObject width="450" height="977">
        <div
          style={{ background, color: foreground, height: "100%", font: "14px Arial, sans-serif" }}
        >
          <div style={{ ...row, height: 40, padding: "0 44px", fontWeight: 600, opacity: 0.7 }}>
            <span style={{ marginRight: "auto" }}>{time}</span>5G
            <Signal size={16} />
            <BatteryFull size={17} />
          </div>
          <div
            style={{
              ...row,
              justifyContent: "space-between",
              padding: "5px 16px",
              borderBottom: line,
              background: `color-mix(in srgb, ${foreground} 5%, transparent)`,
            }}
          >
            <X />
            <b style={{ ...active, padding: "14px 22px", borderRadius: 12 }}>Salvar</b>
          </div>
          <div style={{ ...row, padding: "12px 14px", borderBottom: line }}>
            <span style={{ marginRight: "auto", opacity: 0.7 }}>Como você está?</span>
            {[Angry, Frown, Meh, Smile, Laugh].map((Face, i) => (
              <Face
                key={i}
                size={19}
                style={{
                  padding: 8,
                  borderRadius: "50%",
                  ...(mood === i + 1
                    ? active
                    : { background: `color-mix(in srgb, ${foreground} 10%, transparent)` }),
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", gap: 16, padding: "20px 26px 0 15px" }}>
            <b
              style={{
                ...active,
                minWidth: 46,
                height: 46,
                borderRadius: "50%",
                fontSize: 18,
                display: "grid",
                placeItems: "center",
              }}
            >
              {initial}
            </b>
            <div
              data-note=""
              style={{
                paddingTop: 14,
                font: "17.5px/24px Arial, sans-serif",
                whiteSpace: "pre-wrap",
              }}
            >
              {text}
            </div>
          </div>
        </div>
      </foreignObject>
    </svg>
  );
}

export interface ScreenFrame {
  text?: string;
  progress?: number;
  opacity?: number;
  offsetY?: number;
}

export function bindScreen(
  model: Object3D,
  canvas: HTMLCanvasElement,
  render: () => void,
  index = 0,
) {
  const mesh = model.getObjectByName("Screen");
  if (!(mesh instanceof Mesh)) throw new Error("O celular não possui a malha Screen.");
  const texture = new Texture();
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  mesh.material = mesh.material.clone();
  mesh.material.map = texture;
  const source = canvas.querySelectorAll<SVGSVGElement>("svg[data-screen]")[index];
  const sourceNote = source.querySelector("[data-note]")!;
  let lastKey = "";
  let lastScreen: PhoneScreen | undefined;
  let busy = false;
  let queuedUrl: string | null = null;
  let textureSize = { width: 0, height: 0 };

  function load(url: string) {
    if (busy) {
      queuedUrl = url;
      return;
    }
    busy = true;
    const image = new Image();
    image.crossOrigin = "anonymous";
    const done = () => {
      busy = false;
      if (queuedUrl) {
        const next = queuedUrl;
        queuedUrl = null;
        load(next);
      }
    };
    image.onload = () => {
      if (
        textureSize.width > 0 &&
        (textureSize.width !== image.width || textureSize.height !== image.height)
      ) {
        texture.dispose();
      }
      textureSize = { width: image.width, height: image.height };
      texture.image = image;
      texture.needsUpdate = true;
      render();
      done();
    };
    image.onerror = done;
    image.src = url;
  }

  return (screen?: PhoneScreen, frame?: ScreenFrame) => {
    if (typeof screen === "string") {
      if (screen === lastScreen) return;
      lastScreen = screen;
      lastKey = screen;
      load(screen);
      return;
    }

    const rawText = frame?.text ?? sourceNote.textContent ?? "";
    const chars = Array.from(rawText);
    const progress = frame?.progress ?? 1;
    const length = Math.floor(chars.length * progress);
    const opacity = Math.round((frame?.opacity ?? 1) * 100) / 100;
    const offsetY = Math.round((frame?.offsetY ?? 0) * 10) / 10;
    const key = `${rawText}|${length}|${progress < 1 ? 1 : 0}|${opacity}|${offsetY}`;

    if (screen === lastScreen && key === lastKey) return;
    lastScreen = screen;
    lastKey = key;

    const svg = source.cloneNode(true) as SVGSVGElement;
    const note = svg.querySelector<HTMLElement>("[data-note]")!;
    note.textContent = progress < 1 ? chars.slice(0, length).join("") + "▏" : rawText;
    note.style.opacity = String(opacity);
    note.style.transform = `translateY(${offsetY}px)`;

    const url =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    load(url);
  };
}
