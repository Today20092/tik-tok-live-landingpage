import { getCollection } from 'astro:content';

const links = await getCollection('links');

/** Address of the resource link with this icon name, which identifies it. */
export function linkUrl(icon: string) {
  const link = links.find(({ data }) => data.icon === icon);
  if (!link) throw new Error(`Missing resource link: ${icon}`);
  return link.data.url;
}
