import type { ClassValue } from './types';

/**
 * Text of a class value, without merging: strings are kept, arrays are joined
 * and objects give their keys with a truthy value.
 */
export const resolveClassValue = (value: ClassValue): string => {
  if (!value || value === true) return '';
  if (typeof value !== 'object') return String(value);

  const classNames = Array.isArray(value)
    ? value.map(resolveClassValue)
    : Object.entries(value).map(([className, isEnabled]) =>
        isEnabled ? className : ''
      );

  return classNames.filter(Boolean).join(' ');
};
