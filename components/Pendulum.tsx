"use client";

import { useEffect, useRef } from "react";

// Physics runs in metres/seconds with a unit-length pole; `scale` maps to pixels.
const G = 9.8;
const POLE_LEN = 1;
const ANGLE_DAMP = 0.25; // pivot friction
const KP = 30; // cart acceleration per radian of lean
const KD = 8; // ... per rad/s
const KX = 1.5; // ... per metre off-centre (same sign as lean: non-minimum phase)
const KV = 3; // ... per m/s
const MAX_ACCEL = 30; // m/s²
const DRAG_STIFFNESS = 90;
const DRAG_DAMP = 12;
const MAX_ANGLE = 1.25; // rad, hard stop for the pole
const MAX_GRAB = 0.9; // rad, furthest the pointer can pull it
const STEP = 1 / 240;
const FALLBACK_COLOR = "rgb(161, 161, 170)";

export function Pendulum() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let scale = 90; // px per metre
    let pivotY = 0;
    let halfTrack = 3; // metres

    let x = 0; // cart position (m)
    let v = 0;
    let theta = 0.04; // lean from upright (rad), + = right
    let omega = 0;

    let dragging = false;
    let dragTarget = 0; // angle the pointer is asking for
    let pointerId = -1;

    let frame = 0;
    let last = 0;
    let acc = 0;
    let onScreen = true;

    const color = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--text-muted")
        .trim() || FALLBACK_COLOR;

    const step = () => {
      let a = KP * theta + KD * omega + KX * x + KV * v;
      a = Math.max(-MAX_ACCEL, Math.min(MAX_ACCEL, a));

      // keep the cart on its track: brake softly near the ends
      const edge = halfTrack - 0.25;
      if (x > edge && a > 0) a *= Math.max(0, 1 - (x - edge) / 0.25);
      if (x < -edge && a < 0) a *= Math.max(0, 1 - (-x - edge) / 0.25);

      let alpha =
        (G * Math.sin(theta) - a * Math.cos(theta)) / POLE_LEN -
        ANGLE_DAMP * omega;
      if (dragging) {
        alpha +=
          DRAG_STIFFNESS * (dragTarget - theta) - DRAG_DAMP * omega;
      }

      omega += alpha * STEP;
      theta += omega * STEP;
      v += a * STEP;
      x += v * STEP;

      if (Math.abs(theta) > MAX_ANGLE) {
        theta = Math.sign(theta) * MAX_ANGLE;
        omega = 0;
      }
      if (Math.abs(x) > halfTrack) {
        x = Math.sign(x) * halfTrack;
        v = 0;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const c = color();
      const cx = width / 2 + x * scale;
      const len = POLE_LEN * scale;
      const tipX = cx + Math.sin(theta) * len;
      const tipY = pivotY - Math.cos(theta) * len;

      // track
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = c;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width / 2 - halfTrack * scale - 14, pivotY + 8.5);
      ctx.lineTo(width / 2 + halfTrack * scale + 14, pivotY + 8.5);
      ctx.stroke();

      // cart
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") ctx.roundRect(cx - 14, pivotY, 28, 8, 2);
      else ctx.rect(cx - 14, pivotY, 28, 8);
      ctx.fill();

      // pole
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      acc += Math.min((now - last) / 1000, 0.05);
      last = now;
      while (acc >= STEP) {
        step();
        acc -= STEP;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      const run = onScreen && !document.hidden && !reduceMotion;
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pivotY = height - 18;
      scale = Math.min(110, (pivotY - 8) / POLE_LEN);
      halfTrack = Math.max(0.5, (width / 2 - 28) / scale);
      draw();
    };

    // pointer: grab anywhere near the pole, drag, release to let it recover
    const toAngle = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left - (width / 2 + x * scale);
      const py = pivotY - (e.clientY - rect.top);
      return Math.atan2(px, Math.max(py, 4));
    };

    const nearPole = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const cx = width / 2 + x * scale;
      const len = POLE_LEN * scale;
      const tx = cx + Math.sin(theta) * len;
      const ty = pivotY - Math.cos(theta) * len;
      // distance from the point to the pole segment
      const dx = tx - cx;
      const dy = ty - pivotY;
      const t = Math.max(
        0,
        Math.min(1, ((px - cx) * dx + (py - pivotY) * dy) / (dx * dx + dy * dy)),
      );
      return Math.hypot(px - (cx + t * dx), py - (pivotY + t * dy)) < 28;
    };

    const onDown = (e: PointerEvent) => {
      if (!nearPole(e)) return;
      dragging = true;
      pointerId = e.pointerId;
      dragTarget = Math.max(-MAX_GRAB, Math.min(MAX_GRAB, toAngle(e)));
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      if (reduceMotion) draw();
    };
    const onMove = (e: PointerEvent) => {
      if (dragging && e.pointerId === pointerId) {
        dragTarget = Math.max(-MAX_GRAB, Math.min(MAX_GRAB, toAngle(e)));
      } else if (!dragging && e.pointerType === "mouse") {
        canvas.style.cursor = nearPole(e) ? "grab" : "default";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = -1;
      canvas.style.cursor = "default";
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: "100px" },
    );
    visibility.observe(container);
    document.addEventListener("visibilitychange", sync);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    if (reduceMotion) theta = 0;
    resize();
    sync();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      resizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={containerRef} className="pendulum">
      <canvas
        ref={canvasRef}
        className="pendulum-canvas"
        aria-label="A self-balancing inverted pendulum. Drag or poke it."
        role="img"
      />
    </div>
  );
}
