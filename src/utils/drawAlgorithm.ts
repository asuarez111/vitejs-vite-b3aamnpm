import type { Participant, ExclusionRule, DrawAssignment } from '../types/secretSanta';

export interface DrawResult {
  success: boolean;
  assignments: DrawAssignment[];
  error?: string;
}

export function generateSecretSantaDraw(
  participants: Participant[],
  exclusions: ExclusionRule[]
): DrawResult {
  const n = participants.length;

  if (n < 3) {
    return {
      success: false,
      assignments: [],
      error: 'Se necesitan al menos 3 participantes para realizar el sorteo.',
    };
  }

  const validReceiversMap = new Map<string, string[]>();

  for (const giver of participants) {
    const blockedIds = new Set(
      exclusions
        .filter((rule) => rule.giverId === giver.id)
        .map((rule) => rule.excludedReceiverId)
    );
    blockedIds.add(giver.id);

    const allowed = participants
      .filter((p) => !blockedIds.has(p.id))
      .map((p) => p.id);

    if (allowed.length === 0) {
      return {
        success: false,
        assignments: [],
        error: `${giver.name} no tiene opciones disponibles debido a las restricciones.`,
      };
    }

    validReceiversMap.set(giver.id, shuffleArray(allowed));
  }

  const orderedGivers = [...participants].sort(
    (a, b) =>
      (validReceiversMap.get(a.id)?.length || 0) -
      (validReceiversMap.get(b.id)?.length || 0)
  );

  const usedReceivers = new Set<string>();
  const currentAssignments: DrawAssignment[] = [];

  function backtrack(index: number): boolean {
    if (index === orderedGivers.length) {
      return true;
    }

    const giver = orderedGivers[index];
    const candidates = validReceiversMap.get(giver.id) || [];

    for (const receiverId of candidates) {
      if (!usedReceivers.has(receiverId)) {
        usedReceivers.add(receiverId);
        currentAssignments.push({ giverId: giver.id, receiverId });

        if (backtrack(index + 1)) {
          return true;
        }

        usedReceivers.delete(receiverId);
        currentAssignments.pop();
      }
    }

    return false;
  }

  const solved = backtrack(0);

  if (!solved) {
    return {
      success: false,
      assignments: [],
      error:
        'Las reglas de exclusión actuales impiden completar un sorteo válido para todos. Revisa las restricciones.',
    };
  }

  return {
    success: true,
    assignments: currentAssignments,
  };
}

function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}