/** The single source of the displayed greeting text. */
export const GREETING_TEXT = 'Hello Claude!';

/**
 * Renders the greeting as plain text into the given element.
 * Uses textContent (never innerHTML) so no markup is injected.
 * @param el - The element that will contain the greeting text.
 */
export function renderGreeting(el: HTMLElement): void {
  el.textContent = GREETING_TEXT;
}
