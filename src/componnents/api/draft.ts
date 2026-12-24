/**
 * Unfinished answers, kept in this browser tab so a refresh does not lose them.
 * sessionStorage: gone when the tab closes, never sent anywhere.
 */
const keyOf = (type: string, slug: string) => `wny_draft_${type}_${slug}`;

export function saveDraft(type: string, slug: string, data: unknown) {
  try {
    sessionStorage.setItem(keyOf(type, slug), JSON.stringify(data));
  } catch {
    // Storage full or blocked: the test still works, only without autosave
  }
}

export function readDraft<T>(type: string, slug: string): T | null {
  try {
    const raw = sessionStorage.getItem(keyOf(type, slug));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function clearDraft(type: string, slug: string) {
  try {
    sessionStorage.removeItem(keyOf(type, slug));
  } catch {
    // nothing to clear
  }
}
