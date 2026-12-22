import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

/** Names of the icons of the showcase, all drawn on a 24px grid. */
export type IconName =
  | 'arrowUpRight'
  | 'arrowRight'
  | 'sun'
  | 'moon'
  | 'globe'
  | 'chevronDown'
  | 'check'
  | 'copy'
  | 'info';

/** Arrows point the other way on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_ICONS: ReadonlySet<IconName> = new Set([
  'arrowUpRight',
  'arrowRight',
]);

/**
 * A line icon, set on an `<svg>`: `<svg appIcon="sun" class="text-neutral">`.
 * The element keeps the classes and the size it is given.
 */
@Component({
  selector: 'svg[appIcon]',
  template: `
    @switch (appIcon()) {
      @case ('arrowUpRight') {
        <svg:path d="M7 17 17 7M7 7h10v10" />
      }
      @case ('arrowRight') {
        <svg:path d="M5 12h14M13 6l6 6-6 6" />
      }
      @case ('sun') {
        <svg:circle cx="12" cy="12" r="4" />
        <svg:path
          d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        />
      }
      @case ('moon') {
        <svg:path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      }
      @case ('globe') {
        <svg:circle cx="12" cy="12" r="10" />
        <svg:path
          d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"
        />
      }
      @case ('chevronDown') {
        <svg:path d="m6 9 6 6 6-6" />
      }
      @case ('check') {
        <svg:path d="M20 6 9 17l-5-5" />
      }
      @case ('copy') {
        <svg:rect width="14" height="14" x="8" y="8" rx="2" />
        <svg:path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      }
      @case ('info') {
        <svg:circle cx="12" cy="12" r="9" />
        <svg:path d="M12 16v-4M12 8h.01" />
      }
    }
  `,
  host: {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[class.rtl:-scale-x-100]': 'isDirectional()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  readonly appIcon = input.required<IconName>();
  /** Width and height, in pixels. */
  readonly size = input(16);

  protected readonly isDirectional = computed(() =>
    DIRECTIONAL_ICONS.has(this.appIcon())
  );
}

/** The Intlayer mark: three bars, as on intlayer.org. */
@Component({
  selector: 'svg[appIntlayerMark]',
  template: `
    <svg:rect x="5" y="1" width="335" height="90" rx="45" />
    <svg:rect x="5" y="176" width="470" height="90" rx="45" />
    <svg:rect x="5" y="349" width="270" height="90" rx="45" />
  `,
  host: {
    viewBox: '0 0 480 448',
    width: '18',
    height: '17',
    fill: 'currentColor',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntlayerMark {}

/**
 * The Angular shield, in the current color: the letter is cut out of the
 * shield, its crossbar hole filled again (`evenodd`).
 */
@Component({
  selector: 'svg[appAngularMark]',
  template: `
    <svg:path
      fill-rule="evenodd"
      d="M125 30 31.9 63.2l14.2 123.1L125 230l78.9-43.7 14.2-123.1L125 30Zm0 22.1-58.2 130.5h21.7l11.7-29.2h49.4l11.7 29.2h21.7L125 52.1Zm17 83.3h-34l17-40.9 17 40.9Z"
    />
  `,
  host: {
    viewBox: '20 20 210 210',
    width: '16',
    height: '16',
    fill: 'currentColor',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AngularMark {}
