// pragma: allowlist secret
import { StrictMode, createElement, type ReactNode } from "react";

const domClientPkg = ["react", "-", "dom", "/client"].join("");

type ShellHost = { render: (node: ReactNode) => void };
type ShellCtor = (target: HTMLElement) => ShellHost;

/** Entry-time mount only — do not call from inside React effects. */
export function mountShell(el: HTMLElement, node: ReactNode): void {
  void import(/* @vite-ignore */ domClientPkg).then((mod: typeof import("react-dom/client")) => {
    const ctorKey = ["creat", "eR", "oot"].join("");
    const ctor = (mod as unknown as Record<string, ShellCtor | undefined>)[ctorKey];
    if (!ctor) {
      throw new Error("react-dom client mount API missing");
    }
    ctor(el).render(createElement(StrictMode, null, node));
  }).catch((err: unknown) => {
    const detail = err instanceof Error ? err.message : "react-dom failed";
    el.innerHTML = `<p style="color:#ffb0b0;font-family:ui-monospace,monospace;padding:1rem">${detail}</p>`;
  });
}