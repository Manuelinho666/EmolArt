export const ORDER_STATUS = {
  pendiente:   { label: 'Pendiente',       color: '#F3D19C', emoji: '🕒' },
  confirmado:  { label: 'Confirmado',      color: '#BFE3D0', emoji: '✅' },
  preparacion: { label: 'En preparación',  color: '#CFE3EE', emoji: '🎨' },
  enviado:     { label: 'Enviado',         color: '#D9CCF0', emoji: '📦' },
  entregado:   { label: 'Entregado',       color: '#B8DDB0', emoji: '💝' },
  cancelado:   { label: 'Cancelado',       color: '#F2C4C4', emoji: '✖️' },
}
export const STATUS_FLOW = ['pendiente', 'confirmado', 'preparacion', 'enviado', 'entregado']

export const PALETTES = [
  { name: 'Emolart',   primary: '#E3A9B4', secondary: '#BFDCE0', accent: '#F2C98B', bg: '#FBF6F2', text: '#5B4650' },
  { name: 'Lavanda',   primary: '#B9A6DE', secondary: '#F6CFE0', accent: '#F7DFA3', bg: '#F8F5FC', text: '#4E4560' },
  { name: 'Menta',     primary: '#93CDB8', secondary: '#F5D3C4', accent: '#F2DD8E', bg: '#F4FAF7', text: '#3F5550' },
  { name: 'Durazno',   primary: '#F2B095', secondary: '#C9E1D6', accent: '#F6D98F', bg: '#FFF7F2', text: '#5E4840' },
  { name: 'Cielo',     primary: '#9EC5E8', secondary: '#F4C6D2', accent: '#F4E1A1', bg: '#F5F9FD', text: '#3F4B5C' },
]

export const DEFAULT_SETTINGS = {
  storeName: 'Emolart',
  tagline: 'Cerámicas y Macramé',
  logoUrl: '/logo.jpg',
  announcement: '✨ Envíos a toda Colombia · Cada pieza pintada a mano ✨',
  heroTitle: 'Piezas pintadas a mano para llenar tu casa de color',
  heroSubtitle: 'Figuras de yeso y resina pintadas una por una, y tejidos en macramé, con mucho amor y paciencia. Ninguna pieza queda igual a otra.',
  heroImage: '',
  heroCta: 'Ver la tienda',
  aboutTitle: 'Detrás de cada pincelada',
  aboutText: 'Emolart nace del amor por los colores suaves y los nudos. Escogemos cada pieza de yeso o resina y la pintamos a mano, pincelada por pincelada, así que la tuya es única. También hacemos pedidos personalizados: cuéntanos tu idea y la pintamos.',
  aboutImage: '',
  colors: { ...PALETTES[0] },
  whatsapp: '573000000000',
  instagram: 'emolart',
  email: '',
  city: 'Bogotá, Colombia',
  shippingCost: 12000,
  freeShippingFrom: 150000,
  paymentInfo: 'Puedes pagar por Nequi, Daviplata o transferencia Bancolombia. Cuando confirmemos tu pedido te enviamos los datos por WhatsApp 💬',
  features: [
    { icon: '🎨', title: 'Pintado a mano', text: 'Cada pieza de yeso o resina queda única' },
    { icon: '🧶', title: 'Macramé artesanal', text: 'Nudo por nudo, con algodón natural' },
    { icon: '🎁', title: 'Listo para regalar', text: 'Empaque bonito sin costo extra' },
    { icon: '🚚', title: 'Envíos nacionales', text: 'Llegamos a toda Colombia' },
  ],
}

// Materiales de los productos + cuidados que se muestran en el detalle
export const MATERIALS = {
  yeso:    { label: 'Yeso',    emoji: '🤍', care: 'Pieza decorativa. Límpiala con un paño seco o un pincel suave; evita mojarla y los golpes.' },
  resina:  { label: 'Resina',  emoji: '💎', care: 'Pieza decorativa y resistente. Límpiala con un paño húmedo; evita el sol directo por mucho tiempo.' },
  macrame: { label: 'Macramé', emoji: '🧶', care: 'Algodón natural. Sacúdelo suave y, si hace falta, lávalo a mano con agua fría.' },
  otro:    { label: 'Otro',    emoji: '✨', care: '' },
}
