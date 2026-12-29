/* Layout Component: ImageGuard — photos can't be saved, copied or dragged */
import { useEffect } from "react";

const MEDIA = "img, video, picture, canvas, svg image, [data-protect]";

/**
 * On every shop page: right-click and long-press on a photo or video open no
 * menu (so no "Save image" or "Copy image"), and photos can't be dragged out
 * to the desktop or another tab. Text and links behave as usual, so order
 * numbers and addresses can still be copied. The CSS half (no iOS long-press
 * menu, no photos when printing) is under `.site-root` in index.css.
 *
 * Mounted by the shop's layout only, so the dashboard is untouched.
 */
export default function ImageGuard() {
  useEffect(() => {
    const onMenu = (e) => {
      if (e.target instanceof Element && e.target.closest(MEDIA)) e.preventDefault();
    };
    const onDrag = (e) => {
      if (e.target instanceof Element && e.target.closest(MEDIA)) e.preventDefault();
    };
    document.addEventListener("contextmenu", onMenu);
    document.addEventListener("dragstart", onDrag);
    return () => {
      document.removeEventListener("contextmenu", onMenu);
      document.removeEventListener("dragstart", onDrag);
    };
  }, []);

  return null;
}
