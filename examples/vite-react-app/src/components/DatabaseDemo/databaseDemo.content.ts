import { type Dictionary, insert, plural, t } from 'intlayer';

/**
 * Texts of the interface of the database demo. The posts themselves come from
 * Intlayer Database: a dictionary for the UI, a table for the data.
 */
const databaseDemoContent = {
  key: 'database-demo',

  content: {
    title: t({
      en: 'Intlayer Database',
      fr: 'Intlayer Database',
      es: 'Intlayer Database',
    }),
    description: t({
      en: 'These posts are read from the browser, in the current locale, from the publicRead tables declared in intlayer.config.ts.',
      fr: 'Ces articles sont lus depuis le navigateur, dans la langue courante, à partir des tables publicRead déclarées dans intlayer.config.ts.',
      es: 'Estos artículos se leen desde el navegador, en el idioma actual, a partir de las tablas publicRead declaradas en intlayer.config.ts.',
    }),
    loading: t({
      en: 'Loading…',
      fr: 'Chargement…',
      es: 'Cargando…',
    }),
    latestPosts: t({
      en: 'Latest posts — db.blogPost.list()',
      fr: 'Derniers articles — db.blogPost.list()',
      es: 'Últimos artículos — db.blogPost.list()',
    }),
    noPosts: t({
      en: 'No post yet: run `bun run db:seed` to create some.',
      fr: "Aucun article pour l'instant : lancez `bun run db:seed` pour en créer.",
      es: 'Todavía no hay artículos: ejecuta `bun run db:seed` para crearlos.',
    }),
    byAuthor: insert(
      t({
        en: 'By {{name}}',
        fr: 'Par {{name}}',
        es: 'Por {{name}}',
      })
    ),
    commentCount: plural({
      one: t({
        en: '{{count}} comment',
        fr: '{{count}} commentaire',
        es: '{{count}} comentario',
      }),
      other: t({
        en: '{{count}} comments',
        fr: '{{count}} commentaires',
        es: '{{count}} comentarios',
      }),
    }),
    abTest: {
      title: t({
        en: 'A/B test on the title — variant',
        fr: 'Test A/B sur le titre — variant',
        es: 'Prueba A/B del título — variant',
      }),
      description: t({
        en: 'The app picks the group of the visitor and passes it as `variant`. Group B only overrides the title; posts without the variant serve their base record.',
        fr: "L'application choisit le groupe du visiteur et le passe en `variant`. Le groupe B ne surcharge que le titre ; un article sans ce variant sert son enregistrement de base.",
        es: 'La aplicación elige el grupo del visitante y lo pasa como `variant`. El grupo B solo sobrescribe el título; los artículos sin la variante sirven su registro base.',
      }),
      groupA: t({
        en: 'Group A (default)',
        fr: 'Groupe A (default)',
        es: 'Grupo A (default)',
      }),
      groupB: t({
        en: 'Group B (short_title)',
        fr: 'Groupe B (short_title)',
        es: 'Grupo B (short_title)',
      }),
      servedVariant: t({
        en: 'Served variant',
        fr: 'Variant servi',
        es: 'Variante servida',
      }),
      baseRecord: t({
        en: 'base record',
        fr: 'enregistrement de base',
        es: 'registro base',
      }),
    },
    post: {
      title: t({
        en: 'Post — db.blogPost.get() with include',
        fr: 'Article — db.blogPost.get() avec include',
        es: 'Artículo — db.blogPost.get() con include',
      }),
      notFound: t({
        en: 'This post does not exist.',
        fr: "Cet article n'existe pas.",
        es: 'Este artículo no existe.',
      }),
      latestComments: t({
        en: 'Latest comments',
        fr: 'Derniers commentaires',
        es: 'Últimos comentarios',
      }),
      translationStatus: t({
        en: 'Translation status (withTranslationStatus)',
        fr: 'Statut des traductions (withTranslationStatus)',
        es: 'Estado de las traducciones (withTranslationStatus)',
      }),
      titleInEveryLocale: t({
        en: 'Title in every locale (read without locale)',
        fr: 'Titre dans chaque langue (lecture sans locale)',
        es: 'Título en cada idioma (lectura sin locale)',
      }),
      close: t({
        en: 'Close',
        fr: 'Fermer',
        es: 'Cerrar',
      }),
    },
    serverOnly: {
      title: t({
        en: 'Writes are server only',
        fr: 'Les écritures sont réservées au serveur',
        es: 'Las escrituras son solo del servidor',
      }),
      description: t({
        en: 'Same API in the browser, but db.<table>.insert() raises SERVER_ONLY before any request: the access key never reaches the bundle.',
        fr: "Même API dans le navigateur, mais db.<table>.insert() lève SERVER_ONLY avant toute requête : la clé d'accès n'entre jamais dans le bundle.",
        es: 'La misma API en el navegador, pero db.<table>.insert() lanza SERVER_ONLY antes de cualquier petición: la clave de acceso nunca entra en el bundle.',
      }),
      tryInsert: t({
        en: 'Call db.tag.insert() from the browser',
        fr: 'Appeler db.tag.insert() depuis le navigateur',
        es: 'Llamar a db.tag.insert() desde el navegador',
      }),
    },
    errorHint: t({
      en: 'Check that the backend runs, that editor.clientId is set and that the tables were pushed (intlayer config push).',
      fr: 'Vérifiez que le backend tourne, que editor.clientId est défini et que les tables ont été poussées (intlayer config push).',
      es: 'Comprueba que el backend esté en marcha, que editor.clientId esté definido y que las tablas se hayan enviado (intlayer config push).',
    }),
  },

  id: '6b218ed95fc16c1e8844e686',
} satisfies Dictionary;

export default databaseDemoContent;
