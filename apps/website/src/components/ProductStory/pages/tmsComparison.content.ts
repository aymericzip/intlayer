import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const tmsComparisonContent = {
  key: 'tms-comparison',
  title: 'TMS comparison',
  description:
    'Intlayer beside Crowdin and Lokalise. Each claim about them was checked in their documentation in December 2026.',
  content: {
    title: draft({
      en: 'Why developers switch to Intlayer',
      fr: 'Pourquoi les développeurs passent à Intlayer',
    }),
    platform: draft({ en: 'Platform', fr: 'Plateforme' }),
    intlayer: 'Intlayer',
    others: 'Crowdin / Lokalise',
    learnMore: draft({
      en: 'Read the documentation',
      fr: 'Lire la documentation',
    }),
    details: draft({ en: 'Learn more', fr: 'En savoir plus' }),
    rows: [
      {
        key: 'project',
        topic: draft({ en: 'Code and content', fr: 'Code et contenu' }),
        intlayer: draft({
          en: 'One project for everyone',
          fr: 'Un seul projet pour tous',
        }),
        others: draft({
          en: 'A separate service to sync with your code',
          fr: 'Un service séparé, à synchroniser avec le code',
        }),
        detail: draft({
          en: "Intlayer is both the i18n library of your app and the tool your team translates with. Developers work in the code, everyone else in Studio, on the same content at the same time. You don't need a TMS on top of an i18n library.",
          fr: 'Intlayer est à la fois la librairie i18n de votre application et l’outil de traduction de votre équipe. Les développeurs travaillent dans le code, les autres dans Studio, sur le même contenu et en même temps. Pas besoin d’un TMS en plus d’une librairie i18n.',
        }),
      },
      {
        key: 'automation',
        topic: draft({ en: 'Git and CI/CD', fr: 'Git et CI/CD' }),
        intlayer: draft({
          en: 'Commits, GitHub Actions, webhooks',
          fr: 'Commits, GitHub Actions, webhooks',
        }),
        others: draft({
          en: 'Translation files synced to Git',
          fr: 'Fichiers de traduction synchronisés avec Git',
        }),
        detail: draft({
          en: 'Connect GitHub, GitLab, Bitbucket, Codeberg or Gitee. Studio can commit edits to your content files, and start your CI or a webhook when content changes. In your pipeline or a Git hook, one command fills the missing translations.',
          fr: 'Connectez GitHub, GitLab, Bitbucket, Codeberg ou Gitee. Studio peut committer les modifications dans vos fichiers de contenu, et lancer votre CI ou un webhook quand un contenu change. Dans votre pipeline ou un hook Git, une commande complète les traductions manquantes.',
        }),
      },
      {
        key: 'ide',
        topic: draft({ en: 'Access to the code', fr: 'Accès au code' }),
        intlayer: draft({
          en: 'IDE built into Studio',
          fr: 'IDE intégré à Studio',
        }),
        others: draft({
          en: 'Translation editor',
          fr: 'Éditeur de traductions',
        }),
        detail: draft({
          en: 'Once your GitHub repository is connected, open it in the Studio IDE. You can read and edit the code around a text without leaving your browser.',
          fr: 'Une fois votre dépôt GitHub connecté, ouvrez-le dans l’IDE de Studio. Vous pouvez lire et modifier le code autour d’un texte sans quitter le navigateur.',
        }),
      },
      {
        key: 'hosting',
        topic: draft({ en: 'Hosting', fr: 'Hébergement' }),
        intlayer: draft({
          en: 'Cloud or self-hosted',
          fr: 'Cloud ou self-hosting',
        }),
        others: draft({ en: 'Cloud service', fr: 'Service cloud' }),
        detail: draft({
          en: 'Intlayer is open source. Run Studio, its API and its database on your own servers with Docker: one container for a small install, or one per service for production. No Intlayer Cloud account is needed.',
          fr: 'Intlayer est open source. Installez Studio, son API et sa base de données sur vos serveurs avec Docker : un seul conteneur pour une petite installation, ou un par service en production. Aucun compte Intlayer Cloud n’est nécessaire.',
        }),
      },
      {
        key: 'visual',
        topic: draft({ en: 'Visual editor', fr: 'Éditeur visuel' }),
        intlayer: draft({
          en: 'On your site, linked to your code',
          fr: 'Sur votre site, relié au code',
        }),
        others: draft({
          en: 'In-context, with a script to add',
          fr: 'En contexte, via un script à ajouter',
        }),
        detail: draft({
          en: 'Open your site, pick a text and rewrite it beside the page. The editor finds the right content by itself, and the page shows the change before you publish it.',
          fr: 'Ouvrez votre site, sélectionnez un texte et réécrivez-le à côté de la page. L’éditeur trouve seul le bon contenu, et la page montre la modification avant la publication.',
        }),
      },
      {
        key: 'live',
        topic: draft({ en: 'Live updates', fr: 'Mises à jour en direct' }),
        intlayer: draft({
          en: 'No rebuild, no redeploy',
          fr: 'Sans rebuild ni redéploiement',
        }),
        others: draft({
          en: 'Over the air, through an SDK',
          fr: 'Over-the-air, via un SDK',
        }),
        detail: draft({
          en: 'Run intlayer live next to your app: a text published in Studio reaches production right away. Open pages update without a reload, and your server renders the new text.',
          fr: 'Lancez intlayer live à côté de votre application : un texte publié dans Studio arrive aussitôt en production. Les pages ouvertes changent sans rechargement, et votre serveur affiche le nouveau texte.',
        }),
      },
      {
        key: 'media',
        topic: draft({ en: 'Images and Markdown', fr: 'Images et Markdown' }),
        intlayer: draft({
          en: 'Part of your content',
          fr: 'Intégrés à vos contenus',
        }),
        others: draft({
          en: 'Imported Markdown files',
          fr: 'Fichiers Markdown importés',
        }),
        detail: draft({
          en: 'A content entry can hold plain text, Markdown, HTML, a file or an image. Write a whole article per language, or show a different image in each one. Studio also hosts the images you upload.',
          fr: 'Un contenu peut être un texte, du Markdown, du HTML, un fichier ou une image. Écrivez un article entier par langue, ou affichez une image différente dans chacune. Studio héberge aussi les images que vous importez.',
        }),
      },
      {
        key: 'context',
        topic: draft({
          en: 'Contextual translation',
          fr: 'Traduction contextuelle',
        }),
        intlayer: draft({
          en: 'The AI reads the component code',
          fr: 'L’IA lit le code du composant',
        }),
        others: draft({
          en: 'Glossaries and translation memory',
          fr: 'Glossaires et mémoire de traduction',
        }),
        detail: draft({
          en: 'When Intlayer extracts a text from a component, the AI gets the code of that component with it: it knows whether the text is a button, a title or an error. It also reads the description of your app and of the content. Secrets found in the code are removed before sending.',
          fr: 'Quand Intlayer extrait un texte d’un composant, l’IA reçoit aussi le code de ce composant : elle sait s’il s’agit d’un bouton, d’un titre ou d’une erreur. Elle lit également la description de votre application et du contenu. Les secrets trouvés dans le code sont retirés avant l’envoi.',
        }),
      },
      {
        key: 'assistant',
        topic: draft({ en: 'AI assistant', fr: 'Assistant IA' }),
        intlayer: draft({
          en: 'Runs the whole project',
          fr: 'Pilote tout le projet',
        }),
        others: draft({
          en: 'For localization tasks',
          fr: 'Pour les tâches de localisation',
        }),
        detail: draft({
          en: 'Ask the chat in Studio to rewrite a text, create content, switch a feature flag or prepare an A/B test. It shows each change, and nothing is saved until you approve it.',
          fr: 'Demandez au chat de Studio de réécrire un texte, de créer un contenu, d’activer un feature flag ou de préparer un test A/B. Il montre chaque modification, et rien n’est enregistré sans votre accord.',
        }),
      },
      {
        key: 'agents',
        topic: draft({ en: 'Coding agents', fr: 'Agents de code' }),
        intlayer: draft({
          en: 'MCP server and Agent Skills',
          fr: 'Serveur MCP et Agent Skills',
        }),
        others: draft({ en: 'MCP server', fr: 'Serveur MCP' }),
        detail: draft({
          en: 'The MCP server lets Claude, Cursor or VS Code read the documentation, run the CLI and manage your Studio project. Agent Skills teach them how to set up Intlayer and write content in your framework.',
          fr: 'Le serveur MCP permet à Claude, Cursor ou VS Code de lire la documentation, de lancer la CLI et de gérer votre projet Studio. Les Agent Skills leur apprennent à installer Intlayer et à écrire du contenu dans votre framework.',
        }),
      },
      {
        key: 'library',
        topic: draft({ en: 'i18n library', fr: 'Librairie i18n' }),
        intlayer: draft({
          en: 'Included, or keep yours',
          fr: 'Incluse, ou gardez la vôtre',
        }),
        others: draft({
          en: 'Yours, through exported files',
          fr: 'La vôtre, via des fichiers exportés',
        }),
        detail: draft({
          en: 'Intlayer comes with typed content for React, Next.js, Vue, Svelte, Angular and more. Already on i18next, next-intl, react-intl or vue-i18n? Adapters keep their API, so you can move without rewriting your components.',
          fr: 'Intlayer fournit du contenu typé pour React, Next.js, Vue, Svelte, Angular et d’autres. Déjà sur i18next, next-intl, react-intl ou vue-i18n ? Des adaptateurs gardent leur API : vous migrez sans réécrire vos composants.',
        }),
      },
      {
        key: 'experiments',
        topic: draft({
          en: 'Flags, A/B tests, analytics',
          fr: 'Flags, tests A/B, analytics',
        }),
        intlayer: draft({ en: 'In the same tool', fr: 'Dans le même outil' }),
        others: draft({ en: 'With other tools', fr: 'Avec d’autres outils' }),
        detail: draft({
          en: 'Show a feature or a variant of a text to part of your visitors, then compare the results by language. It all uses the content you already have in Intlayer.',
          fr: 'Montrez une fonctionnalité ou une variante de texte à une partie de vos visiteurs, puis comparez les résultats par langue. Tout s’appuie sur le contenu que vous avez déjà dans Intlayer.',
        }),
      },
      {
        key: 'stacks',
        topic: draft({
          en: 'PHP, Java, native mobile',
          fr: 'PHP, Java, mobile natif',
        }),
        intlayer: draft({
          en: 'JavaScript and TypeScript only',
          fr: 'JavaScript et TypeScript uniquement',
        }),
        others: draft({
          en: 'Supported natively',
          fr: 'Pris en charge nativement',
        }),
        detail: draft({
          en: 'Intlayer is made for JavaScript and TypeScript: websites, Node.js servers and React Native apps. If your project is in PHP, Java, Swift or Kotlin, Crowdin and Lokalise read its translation files directly and will suit you better.',
          fr: 'Intlayer est fait pour JavaScript et TypeScript : sites web, serveurs Node.js et applications React Native. Si votre projet est en PHP, Java, Swift ou Kotlin, Crowdin et Lokalise lisent directement ses fichiers de traduction et vous conviendront mieux.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default tmsComparisonContent;
