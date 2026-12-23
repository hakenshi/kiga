import {
  Angry,
  BarChart2,
  BatteryFull,
  CornerDownRight,
  Frown,
  Heart,
  Home,
  Laugh,
  Meh,
  MoreVertical,
  Plus,
  RefreshCcw,
  Search,
  Settings,
  Signal,
  SlidersHorizontal,
  Smile,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Mesh, SRGBColorSpace, Texture, type Object3D } from "three";

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface EditorProps {
  text?: string;
  initial?: string;
  time?: string;
  mood?: Mood;
  background?: string;
  foreground?: string;
  primary?: string;
  primaryForeground?: string;
}

export interface FeedPost {
  text: string;
  mood?: Mood;
  author?: string;
  username?: string;
  initial?: string;
  time?: string;
}

export interface FeedScreenProps {
  posts: FeedPost[];
  time?: string;
  background?: string;
  card?: string;
  border?: string;
  foreground?: string;
  mutedForeground?: string;
  primary?: string;
  primaryForeground?: string;
  secondary?: string;
  secondaryForeground?: string;
}

/** Copiados de apps/mobile/src/lib/mood-utils.ts. */
const MOOD_TAGS = {
  1: {
    label: "Muito Mal",
    Icon: Angry,
    background: "#FEF2F2",
    border: "#FECACA",
    color: "#B91C1C",
  },
  2: {
    label: "Mal",
    Icon: Frown,
    background: "#FFF7ED",
    border: "#FED7AA",
    color: "#C2410C",
  },
  3: {
    label: "Neutro",
    Icon: Meh,
    background: "#F4F4F5",
    border: "#E4E4E7",
    color: "#52525B",
  },
  4: {
    label: "Bem",
    Icon: Smile,
    background: "#F0FDF4",
    border: "#BBF7D0",
    color: "#15803D",
  },
  5: {
    label: "Muito Bem",
    Icon: Laugh,
    background: "#ECFDF5",
    border: "#A7F3D0",
    color: "#047857",
  },
};

function MoodTag({ mood }: { mood: Mood }) {
  const { label, Icon, background, border, color } = MOOD_TAGS[mood];

  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 5,
        padding: "4px 10px",
        borderRadius: 999,
        border: `1px solid ${border}`,
        background,
        color,
        fontSize: 12,
        fontWeight: 500,
      }}
    >
      <Icon size={13} />
      {label}
    </span>
  );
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
    <svg
      data-screen=""
      width="900"
      height="1954"
      viewBox="0 0 450 977"
      aria-hidden="true"
    >
      <foreignObject width="450" height="977">
        <div
          style={{
            background,
            color: foreground,
            height: "100%",
            font: "14px Arial, sans-serif",
          }}
        >
          <div
            style={{
              ...row,
              height: 40,
              padding: "0 44px",
              fontWeight: 600,
              opacity: 0.7,
            }}
          >
            <span data-clock="" style={{ marginRight: "auto" }}>
              {time}
            </span>
            5G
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
            <b
              data-save=""
              style={{
                ...active,
                padding: "14px 22px",
                borderRadius: 12,
                display: "inline-block",
                transformOrigin: "center",
              }}
            >
              Salvar
            </b>
          </div>
          <div style={{ ...row, padding: "12px 14px", borderBottom: line }}>
            <span style={{ marginRight: "auto", opacity: 0.7 }}>
              Como você está?
            </span>
            {[Angry, Frown, Meh, Smile, Laugh].map((Face, i) => (
              <Face
                key={i}
                data-mood={i + 1}
                data-selected={mood === i + 1}
                size={19}
                style={{
                  padding: 8,
                  borderRadius: "50%",
                  ...(mood === i + 1
                    ? active
                    : {
                        background: `color-mix(in srgb, ${foreground} 10%, transparent)`,
                      }),
                }}
              />
            ))}
          </div>
          <div
            style={{ display: "flex", gap: 16, padding: "20px 26px 0 15px" }}
          >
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

export function FeedScreen({
  posts,
  time = "16:46",
  background = "#09090B",
  card = "#18181B",
  border = "#27272A",
  foreground = "#FAFAFA",
  mutedForeground = "#A1A1AA",
  primary = "#FAFAFA",
  primaryForeground = "#18181B",
  secondary = "#27272A",
  secondaryForeground = "#FAFAFA",
}: FeedScreenProps) {
  const row = { display: "flex", alignItems: "center", gap: 6 };
  const line = `1px solid ${border}`;

  return (
    <svg
      data-screen=""
      data-feed=""
      width="900"
      height="1954"
      viewBox="0 0 450 977"
      aria-hidden="true"
    >
      <foreignObject width="450" height="977">
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            background,
            color: foreground,
            height: "100%",
            font: "14px Arial, sans-serif",
            overflow: "hidden",
          }}
        >
          {/* Status bar */}
          <div
            style={{
              ...row,
              height: 40,
              padding: "0 36px",
              fontWeight: 600,
              opacity: 0.75,
            }}
          >
            <span style={{ marginRight: "auto" }}>{time}</span>5G
            <Signal size={16} />
            <BatteryFull size={17} />
          </div>

          {/* Header real do Feed (HomeLayout) */}
          <div
            style={{
              ...row,
              gap: 10,
              padding: "10px 14px 12px",
              borderBottom: line,
              background,
            }}
          >
            {/* Logo Kiga */}
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                background: card,
                border: line,
                display: "grid",
                placeItems: "center",
                fontWeight: 900,
                fontSize: 22,
                letterSpacing: "-0.06em",
                flexShrink: 0,
              }}
            >
              k
            </div>

            {/* Input "Procure uma nota..." */}
            <div
              style={{
                ...row,
                flex: 1,
                gap: 8,
                height: 42,
                padding: "0 12px",
                borderRadius: 12,
                border: line,
                background: card,
                color: mutedForeground,
                fontSize: 13.5,
              }}
            >
              <Search size={15} />
              <span>Procure uma nota...</span>
            </div>

            {/* Botão Filtros (primary) */}
            <div
              style={{
                ...row,
                gap: 7,
                height: 42,
                padding: "0 14px",
                borderRadius: 12,
                background: primary,
                color: primaryForeground,
                fontWeight: 600,
                fontSize: 13.5,
                flexShrink: 0,
              }}
            >
              <span>Filtros</span>
              <SlidersHorizontal size={15} />
            </div>
          </div>

          {/* Lista de notas ou EmptyList */}
          <div style={{ flex: 1, overflow: "hidden" }}>
            {posts.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "120px 32px 0",
                  gap: 12,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 999,
                    background: secondary,
                    color: mutedForeground,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Sparkles size={24} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>
                  Seu diário está em branco
                </div>
                <div
                  style={{
                    fontSize: 13.5,
                    lineHeight: "19px",
                    color: mutedForeground,
                    maxWidth: 270,
                  }}
                >
                  Registre como você está se sentindo ou um pensamento que
                  passou pela sua cabeça.
                </div>
              </div>
            ) : (
              <div>
                {posts.slice(0, 5).map((post, index) => (
                  <div
                    key={`${index}-${post.text.slice(0, 24)}`}
                    data-feed-card={index === 0 ? "top" : "rest"}
                    style={{
                      background: card,
                      borderBottom: line,
                      padding: "16px 18px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        ...row,
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
                      <div style={{ ...row, gap: 10 }}>
                        <b
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 999,
                            background: primary,
                            color: primaryForeground,
                            fontSize: 16,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {post.initial ?? "M"}
                        </b>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <div style={{ ...row, gap: 6 }}>
                            <span style={{ fontWeight: 700, fontSize: 15 }}>
                              {post.author ?? "Marina Costa"}
                            </span>
                            <span
                              style={{ fontSize: 13, color: mutedForeground }}
                            >
                              {post.time ?? "Hoje · 16:46"}
                            </span>
                          </div>
                          <span
                            style={{ fontSize: 13, color: mutedForeground }}
                          >
                            @{post.username ?? "marina"}
                          </span>
                        </div>
                      </div>
                      <MoreVertical
                        size={17}
                        style={{ color: mutedForeground, marginTop: 4 }}
                      />
                    </div>

                    <div
                      style={{
                        font: "15.5px/23px Arial, sans-serif",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {post.text}
                    </div>

                    {post.mood && <MoodTag mood={post.mood} />}

                    <div style={{ ...row, gap: 8, paddingTop: 2 }}>
                      {[
                        { icon: CornerDownRight, label: "Continuar" },
                        { icon: RefreshCcw, label: "Revisitar" },
                        { icon: Heart, label: "Guardar" },
                      ].map(({ icon: ActionIcon, label }) => (
                        <span
                          key={label}
                          style={{
                            ...row,
                            gap: 6,
                            padding: "7px 12px",
                            borderRadius: 999,
                            background: secondary,
                            color: secondaryForeground,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          <ActionIcon size={12} />
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Floating Action Button (+) */}
          <div
            style={{
              position: "absolute",
              right: 18,
              bottom: 102,
              width: 52,
              height: 52,
              borderRadius: 999,
              background: primary,
              color: primaryForeground,
              display: "grid",
              placeItems: "center",
            }}
          >
            <Plus size={22} />
          </div>

          {/* Bottom Tab Bar real (Feed | Estatísticas | Configurações | Meu Kiga) */}
          <div
            style={{
              borderTop: line,
              background,
              padding: "10px 8px 18px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                gap: 4,
              }}
            >
              {[
                { icon: Home, label: "Feed", active: true },
                { icon: BarChart2, label: "Estatísticas", active: false },
                { icon: Settings, label: "Configurações", active: false },
                { icon: User, label: "Meu Kiga", active: false },
              ].map(({ icon: TabIcon, label, active }) => (
                <div
                  key={label}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    padding: "8px 4px",
                    borderRadius: 14,
                    background: active ? secondary : "transparent",
                    color: active ? foreground : mutedForeground,
                    fontSize: 11,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  <TabIcon size={19} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <div
              style={{
                width: 132,
                height: 4,
                borderRadius: 999,
                background: foreground,
                opacity: 0.35,
                margin: "0 auto",
              }}
            />
          </div>
        </div>
      </foreignObject>
    </svg>
  );
}

export interface ScreenFrame {
  text?: string;
  mood?: Mood;
  time?: string;
  progress?: number;
  opacity?: number;
  offsetY?: number;
  /** 0 = normal, >0 = feedback de clique no botão Salvar. */
  saving?: number;
  /** Chave extra para invalidar o cache quando o conteúdo do SVG mudar. */
  version?: string;
}

export function bindScreen(
  model: Object3D,
  canvas: HTMLCanvasElement,
  render: () => void,
  index = 0,
) {
  const mesh = model.getObjectByName("Screen");
  if (!(mesh instanceof Mesh))
    throw new Error("O celular não possui a malha Screen.");
  const texture = new Texture();
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  mesh.material = mesh.material.clone();
  mesh.material.map = texture;
  const source =
    canvas.querySelectorAll<SVGSVGElement>("svg[data-screen]")[index];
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
        (textureSize.width !== image.width ||
          textureSize.height !== image.height)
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

    const isFeed = source.hasAttribute("data-feed");
    const opacity = Math.round((frame?.opacity ?? 1) * 100) / 100;
    const offsetY = Math.round((frame?.offsetY ?? 0) * 10) / 10;

    if (isFeed) {
      const key = `feed|${frame?.version ?? ""}|${opacity}|${offsetY}`;
      if (screen === lastScreen && key === lastKey) return;
      lastScreen = screen;
      lastKey = key;

      const svg = source.cloneNode(true) as SVGSVGElement;
      const topCard = svg.querySelector<HTMLElement>('[data-feed-card="top"]');
      if (topCard) {
        topCard.style.opacity = String(opacity);
        topCard.style.transform = `translateY(${offsetY}px)`;
      }
      if (offsetY !== 0) {
        const restShift = Math.round(offsetY * 0.45 * 10) / 10;
        svg
          .querySelectorAll<HTMLElement>('[data-feed-card="rest"]')
          .forEach((card) => {
            card.style.transform = `translateY(${restShift}px)`;
          });
      }

      const url =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(svg));
      load(url);
      return;
    }

    const sourceNote = source.querySelector("[data-note]");
    const rawText = frame?.text ?? sourceNote?.textContent ?? "";
    const chars = Array.from(rawText);
    const progress = frame?.progress ?? 1;
    const length = Math.floor(chars.length * progress);
    const saving = Math.round((frame?.saving ?? 0) * 100) / 100;
    const key = `${rawText}|${length}|${progress < 1 ? 1 : 0}|${opacity}|${offsetY}|${saving}|${frame?.mood}|${frame?.time}`;

    if (screen === lastScreen && key === lastKey) return;
    lastScreen = screen;
    lastKey = key;

    const svg = source.cloneNode(true) as SVGSVGElement;
    const note = svg.querySelector<HTMLElement>("[data-note]");
    if (note) {
      note.textContent =
        progress < 1 ? chars.slice(0, length).join("") + "▏" : rawText;
      note.style.opacity = String(opacity);
      note.style.transform = `translateY(${offsetY}px)`;
    }

    const clock = svg.querySelector("[data-clock]");
    if (clock && frame?.time) clock.textContent = frame.time;

    // O humor da nota troca de aparência com o que o Editor desenhou como escolhido
    const selected = svg.querySelector<SVGElement>("[data-selected=true]");
    const chosen = svg.querySelector<SVGElement>(
      `[data-mood="${frame?.mood}"]`,
    );
    if (selected && chosen) {
      [selected.style.cssText, chosen.style.cssText] = [
        chosen.style.cssText,
        selected.style.cssText,
      ];
    }

    if (saving > 0) {
      const saveButton = svg.querySelector<HTMLElement>("[data-save]");
      if (saveButton) {
        const press =
          saving < 0.35
            ? saving / 0.35
            : Math.max(0, 1 - (saving - 0.35) / 0.25);
        const scale = Math.round((1 - press * 0.12) * 1000) / 1000;
        saveButton.style.transform = `scale(${scale})`;
        saveButton.style.opacity = String(
          Math.round((1 - press * 0.2) * 100) / 100,
        );
        if (saving >= 0.25) saveButton.textContent = "Salvo ✓";
      }
    }

    const url =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    load(url);
  };
}
