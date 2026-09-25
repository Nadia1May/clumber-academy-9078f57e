import revisionImage from "@/assets/revision-cards.jpg";
import cellsImage from "@/assets/cell-biology.jpg";

// Bundled cover images for articles that do not have their own cover image URL yet.
export const fallbackCovers: Record<string, { src: string; alt: string }> = {
  "revision-without-overwhelm": {
    src: revisionImage,
    alt: "Organised biology revision cards, notebook and leaf specimen",
  },
  "making-cell-biology-click": {
    src: cellsImage,
    alt: "Editorial illustration of a microscope, cells, chromosomes and notebook",
  },
};

export const coverFor = (slug: string, coverImage: string, coverAlt: string) => {
  if (coverImage) return { src: coverImage, alt: coverAlt };
  return fallbackCovers[slug] ?? null;
};
