/* Layout Component: ScreenshotShield — covers the shop when a capture looks likely */
import { useEffect, useRef } from "react";

import { BellaMark } from "./chat/ChatWidget";

const PRINT_SCREEN_MS = 1500;

/**
 * A website can't block screenshots: the device takes them. On a computer it
 * can see some of them coming, and covers the page in that instant so the
 * capture shows this brand screen instead of the photos:
 *
 * - Cmd+Shift (Mac: Cmd+Shift+3/4/5) or Win+Shift (Windows: Win+Shift+S):
 *   both keys reach the page before the last key reaches the system.
 * - Print Screen (Windows): heard only after the capture, so the cover shows
 *   briefly and the clipboard, where Windows puts it, is emptied where the
 *   browser allows.
 * - The window losing focus or the tab being hidden, as when a screenshot app
 *   is opened; the page comes back the moment the shopper does.
 *
 * Phones give no warning, so this does nothing there; the watermark on
 * product photos (utils/watermark.js) is what protects those screenshots.
 *
 * The cover is switched straight on the element, not through React state, so
 * it is already painted when the capture happens.
 */
export default function ScreenshotShield() {
  const cover = useRef(null);
  const reasons = useRef(new Set());
  const printing = useRef(false);

  useEffect(() => {
    const paint = () => {
      const el = cover.current;
      if (!el) return;
      el.style.display = reasons.current.size && !printing.current ? "flex" : "none";
    };
    const on = (reason) => {
      reasons.current.add(reason);
      paint();
    };
    const off = (reason) => {
      reasons.current.delete(reason);
      paint();
    };

    const chord = (e) => e.metaKey && e.shiftKey;
    let printTimer;

    const onKeyDown = (e) => {
      if (chord(e)) on("keys");
      if (e.key === "PrintScreen") on("print-screen");
    };
    const onKeyUp = (e) => {
      if (!chord(e)) off("keys");
      if (e.key === "PrintScreen") {
        on("print-screen");
        navigator.clipboard?.writeText?.("").catch(() => {});
        clearTimeout(printTimer);
        printTimer = setTimeout(() => off("print-screen"), PRINT_SCREEN_MS);
      }
    };
    // The system's capture overlay swallows key-ups: the first movement after it clears the cover.
    const onPointer = (e) => {
      if (!chord(e)) off("keys");
    };

    const onBlur = () => {
      // A card field or video player inside the page takes focus without anyone leaving.
      if (document.activeElement?.tagName === "IFRAME") return;
      on("away");
    };
    const onFocus = () => off("away");
    const onVisibility = () => (document.visibilityState === "hidden" ? on("away") : off("away"));

    const onBeforePrint = () => {
      printing.current = true;
      paint();
    };
    const onAfterPrint = () => {
      printing.current = false;
      paint();
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      clearTimeout(printTimer);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  return (
    <div
      ref={cover}
      aria-hidden="true"
      data-screenshot-shield=""
      style={{ display: "none" }}
      className="fixed inset-0 z-[2147483647] flex-col items-center justify-center gap-5 bg-espresso px-8 text-center"
    >
      <BellaMark className="size-14 text-gold-400" />
      <p className="font-display text-3xl tracking-[0.3em] text-ivory-50">BELIORAS</p>
      <p className="max-w-xs text-[13px] leading-relaxed text-ivory-50/60">To protect our designs, screenshots are disabled on this site.</p>
    </div>
  );
}
