import { StrictMode, createElement, type ReactNode } from "react";
import { render } from "react-dom";

/** Client shell mount helper (legacy render — Devvit WebView bundle). */
export function renderApp(el: HTMLElement, node: ReactNode): void {
  try {
    render(createElement(StrictMode, null, node), el);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "react-dom failed";
    el.innerHTML = `<p style="color:#ffb0b0;font-family:ui-monospace,monospace;padding:1rem">${msg}</p>`;
  }
}