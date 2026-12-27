import { Check, Link as LinkIcon } from '@components/Icons';
import { cn } from '@utils/cn';
import { getNodeText } from '@utils/getNodeText';
import { playSound } from '@utils/playSound';
import {
  type FC,
  type HTMLAttributes,
  type JSX,
  useEffect,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { PopoverStatic } from '../Popover/static';

const styledHeading = `relative scroll-mb-8 scroll-mt-[30vh] scroll-p-8`;

/**
 * Styled H1 Component
 *
 * Primary heading component for page titles and main content headers.
 * Does not include clickable anchor functionality.
 */
const StyledH1: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => <h1 className={cn('text-3xl', className)} {...props} />;

/**
 * Styled H2 Component
 *
 * Secondary heading component with anchor link functionality when wrapped.
 * Used for major section headers in content.
 */
const StyledH2: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => (
  <h2 className={cn('mb-2 text-2xl', styledHeading, className)} {...props} />
);

/**
 * Styled H3 Component
 *
 * Tertiary heading component with anchor link functionality when wrapped.
 * Used for subsection headers in content.
 */
const StyledH3: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => (
  <h3 className={cn('mb-2 text-xl', styledHeading, className)} {...props} />
);

/**
 * Styled H4 Component
 *
 * Quaternary heading component with anchor link functionality when wrapped.
 * Used for minor section headers in content.
 */
const StyledH4: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => <h4 className={cn('text-lg', styledHeading, className)} {...props} />;

/**
 * Styled H5 Component
 *
 * Fifth-level heading component with anchor link functionality when wrapped.
 * Used for detailed subsection headers in content.
 */
const StyledH5: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => <h5 className={cn('text-base', styledHeading, className)} {...props} />;

const StyledH6: FC<HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => (
  <h6 className={cn('ms-3 text-base', styledHeading, className)} {...props} />
);

/**
 * Props for heading components
 */
export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /**
   * Whether the heading should be clickable with anchor link functionality.
   * Enables copy-to-clipboard URL behavior and smooth scrolling.
   * @default false
   */
  isClickable?: boolean;
};

/**
 * Internal props for the HeadingWrapper component
 */
interface HeadingGlobalProps extends HeadingProps {
  /** The styled heading component to render */
  H: FC<HTMLAttributes<HTMLHeadingElement>>;
}

type HeadingType = (props: HeadingGlobalProps) => JSX.Element;

/**
 * Utility function to generate URL-friendly ID from heading text
 * @param children - The heading text content
 * @returns URL-friendly string for use as element ID
 */
const getId = (children: string) =>
  String(children)
    // replace accents
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // replace spaces
    .replace(/\s+/g, '-')
    .toLowerCase();

/**
 * Utility function to smoothly scroll to an element by ID
 * @param id - The element ID to scroll to
 */
const scrollToHash = (id: string) => {
  const element = document.getElementById(id);
  const offset = 150;
  const y =
    (element?.getBoundingClientRect()?.top ?? 0) + window.scrollY - offset;

  window.scrollTo({ top: y, behavior: 'smooth' });
};

/** How long the check icon replaces the link icon after a copy, in ms. */
const COPIED_FEEDBACK_DURATION = 1500;

/**
 * Copies the current page URL with the heading's fragment and scrolls to it.
 * @returns Whether the link reached the clipboard.
 */
const copySectionLink = async (id: string): Promise<boolean> => {
  const url = new URL(window.location.href);
  url.hash = id;
  scrollToHash(id);

  try {
    await navigator.clipboard.writeText(url.href);
    playSound('copy');
    return true;
  } catch {
    // The section can still be reached if the browser denies clipboard access.
    return false;
  }
};

/**
 * Heading followed by a copy-link button whose hover and focus popover
 * describes it, like the action icons of the documentation header.
 *
 * The heading's `aria-label` keeps the popover text out of its accessible
 * name, and the popover content only mounts on first hover or focus, so the
 * server-rendered heading text stays clean.
 */
const LinkedHeading: FC<HeadingGlobalProps & { id: string }> = ({
  H,
  id,
  children,
  className,
  ...props
}) => {
  const { label, title, description } = useIntlayer('heading-link');
  const [isDetailMounted, setIsDetailMounted] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const headingLabel =
    props['aria-label'] ?? (getNodeText(children) || undefined);

  const mountDetail = () => setIsDetailMounted(true);
  const copyLink = async () => setIsCopied(await copySectionLink(id));

  useEffect(() => {
    if (!isCopied) return;

    const timer = window.setTimeout(
      () => setIsCopied(false),
      COPIED_FEEDBACK_DURATION
    );
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  return (
    <H
      id={id}
      aria-label={headingLabel}
      className={cn('group/heading', className)}
      {...props}
    >
      {children}
      <span className="whitespace-nowrap before:content-['\00a0']">
        <PopoverStatic
          identifier="heading-link"
          className="inline-flex align-middle"
          onPointerEnter={mountDetail}
          onFocus={mountDetail}
        >
          <Button
            variant="hoverable"
            size="icon-sm"
            color="text"
            Icon={isCopied ? Check : LinkIcon}
            iconClassName="size-4"
            label={null}
            aria-label={label({ heading: headingLabel ?? id }).value}
            onClick={copyLink}
            // Revealed by hovering the heading with a mouse; always shown on
            // touch screens, which have no hover.
            className="p-2 text-text/70 transition-colors pointer-fine:text-text/0 pointer-fine:group-hover/heading:text-text/70 pointer-fine:hover:text-text pointer-fine:focus-visible:text-text"
          />
          <PopoverStatic.Detail
            identifier="heading-link"
            xAlign="end"
            isFocusable={false}
            // Same look as the documentation header popovers; the trailing
            // classes undo the typography inherited from the heading.
            className="flex min-w-64 flex-col gap-3 p-3 text-start text-sm font-normal tracking-normal text-pretty whitespace-normal"
          >
            {isDetailMounted && (
              <>
                <strong>{title}</strong>
                <p className="text-muted-foreground">{description}</p>
              </>
            )}
          </PopoverStatic.Detail>
        </PopoverStatic>
      </span>
    </H>
  );
};

/**
 * HeadingWrapper Component
 *
 * Internal wrapper component that adds anchor link functionality to headings.
 * Handles ID generation, click-to-copy URL behavior, and smooth scrolling.
 *
 * @component
 * @accessibility
 * - Generates URL-friendly IDs for deep linking
 * - Provides accessible labels for anchor link functionality
 * - Maintains proper heading hierarchy and semantics
 * - Supports keyboard navigation and screen readers
 */
const HeadingWrapper: HeadingType = ({
  H,
  children,
  className,
  isClickable,
  id = typeof children === 'string' ? getId(children) : undefined,
  ...props
}) => {
  if (isClickable && id) {
    return (
      <LinkedHeading H={H} id={id} className={className} {...props}>
        {children}
      </LinkedHeading>
    );
  }
  return (
    <H id={id} className={className} {...props}>
      {children}
    </H>
  );
};

/**
 * H1 Component
 *
 * Primary page heading component. Does not include clickable anchor functionality
 * as it's typically used for main page titles rather than content sections.
 *
 * @example
 * ```tsx
 * <H1>Welcome to Our Website</H1>
 * <H1 className="text-blue-600">Custom Styled Title</H1>
 * ```
 */
export const H1: FC<HeadingProps> = ({ isClickable: _, ...props }) => (
  <StyledH1 {...props} />
);

/**
 * H2 Component
 *
 * Secondary heading component with optional anchor link functionality.
 * Perfect for major section headers with deep-linking capabilities.
 *
 * @example
 * ```tsx
 * <H2>Getting Started</H2>
 * <H2 isClickable>API Reference</H2>
 * ```
 */
export const H2: FC<HeadingProps> = ({ isClickable = false, ...props }) => (
  <HeadingWrapper H={StyledH2} isClickable={isClickable} {...props} />
);

/**
 * H3 Component
 *
 * Tertiary heading component with optional anchor link functionality.
 * Used for subsection headers within major sections.
 *
 * @example
 * ```tsx
 * <H3>Configuration Options</H3>
 * <H3 isClickable>Advanced Settings</H3>
 * ```
 */
export const H3: FC<HeadingProps> = ({ isClickable = false, ...props }) => (
  <HeadingWrapper H={StyledH3} isClickable={isClickable} {...props} />
);

/**
 * H4 Component
 *
 * Fourth-level heading component with optional anchor link functionality.
 * Used for detailed section organization.
 *
 * @example
 * ```tsx
 * <H4>Implementation Details</H4>
 * <H4 isClickable>Code Examples</H4>
 * ```
 */
export const H4: FC<HeadingProps> = ({ isClickable = false, ...props }) => (
  <HeadingWrapper H={StyledH4} isClickable={isClickable} {...props} />
);

/**
 * H5 Component
 *
 * Fifth-level heading component with optional anchor link functionality.
 * Used for fine-grained content organization.
 *
 * @example
 * ```tsx
 * <H5>Technical Notes</H5>
 * <H5 isClickable>Best Practices</H5>
 * ```
 */
export const H5: FC<HeadingProps> = ({ isClickable = false, ...props }) => (
  <HeadingWrapper H={StyledH5} isClickable={isClickable} {...props} />
);

export const H6: FC<HeadingProps> = ({ isClickable = false, ...props }) => (
  <HeadingWrapper H={StyledH6} isClickable={isClickable} {...props} />
);
