import { localize } from 'react-intlayer/navigation';
import { useNavigate } from 'react-router';

/**
 * React Router's `useNavigate` for the current locale:
 * `navigate('/about')` goes to `/fr/about` in French.
 */
export const useLocalizedNavigate = localize(useNavigate);
