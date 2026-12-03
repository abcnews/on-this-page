<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  export interface Props extends HTMLButtonAttributes {
    /** The style variant of the button */
    variant?: 'primary' | 'secondary';
    /** The size of the button */
    size?: 'small' | 'medium' | 'large';
    /** Optional label text. Specify this or `children`. */
    label?: string;
    /** Optional icon snippet */
    icon?: import('svelte').Snippet;
    /** Position of the icon relative to the text */
    iconPosition?: 'left' | 'right';
    /** The content to display inside the button. Specify this or `label`. */
    children?: import('svelte').Snippet;
  }

  let {
    variant = 'primary',
    size = 'large',
    disabled = false,
    label,
    icon,
    iconPosition = 'left',
    children,
    class: className = '',
    ...rest
  }: Props = $props();
</script>

<button class="wcl-btn wcl-btn--{variant} wcl-btn--{size} {className}" {disabled} {...rest}>
  {#if icon && iconPosition === 'left'}
    {@render icon()}
  {/if}
  {#if label}
    {label}
  {/if}
  {#if children}
    {@render children()}
  {/if}
  {#if icon && iconPosition === 'right'}
    {@render icon()}
  {/if}
</button>

<style lang="scss">
  .wcl-btn {
    /* Standalone tokens */
    --btn-primary-bg: #10316a;
    --btn-primary-text: #ffffff;
    --btn-primary-hover: #cfd6e1;
    --btn-primary-hover-text: #000;
    --btn-primary-active: #afbacd;
    --btn-primary-active-text: #000;

    --btn-secondary-bg: #e7eaf0;
    --btn-secondary-text: #000000;
    --btn-secondary-hover: #10316a;
    --btn-secondary-hover-text: #ffffff;
    --btn-secondary-active: #60769c;
    --btn-secondary-active-text: #ffffff;

    --btn-disabled-bg: rgba(0, 0, 0, 0.05);
    --btn-disabled-text: #93979f;
    --colour-focus: #0058e5;

    :global([data-scheme='dark']) & {
      --btn-primary-bg: #a0beeb;
      --btn-primary-text: #000000;
      --btn-primary-hover: #20262f;
      --btn-primary-hover-text: #ebebeb;
      --btn-primary-active: #60769c;
      --btn-primary-active-text: #ebebeb;

      --btn-secondary-bg: #252930;
      --btn-secondary-text: #ebebeb;
      --btn-secondary-hover: #a0beeb;
      --btn-secondary-hover-text: #000000;
      --btn-secondary-active: #60769c;
      --btn-secondary-active-text: #000;

      --btn-disabled-bg: rgba(255, 255, 255, 0.1);
      --btn-disabled-text: #666666;
      --colour-focus: #a0beeb;
    }

    /* Base styles */
    border-radius: 100px;
    display: flex;
    width: fit-content;
    height: 48px;
    padding: 12px 18px;
    justify-content: center;
    align-items: center;
    gap: 4px;
    font-family: 'wclSans', sans-serif;
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    border: 1px solid transparent;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      transform 0.1s ease;
    text-decoration: none;

    /* Sizes */
    &.wcl-btn--large {
      height: 48px;
      padding: 12px 18px;
      font-size: 16px;
      line-height: 1.5;
    }

    &.wcl-btn--medium {
      height: 40px;
      padding: 8px 16px;
      font-size: 14px;
      line-height: 1.35;
    }

    &.wcl-btn--small {
      height: 32px;
      padding: 6px 12px;
      font-size: 14px;
      line-height: 1.35;
    }

    &:disabled {
      cursor: not-allowed;
      color: var(--btn-disabled-text);
      background-color: var(--btn-disabled-bg);
    }

    &:focus-visible {
      outline: 2px solid var(--colour-focus);
      outline-offset: 2px;
      border: 1px solid #000;
    }

    /* Primary variant */
    &.wcl-btn--primary:not(:disabled) {
      background-color: var(--btn-primary-bg);
      color: var(--btn-primary-text);

      &:hover {
        background-color: var(--btn-primary-hover);
        color: var(--btn-primary-hover-text);
      }

      &:active {
        background-color: var(--btn-primary-active);
        color: var(--btn-primary-active-text);
      }
    }

    /* Secondary variant */
    &.wcl-btn--secondary:not(:disabled) {
      background-color: var(--btn-secondary-bg);
      color: var(--btn-secondary-text);

      &:hover {
        background-color: var(--btn-secondary-hover);
        color: var(--btn-secondary-hover-text);
      }

      &:active {
        background-color: var(--btn-secondary-active);
        color: var(--btn-secondary-active-text);
      }
    }
  }
</style>
