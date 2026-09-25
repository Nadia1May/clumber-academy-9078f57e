export type SavedRag = {
  blockId: string;
  worksheetId: string;
  worksheetTitle: string;
  blockTitle: string;
  savedAt: string;
  counts: { red: number; amber: number; green: number };
};

const INDEX_KEY = "clumber-rag-index";
const EVENT = "clumber-rag-saved";

const readIndex = (): Record<string, SavedRag> => {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(INDEX_KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, SavedRag>) : {};
  } catch {
    return {};
  }
};

export const readSavedRag = (): SavedRag[] =>
  Object.values(readIndex()).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

export const writeSavedRag = (entry: SavedRag) => {
  if (typeof window === "undefined") return;
  const index = readIndex();
  index[entry.blockId] = entry;
  window.localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  window.dispatchEvent(new CustomEvent(EVENT));
};

export const removeSavedRag = (blockId: string) => {
  if (typeof window === "undefined") return;
  const index = readIndex();
  delete index[blockId];
  window.localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  window.dispatchEvent(new CustomEvent(EVENT));
};

export const RAG_SAVED_EVENT = EVENT;
