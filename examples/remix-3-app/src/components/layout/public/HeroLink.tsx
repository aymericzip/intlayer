import { useTracker } from 'remix-intlayer/analytics';
import { clientEntry, type Handle, on } from 'remix/component';
import { ArrowRightIcon, ArrowUpRightIcon } from '../../ui/public/icons';

type HeroLinkProps = {
  href: string;
  label: string;
  class: string;
  /** Goal sent on click, listed in the Signals section of the Analytics page. */
  signal: string;
  /** Opens in a new tab. */
  isExternal?: boolean;
};

/** An action of the hero, whose clicks are tracked. */
export const HeroLink = clientEntry(
  import.meta.url,
  function HeroLink(handle: Handle<HeroLinkProps>) {
    const { track } = useTracker();

    return () => (
      <a
        href={handle.props.href}
        target={handle.props.isExternal ? '_blank' : undefined}
        rel={handle.props.isExternal ? 'noopener' : undefined}
        class={handle.props.class}
        mix={on('click', () => track(handle.props.signal))}
      >
        {handle.props.label}
        {handle.props.isExternal ? <ArrowUpRightIcon /> : <ArrowRightIcon />}
      </a>
    );
  }
);
