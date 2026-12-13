"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Loader2 } from "lucide-react";

type CursorVariant = "default" | "pointer" | "media" | "drag" | "loading";

export function Cursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [label, setLabel] = useState<string>("");
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { stiffness: 500, damping: 38, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 500, damping: 38, mass: 0.35 });

  useEffect(() => {
    if (prefersReduced) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    document.documentElement.classList.add("custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setEnabled(true);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const loadingEl = target.closest("[data-cursor='loading']");
      const dragEl = target.closest("[data-cursor='drag']");
      const mediaEl = target.closest("[data-cursor='media']");
      const interactiveEl = target.closest(
        "a, button, input, textarea, select, [role='button'], [data-cursor='pointer']",
      );
      const customLabel =
        target.closest("[data-cursor-text]")?.getAttribute("data-cursor-text") ??
        "";

      if (loadingEl) {
        setVariant("loading");
        setLabel("");
      } else if (dragEl) {
        setVariant("drag");
        setLabel(customLabel || "DRAG");
      } else if (mediaEl) {
        setVariant("media");
        setLabel(customLabel || "VIEW");
      } else if (interactiveEl) {
        setVariant("pointer");
        setLabel(customLabel);
      } else {
        setVariant("default");
        setLabel("");
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [mouseX, mouseY, prefersReduced]);

  if (!enabled || prefersReduced) return null;

  const size =
    variant === "media" || variant === "drag"
      ? 68
      : variant === "pointer" || variant === "loading"
        ? 36
        : 12;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] flex items-center justify-center rounded-full shadow-md"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: "-50%",
        translateY: "-50%",
      }}
      animate={{
        width: size,
        height: size,
        opacity: visible ? 1 : 0,
        backgroundColor:
          variant === "media" || variant === "drag"
            ? "rgba(79, 70, 229, 0.94)"
            : variant === "pointer" || variant === "loading"
              ? "rgba(15, 23, 42, 0.14)"
              : "#4F46E5",
      }}
      transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.4 }}
    >
      {variant === "loading" ? (
        <Loader2 className="h-4 w-4 animate-spin text-slate-900" />
      ) : (
        label && (
          <span className="font-mono text-[10px] font-bold tracking-widest text-white">
            {label}
          </span>
        )
      )}
    </motion.div>
  );
}
