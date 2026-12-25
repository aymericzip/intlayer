---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database : tables multilingues traduites par l’IA"
description: "Stockez vos produits, articles et contenus utilisateurs dans des tables typées déclarées avec zod. Auto Fill traduit les champs multilingues et chaque utilisateur peut modifier ses propres données depuis le navigateur ou une application React Native."
keywords:
  - Base de données
  - Base de données multilingue
  - Champs traduisibles
  - Auto Fill
  - Données utilisateur
  - Tests A/B
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "Version initiale"
author: aymericzip
---

# Intlayer Database

Intlayer Database stocke les données de votre application (produits, articles, pages de restaurants) dans des tables typées dont les champs multilingues sont traduits par [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md). Déclarez vos tables avec zod dans `intlayer.config.ts`, lisez et modifiez leurs données avec le client `@intlayer/db`, puis gérez-les dans [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

> Intlayer Database est en aperçu : `@intlayer/db` n'est publié qu'en version canary 10.0.0 et son API peut évoluer.

## Sommaire

<TOC />

<StudioView page="database" />

## Pourquoi utiliser Intlayer Database ?

<AccordionGroup>
<Accordion header="Vos contenus et vos données au même endroit">

Les textes de votre interface sont déclarés dans votre codebase sous forme de [dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md). Vos données (produits, articles ou publications de vos utilisateurs) changent quotidiennement et n'ont pas leur place dans le code. Elles nécessitent habituellement un autre Studio ou votre propre base de données, avec son propre processus de traduction.

Intlayer Database réunit les deux dans un même projet : mêmes locales, même Studio, même Auto Fill et même clé d'accès.

</Accordion>
<Accordion header="Traduction automatique">

Écrivez un enregistrement dans une langue : Auto Fill traduit ses champs multilingues dans les autres locales du projet quelques secondes plus tard, sans appel à une API de traduction. Les traductions manuelles ne sont jamais écrasées et une source modifiée est retraduite.

</Accordion>
<Accordion header="Cas d'utilisation">

- Fiches produit : un marchand rédige la description en français, ses clients la lisent en anglais, espagnol ou allemand.
- Publications communautaires : sur un forum comme Reddit, chaque publication et commentaire s'affiche dans la langue du visiteur.
- Articles et pages de destination : les éditeurs écrivent dans une langue et publient dans toutes les locales.
- Annonces et profils : restaurants, locations ou offres d'emploi créés par vos utilisateurs depuis votre site ou votre application React Native (voir [Enregistrements appartenant aux utilisateurs](#enregistrements-appartenant-aux-utilisateurs)).

</Accordion>
</AccordionGroup>

## Dictionnaire ou table ?

| Utilisation                                                                                                 | Pour                                                                         |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Un [dictionnaire](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md) | Les textes de l'interface, déclarés à côté des composants                    |
| Une table                                                                                                   | Les données créées, listées et modifiées en masse : produits, articles, avis |

Chaque enregistrement possède un identifiant. `list` permet de filtrer, trier et paginer les résultats. Les tables se lisent avec `db.<table>`, pas avec `useIntlayer`.

## Installation

<Steps>
<Step number={1} title="Installer le package">

```bash packageManager="npm"
npm install @intlayer/db zod
```

```bash packageManager="pnpm"
pnpm add @intlayer/db zod
```

```bash packageManager="yarn"
yarn add @intlayer/db zod
```

```bash packageManager="bun"
bun add @intlayer/db zod
```

</Step>
<Step number={2} title="Déclarer vos tables">

Les structures sont déclarées dans `schemas`. `database.tables` indique quels schémas deviennent des tables et définit leurs options.

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="Définir votre clé d'accès">

Créez une clé d'accès dans [Intlayer Studio](https://studio.intlayer.org/projects#access-keys), puis ajoutez-la à votre fichier `.env` :

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Le secret reste sur le serveur. Le navigateur ne reçoit que le `clientId` public.

</Step>
<Step number={4} title="Envoyer les tables">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Ajoutez `--dry-run` pour voir les changements sans les appliquer. Chaque environnement de Studio possède ses propres tables et données.

</Step>
<Step number={5} title="Créer le client">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importez ce fichier partout : serveur, navigateur et React Native. `db.<table>` est typé à partir de votre configuration.

</Step>
</Steps>

## Déclaration des tables

- Le nom d'une table correspond à sa clé dans `schemas` : une lettre, suivie de 63 lettres, chiffres ou caractères `_` au maximum.
- La racine d'un schéma de table est un `z.object`. Les noms de champs ne peuvent pas commencer par `_` ni contenir `.` ou `$`.
- Types pris en charge : `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` imbriqué, `optional`, `nullable`, `default`, ainsi que `id()` et `translatable()`.
- Le backend ne vérifie pas `refine` ni `transform`. Seul un client serveur créé avec `createDB({ schemas })` le fait.
- Ajoutez `.describe('…')` à un schéma ou à un champ pour donner du contexte à l'IA chargée de la traduction.

Options d'une table dans `database.tables` :

| Option       | Valeur par défaut | Effet                                                                                                                                                                                                                   |
| ------------ | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | aucune            | `['price']` ou `{ fields: ['slug'], unique: true }`. Un index unique sur un champ traduisible s'applique par locale.                                                                                                    |
| `autoFill`   | `false`           | Traduit les champs multilingues après chaque écriture. Accepte `{ locales, mode, overwriteManual }`, avec `mode` égal à `'complete'` ou `'review'`.                                                                     |
| `publicRead` | `false`           | `true` autorise la lecture depuis le navigateur. `{ where, fields }` limite les enregistrements et champs visibles. Voir [Enregistrements appartenant aux utilisateurs](#enregistrements-appartenant-aux-utilisateurs). |
| `owner`      | aucune            | Permet à chaque utilisateur de modifier ses propres enregistrements depuis le navigateur. Voir [Enregistrements appartenant aux utilisateurs](#enregistrements-appartenant-aux-utilisateurs).                           |
| `relations`  | aucune            | Relations nommées que `include` peut charger. Voir [Relations](#relations).                                                                                                                                             |
| `variants`   | `false`           | Autorise les variantes d'enregistrements. Voir [Variantes d'enregistrements](#variantes-d'enregistrements).                                                                                                             |

## Lecture des enregistrements

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` renvoie uniquement les champs demandés et le type du résultat s'adapte.
- `limit` vaut 20 par défaut et 100 au maximum. `cursor` vaut `null` sur la dernière page.
- Chaque enregistrement contient `_id`, `_createdAt` et `_updatedAt`.

Opérateurs de filtre : `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (insensible à la casse), `has` (un tableau contient la valeur), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Pour convertir une string non fiable, comme un paramètre d'URL, en identifiant, utilisez `normalizeId`. Pour typer un enregistrement dans vos composants, utilisez `TableRecord` :

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Écriture des enregistrements

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` insère plusieurs enregistrements en une requête.
- `update` renvoie l'enregistrement modifié. Utilisez `expectedUpdatedAt` pour refuser la mise à jour si une autre personne a modifié l'enregistrement entre-temps.

`db.batch` exécute jusqu'à 500 écritures dans une transaction. L'`id` d'une insertion peut être utilisé par les opérations suivantes du même batch :

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## Serveur et navigateur

`createDB()` expose la même API partout. Les opérations autorisées dépendent de l'environnement :

|                       | Serveur (Node, Bun, edge, composants serveur) | Navigateur et React Native                                             |
| --------------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| Lecture               | Toutes les tables                             | Tables `publicRead` et enregistrements de l'utilisateur connecté       |
| Écriture              | Toutes les tables                             | Enregistrements de l'utilisateur connecté dans les tables avec `owner` |
| Méthodes de variantes | Oui                                           | Non, échec avec `SERVER_ONLY`                                          |
| `functions.<name>()`  | Exécute le handler                            | Appelle votre endpoint                                                 |

Les autres écritures depuis le navigateur échouent avec `SERVER_ONLY` avant toute requête. Avec le rendu côté serveur, lisez les tables privées dans un loader, un composant serveur ou une route API, puis transmettez les données par props.

Options de `createDB` :

| Option                     | Effet                                                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Variante par défaut pour chaque lecture (voir [Variantes d'enregistrements](#variantes-d'enregistrements))                                                  |
| `schemas`                  | Vos schémas zod : les écritures serveur sont d'abord validées localement, `refine` et `transform` compris                                                   |
| `auth`                     | Utilisateur connecté, fourni par `createEndUserAuth()` (voir [Enregistrements appartenant aux utilisateurs](#enregistrements-appartenant-aux-utilisateurs)) |
| `backendURL`               | URL du backend, `studio.backendURL` par défaut                                                                                                              |
| `clientId`, `clientSecret` | Clé d'accès, `auth.clientId` et `INTLAYER_CLIENT_SECRET` par défaut                                                                                         |

## Enregistrements appartenant aux utilisateurs

Lorsque chaque enregistrement appartient à un utilisateur (page de restaurant, profil, annonce), votre site et votre application React Native peuvent lui permettre de créer, modifier et supprimer ses propres enregistrements sans API dédiée.

Intlayer ne connecte pas les utilisateurs. Il vérifie le token émis par votre provider d'authentification : tout provider qui signe des JWT avec `RS256`, `ES256` ou `EdDSA` et publie ses clés publiques convient (Better Auth avec le plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0…). Le `sub` du token est l'identifiant de l'utilisateur.

<Steps>
<Step number={1} title="Connecter votre provider d'authentification">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` et `audience` doivent correspondre exactement aux tokens. `jwt` accepte aussi un tableau pour passer d'un provider à un autre.

</Step>
<Step number={2} title="Déclarer le propriétaire de chaque enregistrement">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` est un champ `z.string()` indexé qui contient l'identifiant de l'utilisateur.
- `writableFields` liste les champs modifiables par les utilisateurs. Les autres (`ownerId`, `status`) sont écrits uniquement par votre serveur, par exemple via une `mutation` qui publie un restaurant après modération.

</Step>
<Step number={3} title="Transmettre le token de l'utilisateur au client">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Le client conserve le token jusqu'à son expiration. Sur le serveur, `auth` est ignoré : la clé d'accès possède déjà tous les droits.

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- `ownerId` est défini à partir du token lors de l'insertion et ne change jamais.
- Un enregistrement appartenant à un autre utilisateur renvoie `RECORD_NOT_FOUND`, quelle que soit l'opération.
- L'écriture d'un champ absent de `writableFields` échoue avec `PERMISSION_DENIED`.
- En lecture publique, `where` et `orderBy` ne peuvent utiliser que des champs publics.
- Si votre provider d'authentification est indisponible, les tokens déjà émis fonctionnent jusqu'à leur expiration, 24 heures au maximum.

## Champs multilingues et Auto Fill

Par défaut, les champs ont une valeur commune à toutes les locales. Entourez un champ avec `translatable()` pour stocker une valeur par locale et laisser Auto Fill le traduire. Les slugs, prix et dates ne sont pas envoyés à l'IA et ne consomment aucun crédit IA.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Option de `translatable()`                    | Effet                                                                |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `format` : `'text'`, `'markdown'` ou `'html'` | Éditeur utilisé dans Studio et instruction donnée à l'IA             |
| `autoFill: false`                             | Une valeur par locale, saisie uniquement à la main (slugs localisés) |

Avec `locale`, un champ traduisible est une `string`. Sans ce paramètre, c'est un objet contenant une valeur par locale :

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Une string écrite avec `locale` est la valeur source. Si `autoFill` est activé sur la table, les autres locales sont traduites quelques secondes plus tard.
- Une valeur écrite dans une autre locale est une traduction manuelle : Auto Fill ne l'écrase jamais, sauf si la table définit `overwriteManual: true`.
- Lorsque la source change, Auto Fill refait ses traductions et les traductions manuelles sont marquées `stale`.
- Une lecture avec `locale` utilise en repli `fallbackLocale`, puis la locale par défaut, puis la locale source.

Utilisez `withTranslationStatus: true` pour obtenir l'état de chaque champ traduisible dans `_translation` : `source`, `manual`, `auto`, `pending`, `stale` (source modifiée depuis), `failed` ou `missing`.

## Relations

`id('table')` déclare une référence à un enregistrement d'une autre table ou de la même table. Chaque écriture vérifie que l'enregistrement référencé existe.

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // identifiant utilisateur de votre authentification
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

`onDelete` s'applique lorsque l'enregistrement référencé est supprimé :

| `onDelete`               | Effet                                                             |
| ------------------------ | ----------------------------------------------------------------- |
| `'restrict'`, par défaut | La suppression échoue tant qu'un enregistrement y fait référence  |
| `'cascade'`              | Les enregistrements qui y font référence sont également supprimés |
| `'unlink'`               | Le champ optionnel ou l'identifiant dans le tableau est supprimé  |

`include` charge les relations dans la même requête, avec la même locale et la même variante :

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- Une relation inverse renvoie une page `{ items, cursor }` avec `get`, et `{ count: true }` fournit un décompte avec `list`.
- Jusqu'à 5 relations par requête, sur 2 niveaux de profondeur.
- Dans le navigateur, une table incluse doit aussi être lisible (`publicRead` ou `owner`).

## Variantes d'enregistrements

Un enregistrement peut avoir des variantes qui remplacent certains de ses champs, comme les [variantes de dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md). Elles servent principalement aux tests A/B sur un titre ou une description.

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- Une variante ne stocke que les champs qu'elle remplace. Les autres proviennent de l'enregistrement de base.
- Si la variante demandée n'existe pas, l'enregistrement de base est renvoyé.
- `variant` accepte aussi un objet (`{ tenant: 'school1' }`) ou une chaîne de préférences (`['black_friday', 'short_title']`). Pour écrire des variantes objet, définissez `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` définit une variante par défaut pour chaque lecture.

Pour terminer un test, conservez la variante gagnante avec `promoteVariant(postId, 'short_title')` ou supprimez-la avec `deleteVariant`.

## Fonctions query et mutation

`query` et `mutation` encapsulent la logique serveur avec des arguments validés par zod. Déclarez-les dans un module et indiquez-le dans la configuration :

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // votre propre authentification
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

Appelez-les de la même façon partout : composants serveur, routes API, composants client, React Native :

```ts
import { functions } from "@intlayer/db";

await functions.addComment(
  { postId, body: "Super article !" },
  { locale: "fr" }
);
```

- Côté serveur, le handler s'exécute dans le process. Dans le navigateur et dans React Native, l'appel est un `POST` vers votre application : les handlers, leurs schémas zod et leurs imports n'arrivent jamais dans le bundle client.
- `intlayer build` type `functions` à partir de votre module.
- Le handler reçoit `{ db, locale, request }`. Côté serveur, passez `request` dans les options de l'appel pour vérifier votre propre session.
- Le handler d'une `query` reçoit un client sans accès en écriture. Utilisez `db.batch` pour les écritures atomiques.

Servez les appels du navigateur depuis un endpoint :

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- N'importe qui peut appeler ces fonctions : vérifiez la session dans le handler.
- Dans React Native, il n'y a pas d'origine de page. Renseignez l'endpoint une fois : `configureDBFunctions({ url: "https://monapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Côté serveur, un appel renvoie la valeur du handler telle quelle. Depuis le navigateur, elle passe par JSON : une `Date` arrive en string.
- Importer `src/db/functions.ts` lui-même depuis du code client échoue avec `SERVER_ONLY`. Vous évitez ainsi d'envoyer un handler au client par inadvertance.

## Modifications de schéma et migrations

`intlayer config push` compare chaque table à sa version précédemment envoyée :

- Les nouvelles tables, les nouveaux champs optionnels, les champs avec une valeur `default` et les contraintes assouplies sont appliqués directement.
- Un champ qui devient `translatable` conserve sa valeur comme valeur de la locale par défaut.
- Les tables retirées sont archivées, jamais supprimées.
- Les autres changements (nouveau champ obligatoire, changement de type) ne sont appliqués que si tous les enregistrements restent valides. Sinon, une migration est demandée.

Les migrations sont des fichiers dans `db/migrations`, versionnés avec votre code :

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Étapes disponibles : `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Si le changement nécessite votre propre code, écrivez une fonction `up: (record) => newRecord` à la place de `steps`.

## FAQ

<FAQ>

<Question title="Où sont stockées les tables ? Puis-je utiliser ma propre base de données ?">

Le backend Intlayer les stocke dans le cloud Intlayer ou sur votre propre serveur si vous [hébergez Intlayer vous-même](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md). La connexion à votre propre base SQL (PostgreSQL, MySQL, SQLite) est prévue.

</Question>
<Question title="Combien coûte la traduction ?">

Auto Fill utilise les crédits IA de votre forfait. Seuls les champs entourés de `translatable()` sont envoyés à l'IA : les slugs, prix et dates ne coûtent rien. Pour réduire les coûts, limitez les locales cibles avec `autoFill: { locales }` ou définissez `autoFill: false` sur les champs traduits à la main. Une instance auto-hébergée utilise votre propre clé IA.

</Question>
<Question title="Combien de données puis-je stocker ?">

Le quota dépend de votre forfait et est partagé entre tous les projets et environnements de votre organisation : 100 Mo pour l'offre gratuite, 500 Mo pour Premium, illimité pour Enterprise et les instances auto-hébergées. À titre indicatif, un article de 10 Ko en 5 langues occupe environ 50 Ko : 100 Mo permettent donc de stocker environ 2 000 articles.

</Question>
<Question title="Intlayer connecte-t-il mes utilisateurs ?">

Non. Votre provider d'authentification connecte les utilisateurs et Intlayer vérifie les tokens qu'il émet. Voir [Enregistrements appartenant aux utilisateurs](#enregistrements-appartenant-aux-utilisateurs).

</Question>
<Question title="Plusieurs utilisateurs peuvent-ils modifier le même enregistrement ?">

Pas depuis le navigateur : un enregistrement a un seul propriétaire. Pour l'édition partagée, les quotas ou toute autre règle, écrivez une `mutation` et appelez-la depuis votre serveur, où la clé d'accès peut modifier tous les enregistrements.

</Question>
<Question title="Comment vérifier les publications avant leur mise en ligne ?">

Gardez un champ `status` hors de `writableFields` et filtrez `publicRead` sur ce champ, comme dans [l'exemple des restaurants](#enregistrements-appartenant-aux-utilisateurs). Les nouveaux enregistrements restent invisibles jusqu'à ce que votre serveur définisse `status: 'published'`.

</Question>
<Question title="Puis-je filtrer sur les champs d'une table liée ?">

Non. Effectuez deux lectures : récupérez d'abord les identifiants dans la table liée, puis filtrez avec `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Les mises à jour en temps réel, la recherche plein texte et les agrégations sont-elles prises en charge ?">

Non. `contains` recherche un extrait de texte sans tenir compte de la casse et `{ count: true }` compte les enregistrements d'une relation inverse.

</Question>
<Question title="Quelles sont les limites des requêtes ?">

- 100 enregistrements par page, 20 par défaut.
- 500 opérations par batch.
- 5 relations par requête, sur 2 niveaux de profondeur.

</Question>
<Question title="@intlayer/db alourdit-il mon bundle navigateur ?">

Très peu : le client navigateur pèse moins de 3 Ko après compression gzip. Avec `createEndUserAuth`, le code d'écriture est téléchargé uniquement lors de la première écriture.

</Question>

</FAQ>
