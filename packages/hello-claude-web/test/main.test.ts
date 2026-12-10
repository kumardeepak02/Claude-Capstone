import { beforeEach, describe, expect, it, vi } from 'vitest';
import html from '../index.html?raw';

const bodyHtml = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? '';

describe('main entry', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
  });

  it('renders the greeting into #greeting from index.html', async () => {
    document.body.innerHTML = bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
    await import('../src/main');
    const el = document.getElementById('greeting');
    expect(el).not.toBeNull();
    expect(el?.textContent).toBe('Hello Claude!');
    expect(el?.children.length).toBe(0);
  });

  it('host page body (script removed) holds exactly one element, h1#greeting, with no class', () => {
    document.body.innerHTML = bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
    expect(document.body.children.length).toBe(1);
    const only = document.body.children[0];
    expect(only.tagName).toBe('H1');
    expect(only.id).toBe('greeting');
    expect(only.hasAttribute('class')).toBe(false);
  });

  it('throws when the #greeting element is missing', async () => {
    await expect(import('../src/main')).rejects.toThrow(/#greeting/);
  });
});
