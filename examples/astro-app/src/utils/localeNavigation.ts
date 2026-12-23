import { navigate } from 'astro:transitions/client';
import { getLocalizedUrl, type LocalesValues } from 'intlayer';

/** Switch the pre-rendered page, keeping the reader on the same section. */
export const navigateToLocale = async (
  locale: LocalesValues
): Promise<void> => {
  const { pathname, search, hash } = window.location;
  const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
  const section = [
    ...document.querySelectorAll<HTMLElement>('section[id]'),
  ].find((element) => element.getBoundingClientRect().bottom > headerHeight);
  const offset = section?.getBoundingClientRect().top ?? 0;
  const scrollPosition = window.scrollY;

  // Navigate without the fragment so the router does not jump to its target.
  await navigate(getLocalizedUrl(`${pathname}${search}`, locale));
  const newSection = section && document.getElementById(section.id);
  window.scrollTo({
    top: newSection
      ? window.scrollY + newSection.getBoundingClientRect().top - offset
      : scrollPosition,
    behavior: 'instant',
  });
  if (hash) history.replaceState(history.state, '', hash);
};
