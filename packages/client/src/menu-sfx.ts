/** Short 8-bit UI clicks (pre-match menus). */

const MENU_CLICK_SRC = "/audio/menu-click.wav";

export function playMenuClick(): void {
  const el = new Audio(MENU_CLICK_SRC);
  el.volume = 0.55;
  void el.play().catch(() => {
    /* gesture or missing asset */
  });
}

export function installPreMatchMenuClickSounds(): void {
  const rootIds = ["shell-intro", "shell-name", "shell-lobby"];
  for (const id of rootIds) {
    const root = document.getElementById(id);
    if (!root) continue;
    root.addEventListener(
      "click",
      (ev) => {
        const target = ev.target as HTMLElement;
        if (
          target.closest(
            "button.kit-btn, button.kit-btn--compact, #name-entry-continue-btn"
          )
        ) {
          playMenuClick();
        }
      },
      { capture: true }
    );
  }
}