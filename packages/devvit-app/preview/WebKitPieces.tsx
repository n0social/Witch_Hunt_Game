/** Decorative web-client kit slices (static paths under /lab/web-kit/). Lab only. */

const KIT = "/lab/web-kit";

export function LabSceneBackdrop({ dim }: { dim: number }) {
  const opacity = Math.min(1, Math.max(0, dim));
  return (
    <div className="devvit-lab-web-backdrop" aria-hidden>
      <img className="devvit-lab-web-backdrop-img" src={`${KIT}/intro-room-bg.jpg`} alt="" />
      <div className="devvit-lab-web-backdrop-scrim" style={{ opacity }} />
    </div>
  );
}

export function WebKitLogo() {
  return (
    <img
      className="pixel-text devvit-lab-web-logo"
      src={`${KIT}/witch-hunt-logo.png`}
      alt="Witch Hunt Online"
      width={184}
      height={50}
    />
  );
}

export function WebKitTitlePlaque({ label }: { label: string }) {
  return (
    <span className="devvit-lab-web-plaque-wrap">
      <img
        className="pixel-art devvit-lab-web-plaque-bg"
        src={`${KIT}/title-plaque.png`}
        alt=""
        width={166}
        height={22}
      />
      <span className="devvit-lab-web-plaque-text pixel-text">{label}</span>
    </span>
  );
}

export function WebKitButtonStrip() {
  return (
    <motionlessWebKitStrip>
      <img src={`${KIT}/btn-play.png`} alt="Play" width={86} height={30} />
      <img src={`${KIT}/btn-settings.png`} alt="Settings" width={86} height={30} />
      <img src={`${KIT}/btn-chat.png`} alt="Chat" width={86} height={30} />
    </motionlessWebKitStrip>
  );
}

function motionlessWebKitStrip({ children }: { children: React.ReactNode }) {
  return <div className="devvit-lab-web-btn-strip pixel-text">{children}</div>;
}

export function DevvitFlowHeaderPlaque() {
  return (
    <header className="devvit-flow-header devvit-lab-flow-header">
      <div className="plaque devvit-flow-plaque">
        <h1 className="title">WITCH HUNT ONLINE</h1>
      </div>
    </header>
  );
}