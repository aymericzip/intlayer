import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const tmsQuestionsContent = {
  key: 'tms-questions',
  title: 'TMS questions',
  description:
    'Questions added around those of `tms-landing-faq`: general ones first, practical ones last.',
  content: {
    generalQuestions: [
      {
        question: draft({
          en: 'What is a translation management system (TMS)?',
          fr: 'Qu’est-ce qu’un TMS (système de gestion des traductions) ?',
        }),
        answer: draft({
          en: 'A TMS is the tool where a team translates, reviews and publishes the texts of a product in several languages. It shows what is missing, who has to review what, and sends the translations back to the app.',
          fr: 'Un TMS est l’outil où une équipe traduit, relit et publie les textes d’un produit en plusieurs langues. Il montre ce qui manque, qui doit relire quoi, et renvoie les traductions vers l’application.',
        }),
      },
      {
        question: draft({
          en: 'Do I need a TMS on top of an i18n library?',
          fr: 'Faut-il un TMS en plus d’une librairie i18n ?',
        }),
        answer: draft({
          en: 'An i18n library displays the right language in your app. A TMS lets your team manage the translations. With most tools you need both, and you have to keep them in sync. Intlayer does both jobs on the same content.',
          fr: 'Une librairie i18n affiche la bonne langue dans votre application. Un TMS permet à votre équipe de gérer les traductions. Avec la plupart des outils, il faut les deux et les garder synchronisés. Intlayer fait les deux, sur le même contenu.',
        }),
      },
      {
        question: draft({
          en: 'Is there an open source TMS I can self-host?',
          fr: 'Existe-t-il un TMS open source à héberger soi-même ?',
        }),
        answer: draft({
          en: 'Yes. Intlayer is open source under the Apache 2.0 license, Studio included. You can run it on your own servers with Docker, with no license to pay and no limit on seats, words or projects.',
          fr: 'Oui. Intlayer est open source sous licence Apache 2.0, Studio compris. Vous pouvez l’installer sur vos serveurs avec Docker, sans licence à payer ni limite d’utilisateurs, de mots ou de projets.',
        }),
      },
    ],
    practicalQuestions: [
      {
        question: draft({
          en: 'How do I migrate from Crowdin or Lokalise?',
          fr: 'Comment migrer depuis Crowdin ou Lokalise ?',
        }),
        answer: draft({
          en: 'Export your translations as JSON or PO files, then tell Intlayer where they are in intlayer.config.ts. Your keys and your i18n library stay the same, and you can move your components to Intlayer later, one by one.',
          fr: 'Exportez vos traductions en fichiers JSON ou PO, puis indiquez leur emplacement dans intlayer.config.ts. Vos clés et votre librairie i18n ne changent pas, et vous pourrez passer vos composants à Intlayer plus tard, un par un.',
        }),
      },
      {
        question: draft({
          en: 'How do I automate translations in CI/CD?',
          fr: 'Comment automatiser les traductions en CI/CD ?',
        }),
        answer: draft({
          en: 'Run intlayer fill in your pipeline, for example on each pull request. It translates only what is new or missing. Then intlayer test lists any translation that is still missing.',
          fr: 'Lancez intlayer fill dans votre pipeline, par exemple à chaque pull request. La commande traduit seulement ce qui est nouveau ou manquant. Ensuite, intlayer test liste les traductions encore absentes.',
        }),
      },
      {
        question: draft({
          en: 'Can I change a translation without redeploying?',
          fr: 'Peut-on modifier une traduction sans redéployer ?',
        }),
        answer: draft({
          en: 'Yes, with intlayer live. It runs next to your app and sends it the texts published in Studio. Open pages update without a reload.',
          fr: 'Oui, avec intlayer live. La commande tourne à côté de votre application et lui envoie les textes publiés dans Studio. Les pages ouvertes changent sans rechargement.',
        }),
      },
      {
        question: draft({
          en: 'Can I manage translations from Claude, Cursor or ChatGPT?',
          fr: 'Peut-on gérer ses traductions depuis Claude, Cursor ou ChatGPT ?',
        }),
        answer: draft({
          en: 'Yes. The Intlayer MCP server gives your AI assistant access to your Studio project, so it can read and edit your content. Agent Skills also teach coding agents how to use Intlayer in your code.',
          fr: 'Oui. Le serveur MCP d’Intlayer donne à votre assistant IA l’accès à votre projet Studio : il peut lire et modifier votre contenu. Les Agent Skills apprennent aussi aux agents de code à utiliser Intlayer dans votre projet.',
        }),
      },
      {
        question: draft({
          en: 'Which frameworks does Intlayer support?',
          fr: 'Quels frameworks Intlayer prend-il en charge ?',
        }),
        answer: draft({
          en: 'React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Astro, React Native and Node.js servers, among others. Intlayer only covers JavaScript and TypeScript: for PHP, Java or native mobile apps, choose another TMS.',
          fr: 'React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Astro, React Native et les serveurs Node.js, entre autres. Intlayer couvre uniquement JavaScript et TypeScript : pour PHP, Java ou une application mobile native, choisissez un autre TMS.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default tmsQuestionsContent;
