import { revalidatePath } from 'next/cache'

// Public pages are statically generated with a short ISR window so Netlify can
// serve them from the edge cache. When content changes through the admin API,
// refresh every public page straight away instead of waiting for the window.
export function revalidatePublicPages(): void {
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    // Never let a cache refresh failure turn a successful admin write into an error.
    console.error('revalidatePublicPages failed:', err)
  }
}
