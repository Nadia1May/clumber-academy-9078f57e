// Shared size and position choices for pictures in lesson explanations and blog articles.
// The class names are styled in src/styles.css and allowed through the blog sanitizer.
export const pictureSizes = ["small", "medium", "full"] as const;
export const pictureAligns = ["left", "centre", "right"] as const;
export type PictureSize = (typeof pictureSizes)[number];
export type PictureAlign = (typeof pictureAligns)[number];

export const pictureSizeLabels: Record<PictureSize, string> = { small: "Small", medium: "Medium", full: "Full width" };
export const pictureAlignLabels: Record<PictureAlign, string> = { left: "Left", centre: "Centre", right: "Right" };

export const pictureLayoutClasses = [...pictureSizes.map((s) => `pic-${s}`), ...pictureAligns.map((a) => `pic-${a}`)];

export function pictureLayoutClass(size?: PictureSize, align?: PictureAlign): string {
  return `pic-${size ?? "full"} pic-${align ?? "left"}`;
}
