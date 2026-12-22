import type { ReactElement, ReactNode } from 'react';

// No React context here: `TransWithoutContext` renders in Server Components

/** Text content of a React tree. */
export const nodesToString = (
  children: ReactNode,
  _i18nOptions?: unknown,
  _i18n?: unknown,
  _i18nKey?: string
): string => {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  if (!children) return '';
  if (Array.isArray(children)) {
    return children.map((child) => nodesToString(child)).join('');
  }
  const childElement = children as ReactElement<{
    children?: ReactNode;
  }>;

  if (childElement.props?.children) {
    return nodesToString(childElement.props.children);
  }

  return '';
};
