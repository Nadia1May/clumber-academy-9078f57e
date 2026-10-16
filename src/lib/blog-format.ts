export const DEFAULT_CTA = {
  heading: "Would some one to one support help?",
  body: "If this topic feels heavy right now, a calm chat can help. Book a free consultation and we can talk through what would make learning feel easier.",
  label: "Book a free consultation",
  link: "/contact",
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Turn a stored date like 2026-09-18 into British English: 18 September 2026. */
export function formatBlogDate(value: string | null | undefined): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return value;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/** Fill any blank call to action field with the default consultation invite. */
export function resolveCta(post: { cta_heading?: string; cta_body?: string; cta_label?: string; cta_link?: string }) {
  return {
    heading: post.cta_heading?.trim() || DEFAULT_CTA.heading,
    body: post.cta_body?.trim() || DEFAULT_CTA.body,
    label: post.cta_label?.trim() || DEFAULT_CTA.label,
    link: post.cta_link?.trim() || DEFAULT_CTA.link,
  };
}
