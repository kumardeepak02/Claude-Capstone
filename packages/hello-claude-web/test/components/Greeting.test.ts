import { describe, expect, it } from 'vitest';
import { GREETING_TEXT, renderGreeting } from '../../src/components/Greeting';

describe('Greeting', () => {
  it('exposes the exact greeting text', () => {
    expect(GREETING_TEXT).toBe('Hello Claude!');
  });

  it('renders the text as the sole content of the element', () => {
    const el = document.createElement('h1');
    renderGreeting(el);
    expect(el.textContent).toBe('Hello Claude!');
    expect(el.children.length).toBe(0);
    expect(el.childNodes.length).toBe(1);
    expect(el.firstChild?.nodeType).toBe(Node.TEXT_NODE);
  });
});
