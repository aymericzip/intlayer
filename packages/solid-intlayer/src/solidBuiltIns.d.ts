import type { Component, ValidComponent } from 'solid-js';
import type { SolidElement } from './solidTypes';

type DynamicProps = {
  /** Component, or name of an intrinsic element (not a type in Solid 2). */
  component: ValidComponent | string;
  children?: SolidElement;
  [prop: string]: unknown;
};

type BoundaryProps = { fallback?: SolidElement; children: SolidElement };

/**
 * Solid JSX compiler built-ins. Used as a JSX tag and left unimported, each is
 * imported by the compiler of the consuming app from its own web runtime
 * (`solid-js/web` in Solid 1, `@solidjs/web` in Solid 2), so this package never
 * pins one of those modules.
 *
 * Use them only as JSX tags — a value reference is not rewritten. `Suspense`
 * exists in Solid 1 only and `Loading` in Solid 2 only: keep each behind an
 * `isSolidTwo` branch so the other never evaluates.
 */
declare global {
  const Dynamic: Component<DynamicProps>;
  const Suspense: Component<BoundaryProps>;
  const Loading: Component<BoundaryProps>;
}
