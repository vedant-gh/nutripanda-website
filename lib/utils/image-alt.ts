// Describe a product photo from its file name (e.g. ".../immunity-back.jpg")
// so gallery alt text says which view it is, not just "Product 2".
const VIEW_LABELS: [RegExp, string][] = [
  [/nutrition|facts|supplement-facts|label/, 'back of pack with nutrition facts'],
  [/ingredient/, 'ingredients panel'],
  [/back|rear/, 'back of pack'],
  [/front/, 'pack front'],
  [/angle|side|3-4|three-quarter/, 'pack at an angle'],
  [/gumm(y|ies)-?(close|macro)|close-?up|macro/, 'close-up of the gummies'],
  [/lifestyle|hand|model/, 'pack in use'],
]

export function productImageAlt(productName: string, url: string, index: number): string {
  const file = (url.split('?')[0].split('/').pop() ?? '').toLowerCase()
  for (const [pattern, label] of VIEW_LABELS) {
    if (pattern.test(file)) return `${productName} ${label}`
  }
  return index === 0 ? `${productName} pack` : `${productName} photo ${index + 1}`
}
