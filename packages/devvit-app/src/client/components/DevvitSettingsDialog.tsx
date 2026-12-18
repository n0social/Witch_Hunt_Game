import { useRef, useState } from "react";
import { validateDisplayName } from "@witch-hunt/shared";
import { displayNameErrorHint } from "../display-name-hint.js";
import { writeStoredDisplayName } from "../display-name-storage.js";
import { isAudioMuted, playMenuClick, setAudioMuted } from "../match-audio.js";

type Props = {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
};

export function DevvitSettingsDialog({ displayName, onDisplayNameChange }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [settingsName, setSettingsName] = useState(displayName);
  const [audioMuted, setAudioMutedState] = useState(isAudioMuted());
  const [nameError, setNameError] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        className="kit-btn kit-btn--compact devvit-settings-btn"
        onClick={() => {
          playMenuClick();
          setSettingsName(displayName);
          setNameError(null);
          setAudioMutedState(isAudioMuted());
          dialogRef.current?.showModal();
        }}
      >
        Settings
      </button>
      <dialog
        ref={dialogRef}
        className="settings-dialog pixel-text"
        aria-labelledby="devvit-settings-title"
        onCancel={() => dialogRef.current?.close()}
      >
        <form
          className="settings-form"
          onSubmit={(ev) => {
            ev.preventDefault();
            const parsed = validateDisplayName(settingsName);
            if (!parsed.ok) {
              setNameError(displayNameErrorHint(parsed.code));
              return;
            }
            setNameError(null);
            writeStoredDisplayName(parsed.name);
            onDisplayNameChange(parsed.name);
            setAudioMuted(audioMuted);
            playMenuClick();
            dialogRef.current?.close();
          }}
        >
          <h2 id="devvit-settings-title">Settings</h2>
          <label className="settings-audio-row">
            <input
              type="checkbox"
              checked={audioMuted}
              onChange={(e) => setAudioMutedState(e.target.checked)}
            />
            Mute sounds
          </label>
          <label className="settings-name-row">
            Display name
            <input
              className="display-name"
              type="text"
              maxLength={20}
              autoComplete="nickname"
              spellCheck={false}
              value={settingsName}
              onChange={(e) => setSettingsName(e.target.value)}
            />
          </label>
          {nameError && (
            <p className="settings-name-error" role="alert">
              {nameError}
            </p>
          )}
          <div className="settings-actions">
            <button
              type="button"
              className="kit-btn kit-btn--compact"
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
            <button type="submit" className="kit-btn kit-btn--compact kit-btn--gold">
              Save
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}