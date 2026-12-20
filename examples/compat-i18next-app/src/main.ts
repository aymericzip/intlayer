import i18next from './i18n';
import './app.css';

const LOCALE_NAMES = { en: 'English', fr: 'Français', es: 'Español' };

const application = document.getElementById('app')!;
let count = 0;

const createElement = <TagName extends keyof HTMLElementTagNameMap>(
  tagName: TagName,
  properties: Partial<HTMLElementTagNameMap[TagName]>,
  children: Node[] = []
): HTMLElementTagNameMap[TagName] => {
  const element = Object.assign(
    document.createElement(tagName),
    properties
  ) as HTMLElementTagNameMap[TagName];

  element.append(...children);

  return element;
};

const createLocaleSwitcher = () =>
  createElement('div', { className: 'locale-switcher' }, [
    createElement(
      'select',
      {
        ariaLabel: i18next.t('language'),
        onchange: (event) =>
          i18next.changeLanguage((event.target as HTMLSelectElement).value),
      },
      Object.entries(LOCALE_NAMES).map(([localeCode, name]) =>
        createElement('option', {
          value: localeCode,
          textContent: name,
          selected: localeCode === i18next.language,
        })
      )
    ),
  ]);

const render = () => {
  const features = i18next.t('home:features', {
    returnObjects: true,
  }) as string[];

  document.documentElement.lang = i18next.language;
  application.replaceChildren(
    createLocaleSwitcher(),
    createElement('h1', { textContent: i18next.t('home:title') }),
    createElement('p', {
      textContent: i18next.t('home:greeting', { name: 'Ada' }),
    }),
    createElement('button', {
      type: 'button',
      textContent: i18next.t('counter:clicks', { count }),
      onclick: () => {
        count += 1;
        render();
      },
    }),
    createElement(
      'ul',
      { className: 'features' },
      features.map((feature) => createElement('li', { textContent: feature }))
    )
  );
};

i18next.on('languageChanged', render);
render();
