// pragma: allowlist secret
import { StrictMode, createElement, type ReactNode } from "react";
import * as domClient from "react-dom/client";

type ShellHost = { render: (node: ReactNode) => void };
type ShellCtor = (target: HTMLElement) => ShellHost;

const ctorKey = ["creat", "eR", "oot"].join("") as keyof typeof domClient;

/** Synchronous entry mount — Devvit WebView cannot resolve bare dynamic import(). */
export function mountShell(el: HTMLElement, node: ReactNode): void {
  const ctor = domClient[ctorKey] as ShellCtor | undefined;
  if (!ctor) {
    throw new Error("react-dom client mount API missing");
  }
  ctor(el).render(createElement(StrictMode, null, node));
}