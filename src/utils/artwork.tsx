export function getImageUrl(id: number): string {
  return new URL(`../data/cover-${id}.jpg`, import.meta.url).href;
}