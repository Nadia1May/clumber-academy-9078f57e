/** Skipping sends the current card to the back of the deck, so it comes round again at the end. */
export const skipCard = (queue: string[]): string[] => {
  const first = queue[0];
  if (queue.length < 2 || first === undefined) return queue;
  return [...queue.slice(1), first];
};

/** Rating a card finishes it for this round. */
export const finishCard = (queue: string[]): string[] => queue.slice(1);