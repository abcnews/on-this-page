<script lang="ts">
  import Button from '../Button/Button.svelte';

  type PageLink = {
    id: string;
    label: string;
  };

  let {
    root,
    stickyTop = 0
  }: {
    /** Element containing the in-page links (e.g. `<a href="#maps">Heat maps</a>`). It is the only source of buttons. */
    root: ParentNode;
    /** Distance in px from the top of the viewport at which the bar sticks (e.g. a fixed site header). */
    stickyTop?: number;
  } = $props();

  let navElement = $state<HTMLElement>();
  let carouselElement = $state<HTMLUListElement>();
  let activeLinkId = $state<string>();
  let isNavigating = $state(false);

  /* The button list: ids and labels read straight from the links inside the root. Nothing else on the page is consulted. */
  const pageLinks = $derived.by(() => {
    const toPageLink = (link: HTMLAnchorElement): PageLink => ({
      id: decodeURIComponent(link.getAttribute('href')?.slice(1) ?? ''),
      label: link.textContent?.trim() ?? ''
    });

    const hasIdAndLabel = ({ id, label }: PageLink) => id !== '' && label !== '';

    const isFirstWithId = (pageLink: PageLink, index: number, allPageLinks: PageLink[]) =>
      allPageLinks.findIndex((otherPageLink) => otherPageLink.id === pageLink.id) === index;

    return Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
      .map(toPageLink)
      .filter(hasIdAndLabel)
      .filter(isFirstWithId);
  });

  const getScrollBehavior = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  /* Targets are only looked up when needed, so a button never depends on its target existing */
  const findTarget = (id: string) =>
    document.getElementById(id) ?? document.querySelector<HTMLElement>(`[name="${CSS.escape(id)}"]`);

  /* Work out which link is active, in both scroll directions.
     Paused while a click-initiated scroll is running; when it ends this effect re-runs and re-syncs. */
  $effect(() => {
    if (isNavigating) return;

    const watchedTargets = pageLinks.flatMap(({ id }) => {
      const element = findTarget(id);
      return element ? [{ id, element }] : [];
    });
    if (watchedTargets.length === 0) return;

    const findActiveLinkId = () => {
      const halfwayLine = window.innerHeight / 2;
      const targetsAboveHalfway = watchedTargets.filter(
        ({ element }) => element.getBoundingClientRect().top <= halfwayLine
      );
      return (targetsAboveHalfway.at(-1) ?? watchedTargets[0]).id;
    };

    const updateActiveLink = () => {
      activeLinkId = findActiveLinkId();
    };

    /* The bottom margin shrinks the observed area to the top half of the viewport,
       so each target triggers a callback as it crosses the 50% line going down or up. */
    const observer = new IntersectionObserver(updateActiveLink, {
      rootMargin: '0px 0px -50% 0px',
      threshold: 0
    });

    watchedTargets.forEach(({ element }) => observer.observe(element));
    updateActiveLink();

    return () => observer.disconnect();
  });

  /* Slide the active button into view, scrolling the carousel only (not the page) */
  $effect(() => {
    if (!carouselElement || !activeLinkId) return;

    const activeButton = carouselElement.querySelector<HTMLElement>(
      `[data-anchor-id="${CSS.escape(activeLinkId)}"]`
    );
    if (!activeButton) return;

    const centredScrollPosition =
      activeButton.offsetLeft - (carouselElement.clientWidth - activeButton.offsetWidth) / 2;

    carouselElement.scrollTo({ left: centredScrollPosition, behavior: getScrollBehavior() });
  });

  /* Sticky only works within the element's parent, and the nav's parent is the mount target (as tall as the nav).
     So the mount target itself is made sticky: its parent is the full-height article body. */
  $effect(() => {
    const stickyHost = navElement?.parentElement;
    if (!stickyHost) return;

    stickyHost.style.position = 'sticky';
    stickyHost.style.top = `${stickyTop}px`;
    stickyHost.style.zIndex = '10';

    return () => {
      stickyHost.style.position = '';
      stickyHost.style.top = '';
      stickyHost.style.zIndex = '';
    };
  });

  /* Navigation ends when scroll events stop for a moment, or as soon as the user scrolls themselves */
  const finishNavigationWhenScrollSettles = () => {
    const settleDelayInMilliseconds = 150;
    const userScrollEvents = ['wheel', 'touchstart', 'keydown'];
    let settleTimer: ReturnType<typeof setTimeout>;

    const finishNavigation = () => {
      clearTimeout(settleTimer);
      window.removeEventListener('scroll', restartSettleTimer);
      userScrollEvents.forEach((eventName) => window.removeEventListener(eventName, finishNavigation));
      isNavigating = false;
    };

    const restartSettleTimer = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(finishNavigation, settleDelayInMilliseconds);
    };

    window.addEventListener('scroll', restartSettleTimer, { passive: true });
    userScrollEvents.forEach((eventName) =>
      window.addEventListener(eventName, finishNavigation, { passive: true })
    );
    restartSettleTimer();
  };

  const scrollToLink = ({ id }: PageLink) => {
    const target = findTarget(id);
    if (!target) return;

    activeLinkId = id;
    isNavigating = true;
    finishNavigationWhenScrollSettles();

    const stickyBarHeight = (navElement?.offsetHeight ?? 0) + stickyTop;
    const breathingSpace = 16;
    const targetScrollPosition =
      target.getBoundingClientRect().top + window.scrollY - stickyBarHeight - breathingSpace;

    window.scrollTo({ top: targetScrollPosition, behavior: getScrollBehavior() });
  };
</script>

{#if pageLinks.length > 0}
  <nav
    class="on-this-page"
    aria-label="On this page"
    bind:this={navElement}
  >
    <!-- role="list" keeps the list semantics in Safari/VoiceOver, which drops them when list-style is none -->
    <!-- svelte-ignore a11y_no_redundant_roles -->
    <ul class="on-this-page__carousel" role="list" bind:this={carouselElement}>
      {#each pageLinks as pageLink (pageLink.id)}
        {@const isActive = pageLink.id === activeLinkId}
        <li class="on-this-page__item">
          <Button
            class="on-this-page__button"
            variant={isActive ? 'primary' : 'secondary'}
            size="medium"
            label={pageLink.label}
            aria-current={isActive ? 'location' : undefined}
            data-anchor-id={pageLink.id}
            onclick={() => scrollToLink(pageLink)}
          />
        </li>
      {/each}
    </ul>
  </nav>
{/if}

<style lang="scss">
  .on-this-page {
    --on-this-page-background: #ffffff;
    --on-this-page-active-background: #99beeb;
    --on-this-page-active-text: #000000;
    --on-this-page-default-background: #f2f2f2;
    --on-this-page-default-text: #000000;

    :global([data-scheme='dark']) & {
      --on-this-page-background: #0f0f0f;
      --on-this-page-active-background: #8fbfff;
      --on-this-page-active-text: #000000;
      --on-this-page-default-background: #272727;
      --on-this-page-default-text: #ebebeb;
    }

    width: 100%;
    overflow: hidden;
    background-color: var(--on-this-page-background);
  }

  .on-this-page__item {
    flex-shrink: 0;
    list-style: none;
  }

  .on-this-page__carousel {
    position: relative; /* makes offsetLeft relative to the carousel */
    list-style: none;
    margin: 0;
    display: flex;
    gap: 8px;
    padding: 0 8px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    /* Centre the buttons when they fit. Unlike `justify-content: center`, auto margins
       collapse to zero when the content overflows, so the first button stays reachable. */
    > :global(:first-child) {
      margin-inline-start: auto;
    }

    > :global(:last-child) {
      margin-inline-end: auto;
    }
  }

  /* Re-map the button's tokens. The extra classes beat the button's own dark-mode selector. */
  .on-this-page :global(.wcl-btn.on-this-page__button) {
    flex-shrink: 0;
    white-space: nowrap;

    --btn-primary-bg: var(--on-this-page-active-background);
    --btn-primary-text: var(--on-this-page-active-text);
    --btn-primary-hover: var(--on-this-page-active-background);
    --btn-primary-hover-text: var(--on-this-page-active-text);
    --btn-primary-active: var(--on-this-page-active-background);
    --btn-primary-active-text: var(--on-this-page-active-text);

    --btn-secondary-bg: var(--on-this-page-default-background);
    --btn-secondary-text: var(--on-this-page-default-text);
  }
</style>