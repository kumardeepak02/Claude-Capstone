/// <reference types="node" />
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { render, screen, waitFor } from '@testing-library/react';
import { App } from '../../src/App';

describe('App', () => {
  it('renders exactly "Hello World!" and nothing else visible', () => {
    const { container } = render(<App />);
    expect(container.textContent?.trim()).toBe('Hello World!');
  });

  it('renders the text in an h1 heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Hello World!' })).toBeInTheDocument();
  });
});

describe('main entry', () => {
  beforeEach(() => {
    jest.resetModules();
    document.body.innerHTML = '';
  });

  it('throws when the #root mount point is missing', async () => {
    await expect(import('../../src/main')).rejects.toThrow(
      'Mount point #root was not found in index.html',
    );
  });

  it('renders "Hello World!" into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await import('../../src/main');
    const root = document.getElementById('root') as HTMLElement;
    await waitFor(() => expect(root.textContent?.trim()).toBe('Hello World!'));
  });
});

describe('index.html', () => {
  it('body holds only #root and the module script', () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const children = Array.from(doc.body.children);
    expect(children.map((el) => el.tagName)).toEqual(['DIV', 'SCRIPT']);
    expect(children[0].id).toBe('root');
    expect(children[0].textContent).toBe('');
    expect(children[1].getAttribute('type')).toBe('module');
    expect(children[1].getAttribute('src')).toBe('/src/main.tsx');
    expect(doc.body.textContent?.trim()).toBe('');
  });
});
