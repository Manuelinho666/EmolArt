import { money, shortId } from './format'

export const waLink = (phone, text) =>
  `https://wa.me/${String(phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export function orderMessage(order, id) {
  const lines = order.items.map((i) => `• ${i.qty} x ${i.name} — ${money(i.price * i.qty)}`)
  return [
    `¡Hola! 🎨 Acabo de hacer el pedido *#${shortId(id)}* en la tienda:`,
    '',
    ...lines,
    '',
    `Subtotal: ${money(order.subtotal)}`,
    `Envío: ${order.shipping ? money(order.shipping) : 'Gratis'}`,
    `*Total: ${money(order.total)}*`,
    '',
    `Nombre: ${order.customer.name}`,
    `Dirección: ${order.customer.address}, ${order.customer.city}`,
    order.notes ? `Notas: ${order.notes}` : '',
  ].filter((l) => l !== null).join('\n')
}
