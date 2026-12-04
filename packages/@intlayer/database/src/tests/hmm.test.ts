import z from 'zod';
import { createDB } from '../core/adapters/backend';

// the user should wrap this in a Singleton
const { insert, push, get } = createDB();

const fiche_resto = z.object({
  title: z.string(),
  description: z.string(),
  price: z.number(),
});

// We should maybe declare the zod tables in a file, and build a specific CLI command to push them,
// Maybe define zod schemas in the configuration ..
//
push(fiche_resto);

const id = insert(
  fiche_resto,
  {
    title: 'Crous 1',
    description: 'Pas bon.',
    price: 1,
  },
  'en',
  ['en', 'fr', 'es']
);
console.log('Stored as id :', id);

const fiche = get(fiche_resto, id, 'fr');
console.log('Get french fiche', fiche);
