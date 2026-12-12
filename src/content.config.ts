import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const notebook = defineCollection({loader:glob({pattern:'**/*.md',base:'./src/content/notebook'}),schema:z.object({title:z.string(),description:z.string(),date:z.coerce.date(),draft:z.boolean().default(false),tags:z.array(z.string()).default([])})});
const workshop = defineCollection({loader:glob({pattern:'**/*.md',base:'./src/content/workshop'}),schema:z.object({title:z.string(),description:z.string(),date:z.coerce.date(),draft:z.boolean().default(false),status:z.enum(['experiment','in-progress','finished','archived']).default('experiment')})});
const shelf = defineCollection({loader:glob({pattern:'**/*.md',base:'./src/content/shelf'}),schema:z.object({title:z.string(),description:z.string(),date:z.coerce.date(),draft:z.boolean().default(false),url:z.string().url().optional()})});
export const collections={notebook,workshop,shelf};
