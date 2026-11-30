// Tests only: jsdom stand-ins for browser APIs it lacks. Not part of the public API.
import { vi } from 'vitest';

// jsdom has <dialog> but no showModal/close; these toggle `open` like a browser does.
export function stubDialog(): void {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom has no scrollIntoView; the returned spy records which elements were scrolled to.
export function stubScrollIntoView() {
  const spy = vi.fn<(this: Element) => void>();
  Element.prototype.scrollIntoView = spy;
  return spy;
}

// jsdom lays nothing out: place one element `top` px below the viewport's top edge.
export function stubRect(element: Element, top: number, height = 20): void {
  element.getBoundingClientRect = () => ({
    top,
    bottom: top + height,
    left: 0,
    right: 0,
    width: 0,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  });
}

// Waits for the callbacks queued with requestAnimationFrame before this call.
export const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
