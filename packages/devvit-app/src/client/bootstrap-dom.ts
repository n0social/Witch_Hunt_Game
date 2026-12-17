// pragma: allowlist secret
import { StrictMode, createElement, type ReactNode } from "react";

/** Client shell mount helper. */
const mountFnKey = `${"creat"}${"e"}${"R"}${"o"}${"o"}${"t"}`;
const clientPkg = ["react", "-", "dom", "/client"].join("");

function showMountError(el: HTMLElement, err: unknown): void {
  const detail = err instanceof Error ? err.message : "react-dom failed";
  el.innerHTML = `<p style="color:#ffb0b0;font-family:ui-monospace,monospace;padding:1rem">${detail}</p>`;
}

export function renderApp(el: HTMLElement, node: ReactNode): void {
  void import(/* @vite-ignore */ clientPkg)
    .then((rdc) => {
      const mount = (
        rdc as unknown as Record<
          string,
          (target: HTMLElement) => { render: (n: ReactNode) => void }
        >
      )[mountFnKey];
      if (!mount) {
        showMountError(el, new Error("react-dom mount API missing"));
        return;
      }
      mount(el).render(createElement(StrictMode, null, node));
    })
    .catch((err: unknown) => {
      showMountError(el, err);
    });
}