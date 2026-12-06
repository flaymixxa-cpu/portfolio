import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { siteKinds } from "./lib/catalog";
import { mediaKinds } from "./lib/site";

const zone = z.object({
  label: z.string().min(1),
  bounds: z.tuple([
    z.number(),
    z.number(),
    z.number().positive(),
    z.number().positive(),
  ]),
  outdoor: z.boolean(),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "*.json" }),
  schema: z
    .object({
      order: z.number().int().positive(),
      title: z.string(),
      titleLines: z.tuple([z.string(), z.string()]),
      site: z.enum(siteKinds),
      landscape: z.string(),
      area: z.number().int().positive(),
      floors: z.union([z.literal(1), z.literal(2)]),
      tags: z.string(),
      description: z.string(),
      solution: z.string(),
      material: z.string(),
      plot: z.string(),
      envelope: z.string(),
      interior: z.string(),
      plans: z.array(z.array(zone).min(3)).min(1).max(2),
      alt: z.object({
        exterior: z.string(),
        interior: z.string(),
        detail: z.string(),
        entry: z.string(),
        garden: z.string(),
        study: z.string(),
        scheme: z.string().optional(),
      }),
    })
    .refine(({ floors, plans }) => floors === plans.length, {
      message: "Every floor needs a plan",
      path: ["plans"],
    }),
});

const journal = defineCollection({
  loader: glob({ base: "./src/content/journal", pattern: "*.md" }),
  schema: z.object({
    order: z.number().positive().int(),
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    coverProject: z.string().min(1),
    coverKind: z.enum(mediaKinds),
    coverAlt: z.string().min(1),
  }),
});

export const collections = { projects, journal };
