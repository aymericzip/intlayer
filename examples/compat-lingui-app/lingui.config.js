/** Read by the Lingui macros. The catalogs are the ones Intlayer reads. */
export default {
  sourceLocale: 'en',
  locales: ['en', 'fr', 'es'],
  catalogs: [{ path: 'src/locales/{locale}/messages', include: ['src'] }],
};
