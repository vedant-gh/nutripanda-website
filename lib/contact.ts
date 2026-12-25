// Customer-facing contact details, shown across the site.
export const WHATSAPP_NUMBER = '919119134341'
export const WHATSAPP_DISPLAY = '+91 91191 34341'

export function whatsappLink(message?: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
