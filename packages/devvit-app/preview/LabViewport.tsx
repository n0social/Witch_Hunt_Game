import type { ReactNode } from "react";
import type { PageLayoutConfig } from "./lab-types.js";
import { LabSceneBackdrop } from "./WebKitPieces.js";

type Props = {
  config: PageLayoutConfig;
  pageLabel: string;
  children: ReactNode;
};

/** Sized box approximating a Devvit WebView; scrolls when content overflows. */
export function LabViewport({ config, pageLabel, children }: Props) {
  const { widthPx, heightPx, paddingPx, contentMaxRem, uiScale, pieces, background, backdropDim } =
    config;

  const showBackdrop =
    pieces.webAtticBackdrop || background === "web-attic" || background === "transparent";

  return (
    <div
      className="devvit-ui-lab-viewport-outer"
      data-page={pageLabel}
      style={{ width: widthPx, maxWidth: "100%" }}
    >
      <p className="devvit-ui-lab-viewport-label pixel-text">
        {widthPx}×{heightPx}px · scale {uiScale.toFixed(2)}
      </p>
      <div
        className="devvit-ui-lab-viewport"
        style={{
          width: widthPx,
          height: heightPx,
          maxWidth: "100%",
        }}
        aria-label={`Devvit preview ${pageLabel}`}
      >
        {showBackdrop && <LabSceneBackdrop dim={backdropDim} />}
        <div
          className={`devvit-ui-lab-viewport-scroll${
            pieces.devvitFlatFill && background === "devvit-flat" ? " devvit-ui-lab-viewport-scroll--flat" : ""
          }`}
          style={{
            padding: paddingPx,
            ["--lab-content-max" as string]: `${contentMaxRem}rem`,
            transform: uiScale !== 1 ? `scale(${uiScale})` : undefined,
            transformOrigin: "top center",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}