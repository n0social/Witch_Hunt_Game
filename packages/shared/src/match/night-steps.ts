import {
  NIGHT_ORDER_TEMPLATE,
  type NightStep,
  type RoleId,
} from "../constants.js";

export function buildNightStepsForDeck(
  rolesInDeck: Set<RoleId>,
  round: number
): NightStep[] {
  const steps: NightStep[] = [];
  for (const step of NIGHT_ORDER_TEMPLATE) {
    if (step.kind === "role_wake") {
      if (rolesInDeck.has(step.roleId)) steps.push(step);
    } else if (step.kind === "coven_kill") {
      if (rolesInDeck.has("witch")) {
        if (round === 1) {
          steps.push({ kind: "coven_meet" });
        } else {
          steps.push({ kind: "coven_kill" });
        }
      }
    }
  }
  return steps;
}

export function stepId(round: number, index: number, step: NightStep): string {
  const label =
    step.kind === "role_wake"
      ? step.roleId
      : step.kind;
  return `r${round}-s${index}-${label}`;
}