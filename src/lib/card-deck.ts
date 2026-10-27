/** Skipping sends the current card to the back of the deck, so it comes round again at the end. */
export const skipCard = (queue: string[]): string[] => (queue.length > 1 ? [...queue.slice(1), queue[0]] : queue);

/** Rating a card finishes it for this round. */
export const finishCard = (queue: string[]): string[] => queue.slice(1);