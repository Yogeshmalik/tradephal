import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Mount inside the route Suspense boundary, so lazy pages have committed before scrolling.
export default function RouteScroll() {
  const { key, hash } = useLocation();
  const previous = useRef(null);
  useLayoutEffect(() => {
    const header = document.querySelector(".topbar");
    const root = document.documentElement;
    const update = () =>
      root.style.setProperty(
        "--header-offset",
        `${Math.ceil(header?.getBoundingClientRect().height || 64)}px`,
      );
    update();
    const observer =
      typeof globalThis.ResizeObserver !== "undefined" && header
        ? new globalThis.ResizeObserver(update)
        : null;
    observer?.observe(header);
    globalThis.addEventListener("resize", update);
    const restoration = globalThis.history.scrollRestoration;
    if ("scrollRestoration" in globalThis.history)
      globalThis.history.scrollRestoration = "manual";
    return () => {
      observer?.disconnect();
      globalThis.removeEventListener("resize", update);
      root.style.removeProperty("--header-offset");
      if ("scrollRestoration" in globalThis.history)
        globalThis.history.scrollRestoration = restoration;
    };
  }, []);
  useLayoutEffect(() => {
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      /* malformed fragments are harmless */
    }
    const target = id ? document.getElementById(id) : null;
    if (target) {
      for (
        let parent = target.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (parent.tagName === "DETAILS") parent.open = true;
      }
    }
    // Focus the new heading for keyboard users without scrolling twice.
    if (previous.current !== null && previous.current !== key) {
      const heading = target || document.querySelector("main h1");
      if (
        heading &&
        !heading.matches(
          "a, button, input, select, textarea, summary, [tabindex]",
        )
      )
        heading.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
    }
    if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
    else globalThis.scrollTo({ top: 0, left: 0, behavior: "auto" });
    previous.current = key;
  }, [key, hash]);
  return null;
}
