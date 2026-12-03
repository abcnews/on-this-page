/**
 * @file
 * Entrypoint. Creates a non-module es5entry.js in your build.
 */
import { requestDOMPermit, whenOdysseyLoaded } from '@abcnews/env-utils';
import { mount, unmount } from 'svelte';
import OnThisPage from './components/OnThisPage/OnThisPage.svelte';

/**
 * Moves the range's original content (the in-page links) into a detached container
 * so the component can read it, while the range itself is left empty to mount into.
 */
const detachContents = (rangeElement: HTMLElement) => {
  const detachedContainer = document.createElement('div');
  detachedContainer.append(...rangeElement.childNodes);
  console.log('onthispage', detachedContainer.innerHTML);
  return detachedContainer;
};

const mountOnThisPage = (rangeElement: HTMLElement) => {
  rangeElement.classList.add('u-full');
  rangeElement.style.margin = '0';
  mount(OnThisPage, {
    target: rangeElement,
    props: { root: detachContents(rangeElement) }
  });
};

const mountOnThisPageRanges = async () => {
  let mountedComponents: ReturnType<typeof mount>[] = [];

  const permit = await requestDOMPermit('onthispage', () => {
    mountedComponents.forEach(component => unmount(component));
  }).catch(() => null); // No #startonthispage range in this article

  // Older generations resolve with `true` (no range elements), so there is nothing to mount into
  if (!Array.isArray(permit)) return;

  mountedComponents = permit.map(mountOnThisPage);
  permit.onRender?.();
};

whenOdysseyLoaded.then(() => {
  mountOnThisPageRanges();

  // __ADDITIONAL_MOUNTS__
});
