import editorialMedia from "../data/editorial-media.json";
import type { MediaKind } from "./site";

interface Source {
  width: number;
  height: number;
  variants: number[];
}

const sources: Record<string, Source> = editorialMedia;

export function mediaSource(project: string, kind: MediaKind): Source {
  const featured =
    kind === "exterior" ||
    kind === "interior" ||
    (project === "water" && kind === "detail");
  return (
    sources[`${project}-${kind}`] ?? {
      width: 768,
      height: 512,
      variants: featured ? [480, 768, 1024, 1536] : [480, 768],
    }
  );
}

export function mediaHref(
  project: string,
  kind: MediaKind,
  preferred?: number,
) {
  const { variants } = mediaSource(project, kind);
  const width =
    (preferred && variants.find((variant) => variant >= preferred)) ||
    variants.at(-1);
  return `/media/${project}-${kind}-${width}.webp`;
}
