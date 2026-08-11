import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CharacterMonuments } from "./components/CharacterMonuments";
import { CircularGallery } from "./components/CircularGallery";
import { CHARACTERS } from "./data/characters";
import type { ViewMode } from "./types";

const FOCUS_MS = 900;
const CAROUSEL_MS = 650;

function getRole(index: number, activeIndex: number, count: number) {
  const offset = (index - activeIndex + count) % count;
  if (offset === 0) return "center";
  if (offset === 1) return "right";
  if (offset === count - 1) return "left";
  return offset < count / 2 ? "back-right" : "back-left";
}

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("carousel");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  const [apiOnline, setApiOnline] = useState(false);
  const timers = useRef<number[]>([]);
  const current = CHARACTERS[activeIndex];
  const focusArcMounted = viewMode === "focusing" || viewMode === "focus";

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);

  const after = useCallback((delay: number, action: () => void) => {
    const id = window.setTimeout(action, delay);
    timers.current.push(id);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    CHARACTERS.forEach((character) => {
      const image = new Image();
      image.src = character.image;
    });
    fetch("/api/health")
      .then((response) => setApiOnline(response.ok))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const navigate = useCallback((direction: "next" | "prev") => {
    if (isAnimating || viewMode !== "carousel") return;
    setIsAnimating(true);
    setActiveIndex((index) => direction === "next"
      ? (index + 1) % CHARACTERS.length
      : (index + CHARACTERS.length - 1) % CHARACTERS.length);
    after(CAROUSEL_MS, () => setIsAnimating(false));
  }, [after, isAnimating, viewMode]);

  const enterFocus = useCallback(() => {
    if (viewMode !== "carousel" || isAnimating) return;
    clearTimers();
    setIsAnimating(true);
    setViewMode("focusing");
    after(FOCUS_MS, () => {
      setViewMode("focus");
      setIsAnimating(false);
    });
  }, [after, clearTimers, isAnimating, viewMode]);

  const leaveFocus = useCallback(() => {
    if (viewMode !== "focus") return;
    clearTimers();
    setIsAnimating(true);
    setViewMode("carousel");
    after(FOCUS_MS, () => setIsAnimating(false));
  }, [after, clearTimers, viewMode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (viewMode === "carousel" && event.key === "ArrowLeft") navigate("prev");
      if (viewMode === "carousel" && event.key === "ArrowRight") navigate("next");
      if (viewMode === "carousel" && event.key === "Enter") enterFocus();
      if (viewMode === "focus" && event.key === "Escape") leaveFocus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enterFocus, leaveFocus, navigate, viewMode]);

  const handleCharacterClick = (index: number) => {
    if (viewMode === "focus" || viewMode === "focusing" || isAnimating) return;
    if (index === activeIndex) enterFocus();
    else {
      const forward = (index - activeIndex + CHARACTERS.length) % CHARACTERS.length;
      navigate(forward <= CHARACTERS.length / 2 ? "next" : "prev");
    }
  };

  const rootStyle = useMemo(() => ({
    "--scene-bg": current.background,
    "--scene-panel": current.panel,
    "--scene-ink": current.ink,
    "--scene-accent": current.accent,
  }) as React.CSSProperties, [current]);

  return (
    <main className="site-shell">
      <section className={`toon-app mode-${viewMode}`} style={rootStyle} aria-label="Character selector">
        <div className="scene-wash" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
        <div className="editorial-grid" aria-hidden="true" />

        <header className="site-header">
          <button className="brand" onClick={viewMode === "focus" ? leaveFocus : undefined}>TOONHUB</button>
          <div className="header-meta">
            <span>{String(activeIndex + 1).padStart(2, "0")} / {String(CHARACTERS.length).padStart(2, "0")}</span>
            <span className={`api-dot ${apiOnline ? "online" : ""}`}>{apiOnline ? "LOCAL API" : "LOCAL"}</span>
          </div>
        </header>

        <div className="giant-type" aria-hidden="true">CHARACTER</div>

        {focusArcMounted && (
          <section className="focus-arc-layer" aria-label={`${current.name} personality traits`}>
            <CircularGallery
              items={current.gallery}
              bend={-3}
              borderRadius={0.012}
              scrollEase={0.06}
              scrollSpeed={0.8}
              centerGap
              compactText
            />
          </section>
        )}

        <section className="character-stage" aria-label="Character carousel">
          {CHARACTERS.map((character, index) => {
            const role = getRole(index, activeIndex, CHARACTERS.length);
            return (
              <button
                key={character.id}
                className={`character character-${role}`}
                onClick={() => handleCharacterClick(index)}
                aria-label={`${character.name}${role === "center" ? ", view character" : ", move to center"}`}
                aria-disabled={viewMode !== "carousel"}
                tabIndex={role === "center" && viewMode === "carousel" ? 0 : -1}
              >
                <img src={character.image} alt={character.name} draggable={false} />
              </button>
            );
          })}
        </section>

        <section className="hero-info hero-ui">
          <p className="eyebrow">{current.category} / EDITORIAL STUDY</p>
          <h1>{current.name}</h1>
          <p className="description">{current.description}</p>
          <div className="nav-buttons">
            <button onClick={() => navigate("prev")} aria-label="Previous character"><ArrowLeft size={20} strokeWidth={1.5} /></button>
            <button onClick={() => navigate("next")} aria-label="Next character"><ArrowRight size={20} strokeWidth={1.5} /></button>
          </div>
        </section>

        <button className="view-cta hero-ui" onClick={enterFocus}>
          <span>{isMobile ? "VIEW" : "VIEW CHARACTER"}</span>
          <ArrowRight strokeWidth={1.2} />
        </button>

        <div className="issue-mark hero-ui" aria-hidden="true">
          <span>ISSUE</span><strong>{String(activeIndex + 1).padStart(2, "0")}</strong><i />
        </div>

        <section className="focus-ui" aria-hidden={viewMode !== "focus"}>
          <button className="focus-back" onClick={leaveFocus}><ArrowLeft size={16} /> BACK</button>
          <div className="focus-index">
            <span>{String(activeIndex + 1).padStart(2, "0")}</span>
            <strong>{current.name}</strong>
            <small>CHARACTER</small>
          </div>
        </section>
      </section>

      <CharacterMonuments />
    </main>
  );
}
