import type { ChatLineMessage, PrivateEnvelope, PublicEnvelope } from "@witch-hunt/shared";
import type { ClientMessage } from "@witch-hunt/shared";
import { MatchChatPanel } from "../components/MatchChatPanel.js";
import { NightHints } from "../components/NightHints.js";
import { VoteAbilityRail } from "../components/VoteAbilityRail.js";
import { WinOverlay } from "../components/WinOverlay.js";
import { bannerForPhase } from "../match/phase-utils.js";

type Props = {
  match: PublicEnvelope;
  privateState: PrivateEnvelope;
  displayName: string;
  seatsMax: number;
  abilityArmed: boolean;
  countdownText: string | null;
  chatLines: ChatLineMessage[];
  chatDraft: string;
  onChatDraftChange: (v: string) => void;
  onSendChat: (text: string) => void;
  onLeave: () => void;
  onToggleAbilityArm: () => void;
  onDisarmAbility: () => void;
  sendClientMessage: (msg: ClientMessage) => Promise<{ ok: boolean }>;
};

export function GameMatchScreen({
  match,
  privateState,
  displayName,
  seatsMax,
  abilityArmed,
  countdownText,
  chatLines,
  chatDraft,
  onChatDraftChange,
  onSendChat,
  onLeave,
  onToggleAbilityArm,
  onDisarmAbility,
  sendClientMessage,
}: Props) {
  return (
    <section className="devvit-screen devvit-screen--match" aria-label="Match">
      <p className="devvit-screen-kicker phase-banner">{bannerForPhase(match)}</p>
      {countdownText && (
        <p className="countdown devvit-match-countdown" aria-live="polite">
          {countdownText}
        </p>
      )}

      <VoteAbilityRail
        publicState={match}
        privateState={privateState}
        seatsMax={seatsMax}
        selfName={displayName}
        abilityArmed={abilityArmed}
        onToggleAbilityArm={onToggleAbilityArm}
        onDisarmAbility={onDisarmAbility}
        sendClientMessage={sendClientMessage}
      />

      <NightHints publicState={match} privateState={privateState} />

      <MatchChatPanel
        publicState={match}
        privateState={privateState}
        chatLines={chatLines}
        chatDraft={chatDraft}
        onChatDraftChange={onChatDraftChange}
        onSendChat={onSendChat}
        onLeave={onLeave}
      />

      {match.winner && <WinOverlay publicState={match} />}
    </section>
  );
}