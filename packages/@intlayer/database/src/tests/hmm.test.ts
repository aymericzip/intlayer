import z from 'zod';
import { createDB } from '../core/adapters/backend';

const { insert, push, get } = createDB();

const fiche_resto = z.object({
  title: z.string(),
  description: z.string(),
  price: z.number(),
});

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

const fiche = get(fiche_resto, id, 'fr');
