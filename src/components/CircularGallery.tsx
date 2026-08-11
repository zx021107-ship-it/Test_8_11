/*
 * Interaction physics adapted from React Bits CircularGallery (David Haz).
 * Source: https://github.com/DavidHDev/react-bits
 * License: MIT + Commons Clause. Visual shader parameters and lifecycle wiring
 * are customized for this local TOONHUB prototype.
 */
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import { useEffect, useRef } from "react";
import type { GalleryItem } from "../types";

type GL = Renderer["gl"];
type Direction = "left" | "right";
type ScreenSize = { width: number; height: number };
type Viewport = { width: number; height: number };

const lerp = (from: number, to: number, ease: number) => from + (to - from) * ease;
const positiveModulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

function debounce<T extends (...args: never[]) => void>(fn: T, delay: number) {
  let timer = 0;
  return (...args: Parameters<T>) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), delay);
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255) as [number, number, number];
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function createCardTexture(item: GalleryItem, compactText: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1500;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  context.fillStyle = item.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.globalAlpha = 0.16;
  context.strokeStyle = item.foreground;
  context.lineWidth = 2;
  context.strokeRect(54, 54, canvas.width - 108, canvas.height - 108);
  context.globalAlpha = 1;

  context.fillStyle = item.accent;
  context.fillRect(canvas.width - 42, 0, 42, canvas.height);
  context.fillRect(90, compactText ? 310 : 290, compactText ? 92 : 160, 12);

  if (compactText) {
    context.fillStyle = item.foreground;
    context.font = '400 188px "Anton", "Arial Narrow", sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(item.text, canvas.width / 2, canvas.height / 2, 940);
    context.textAlign = "start";
    context.textBaseline = "alphabetic";
    context.globalAlpha = 0.24;
    context.fillRect(90, 1392, 860, 2);
    context.globalAlpha = 1;
    return canvas;
  }

  context.fillStyle = item.foreground;
  context.font = '600 34px "Inter", Arial, sans-serif';
  context.fillText(item.kicker, 90, 150);

  context.font = '400 132px "Anton", Impact, sans-serif';
  const titleLines = wrapText(context, item.text, 920);
  titleLines.slice(0, 3).forEach((line, index) => context.fillText(line, 90, 430 + index * 138));

  const bodyTop = 430 + Math.min(titleLines.length, 3) * 138 + 85;
  context.globalAlpha = 0.76;
  context.font = '400 48px "Inter", Arial, sans-serif';
  const bodyLines = wrapText(context, item.body, 860);
  bodyLines.slice(0, 5).forEach((line, index) => context.fillText(line, 90, bodyTop + index * 70));
  context.globalAlpha = 1;

  context.fillStyle = item.foreground;
  context.font = '600 30px "Inter", Arial, sans-serif';
  context.fillText(item.note, 90, 1350);
  context.globalAlpha = 0.28;
  context.fillRect(90, 1392, 860, 2);
  context.globalAlpha = 1;

  return canvas;
}

interface MediaOptions {
  geometry: Plane;
  gl: GL;
  item: GalleryItem;
  index: number;
  length: number;
  scene: Transform;
  screen: ScreenSize;
  viewport: Viewport;
  bend: number;
  borderRadius: number;
  centerGap: boolean;
  compactText: boolean;
}

class Media {
  extra = 0;
  speed = 0;
  scale = 1;
  padding = 1.8;
  width = 0;
  widthTotal = 0;
  x = 0;
  readonly plane: Mesh;
  readonly program: Program;
  private screen: ScreenSize;
  private viewport: Viewport;

  constructor(private readonly options: MediaOptions) {
    this.screen = options.screen;
    this.viewport = options.viewport;
    const texture = new Texture(options.gl, { generateMipmaps: true });
    texture.image = createCardTexture(options.item, options.compactText);
    this.program = new Program(options.gl, {
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float motion = min(abs(uSpeed) * 0.32, 0.16);
          p.z = (sin(p.x * 3.2 + uTime) + cos(p.y * 2.0 + uTime)) * motion;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        uniform float uOpacity;
        uniform vec3 uBackground;
        varying vec2 vUv;

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }

        void main() {
          vec4 source = texture2D(tMap, vUv);
          vec3 color = mix(uBackground, source.rgb, source.a);
          float distance = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          float alpha = 1.0 - smoothstep(-0.002, 0.002, distance);
          gl_FragColor = vec4(color, alpha * uOpacity);
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uSpeed: { value: 0 },
        uTime: { value: Math.random() * 100 },
        uBorderRadius: { value: options.borderRadius },
        uOpacity: { value: options.centerGap ? 0 : 1 },
        uBackground: { value: hexToRgb(options.item.background) },
      },
    });

    this.plane = new Mesh(options.gl, { geometry: options.geometry, program: this.program });
    this.plane.setParent(options.scene);
    this.onResize();
  }

  onResize(screen = this.screen, viewport = this.viewport) {
    this.screen = screen;
    this.viewport = viewport;
    const compactFocus = this.options.centerGap && screen.width < 640;
    this.scale = compactFocus ? Math.min(screen.height / 1500, screen.width / 1600) : screen.height / 1500;
    this.padding = compactFocus ? 0.38 : 1.8;
    this.plane.scale.y = (viewport.height * (880 * this.scale)) / screen.height;
    this.plane.scale.x = (viewport.width * (704 * this.scale)) / screen.width;
    this.width = this.plane.scale.x + this.padding;
    this.widthTotal = this.width * this.options.length;
    this.x = this.width * this.options.index;
  }

  update(scroll: { current: number; last: number }, direction: Direction) {
    this.plane.position.x = this.x - scroll.current - this.extra;
    const x = this.plane.position.x;
    const halfViewport = this.viewport.width / 2;
    const bend = Math.abs(this.options.bend);
    if (bend === 0) {
      this.plane.position.y = 0;
      this.plane.rotation.z = 0;
    } else {
      const radius = (halfViewport * halfViewport + bend * bend) / (2 * bend);
      const effectiveX = Math.min(Math.abs(x), halfViewport);
      const arc = radius - Math.sqrt(radius * radius - effectiveX * effectiveX);
      const sign = this.options.bend > 0 ? -1 : 1;
      this.plane.position.y = sign * arc;
      this.plane.rotation.z = sign * Math.sign(x) * Math.asin(effectiveX / radius);
    }

    this.speed = scroll.current - scroll.last;
    if (this.options.centerGap) {
      const fadeStart = this.plane.scale.x * 0.42;
      const fadeEnd = this.plane.scale.x * 0.82;
      const centerOpacity = Math.min(1, Math.max(0, (Math.abs(x) - fadeStart) / (fadeEnd - fadeStart)));
      const compactFocus = this.screen.width < 640;
      const edgeStart = halfViewport * (compactFocus ? 0.78 : 0.68);
      const edgeEnd = halfViewport * (compactFocus ? 1.12 : 0.88);
      const edgeOpacity = 1 - Math.min(1, Math.max(0, (Math.abs(x) - edgeStart) / (edgeEnd - edgeStart)));
      this.program.uniforms.uOpacity.value = centerOpacity * edgeOpacity;
    }
    this.program.uniforms.uTime.value += 0.035;
    this.program.uniforms.uSpeed.value = this.speed;
    const planeOffset = this.plane.scale.x / 2;
    const before = this.plane.position.x + planeOffset < -halfViewport;
    const after = this.plane.position.x - planeOffset > halfViewport;
    if (direction === "right" && before) this.extra -= this.widthTotal;
    if (direction === "left" && after) this.extra += this.widthTotal;
  }
}

interface GalleryEngineOptions {
  items: GalleryItem[];
  bend: number;
  borderRadius: number;
  scrollSpeed: number;
  scrollEase: number;
  centerGap: boolean;
  compactText: boolean;
  onIndexChange?: (index: number) => void;
}

class GalleryEngine {
  private readonly renderer: Renderer;
  private readonly gl: GL;
  private readonly camera: Camera;
  private readonly scene = new Transform();
  private readonly geometry: Plane;
  private readonly medias: Media[];
  private readonly scroll: { ease: number; current: number; target: number; last: number; position: number };
  private screen: ScreenSize = { width: 1, height: 1 };
  private viewport: Viewport = { width: 1, height: 1 };
  private raf = 0;
  private isDown = false;
  private start = 0;
  private activeIndex = -1;
  private readonly snap: () => void;

  constructor(private readonly container: HTMLElement, private readonly options: GalleryEngineOptions) {
    this.renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(window.devicePixelRatio || 1, 2) });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    this.container.appendChild(this.gl.canvas as HTMLCanvasElement);
    this.camera = new Camera(this.gl);
    this.camera.fov = 45;
    this.camera.position.z = 20;
    this.geometry = new Plane(this.gl, { heightSegments: 50, widthSegments: 100 });
    this.scroll = { ease: options.scrollEase, current: 0, target: 0, last: 0, position: 0 };
    this.snap = debounce(this.onCheck, 200);
    this.onResize();
    const repeated = options.items.concat(options.items);
    this.medias = repeated.map((item, index) => new Media({
      geometry: this.geometry,
      gl: this.gl,
      item,
      index,
      length: repeated.length,
      scene: this.scene,
      screen: this.screen,
      viewport: this.viewport,
      bend: options.bend,
      borderRadius: options.borderRadius,
      centerGap: options.centerGap,
      compactText: options.compactText,
    }));
    this.addEventListeners();
    this.update();
  }

  private onResize = () => {
    this.screen = { width: this.container.clientWidth, height: this.container.clientHeight };
    this.renderer.setSize(this.screen.width, this.screen.height);
    this.camera.perspective({ aspect: this.screen.width / this.screen.height });
    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    this.viewport = { width: height * this.camera.aspect, height };
    this.medias?.forEach((media) => media.onResize(this.screen, this.viewport));
  };

  private onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const delta = event.deltaY || event.deltaX;
    this.scroll.target += (delta > 0 ? this.options.scrollSpeed : -this.options.scrollSpeed) * 0.2;
    this.snap();
  };

  private onPointerDown = (event: PointerEvent) => {
    this.isDown = true;
    this.scroll.position = this.scroll.current;
    this.start = event.clientX;
    this.container.setPointerCapture?.(event.pointerId);
  };

  private onPointerMove = (event: PointerEvent) => {
    if (!this.isDown) return;
    const distance = (this.start - event.clientX) * (this.options.scrollSpeed * 0.025);
    this.scroll.target = this.scroll.position + distance;
  };

  private onPointerUp = () => {
    this.isDown = false;
    this.onCheck();
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    this.scroll.target += (event.key === "ArrowRight" ? 1 : -1) * this.options.scrollSpeed * 5;
    this.snap();
  };

  private onCheck = () => {
    const width = this.medias?.[0]?.width;
    if (!width) return;
    const item = width * Math.round(Math.abs(this.scroll.target) / width);
    this.scroll.target = this.scroll.target < 0 ? -item : item;
  };

  private update = () => {
    this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease);
    const direction: Direction = this.scroll.current > this.scroll.last ? "right" : "left";
    this.medias.forEach((media) => media.update(this.scroll, direction));
    const width = this.medias[0]?.width ?? 1;
    const nextIndex = positiveModulo(Math.round(Math.abs(this.scroll.current) / width), this.options.items.length);
    if (nextIndex !== this.activeIndex) {
      this.activeIndex = nextIndex;
      this.options.onIndexChange?.(nextIndex);
    }
    this.renderer.render({ scene: this.scene, camera: this.camera });
    this.scroll.last = this.scroll.current;
    this.raf = window.requestAnimationFrame(this.update);
  };

  private addEventListeners() {
    window.addEventListener("resize", this.onResize);
    this.container.addEventListener("wheel", this.onWheel, { passive: false });
    this.container.addEventListener("pointerdown", this.onPointerDown);
    this.container.addEventListener("pointermove", this.onPointerMove);
    this.container.addEventListener("pointerup", this.onPointerUp);
    this.container.addEventListener("pointercancel", this.onPointerUp);
    this.container.addEventListener("keydown", this.onKeyDown);
  }

  destroy() {
    window.cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.container.removeEventListener("wheel", this.onWheel);
    this.container.removeEventListener("pointerdown", this.onPointerDown);
    this.container.removeEventListener("pointermove", this.onPointerMove);
    this.container.removeEventListener("pointerup", this.onPointerUp);
    this.container.removeEventListener("pointercancel", this.onPointerUp);
    this.container.removeEventListener("keydown", this.onKeyDown);
    this.gl.canvas.remove();
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

interface CircularGalleryProps {
  items: GalleryItem[];
  bend?: number;
  borderRadius?: number;
  scrollSpeed?: number;
  scrollEase?: number;
  centerGap?: boolean;
  compactText?: boolean;
  onIndexChange?: (index: number) => void;
}

export function CircularGallery({
  items,
  bend = -3,
  borderRadius = 0.012,
  scrollSpeed = 0.8,
  scrollEase = 0.06,
  centerGap = false,
  compactText = false,
  onIndexChange,
}: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new GalleryEngine(containerRef.current, {
      items,
      bend,
      borderRadius,
      scrollSpeed,
      scrollEase,
      centerGap,
      compactText,
      onIndexChange,
    });
    return () => engine.destroy();
  }, [items, bend, borderRadius, scrollSpeed, scrollEase, centerGap, compactText, onIndexChange]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab overflow-hidden active:cursor-grabbing"
      tabIndex={0}
      role="region"
      aria-label="Circular design notes. Drag, wheel, or use arrow keys to browse."
    />
  );
}
