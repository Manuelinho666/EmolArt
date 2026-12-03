import { collection, addDoc, serverTimestamp, writeBatch, doc } from 'firebase/firestore'
import { db } from '../firebase'

const u = (id) => `https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=crop`

// Productos de ejemplo para ver la tienda llena. Bórralos o edítalos cuando subas los tuyos.
export async function seedDemo() {
  const cats = [
    { name: 'Figuras', emoji: '🐱', order: 1 },
    { name: 'Materas', emoji: '🪴', order: 2 },
    { name: 'Portavelas y bandejas', emoji: '🕯️', order: 3 },
    { name: 'Macramé', emoji: '🧶', order: 4 },
  ]
  const ids = {}
  const batch = writeBatch(db)
  for (const c of cats) {
    const r = doc(collection(db, 'categories'))
    ids[c.name] = r.id
    batch.set(r, { ...c, createdAt: serverTimestamp() })
  }
  await batch.commit()

  const products = [
    { name: 'Gatito Dormilón', cat: 'Figuras', material: 'yeso', price: 28000, img: 'photo-1612196808214-b8e1d6145a8c', featured: true, desc: 'Figura de yeso de 10 cm pintada a mano en tonos rosa y crema. Ideal para el escritorio o la mesa de noche.' },
    { name: 'Matera Carita Feliz', cat: 'Materas', material: 'resina', price: 35000, img: 'photo-1485955900006-10f4d324d411', featured: true, desc: 'Matera pequeña de resina pintada a mano, perfecta para suculentas o cactus. Mide 8 cm de alto.' },
    { name: 'Bandeja Flores Pastel', cat: 'Portavelas y bandejas', material: 'resina', price: 42000, img: 'photo-1603199506016-b9a594b593c0', featured: true, desc: 'Bandejita de resina para anillos, aretes o llaves, pintada con flores en tonos pastel.' },
    { name: 'Portavela Luna', cat: 'Portavelas y bandejas', material: 'yeso', price: 25000, img: 'photo-1602874801007-bd458bb1b8b6', featured: false, desc: 'Portavela de yeso en forma de luna con detalles dorados. Incluye vela de té.' },
    { name: 'Colgante Macramé Luna', cat: 'Macramé', material: 'macrame', price: 72000, img: 'photo-1622372738946-62e02505feb3', featured: true, desc: 'Tapiz de macramé en algodón natural de 40 x 60 cm, con flecos peinados a mano.' },
    { name: 'Matera Colgante', cat: 'Macramé', material: 'macrame', price: 39000, img: 'photo-1597055181300-e3633a207519', featured: false, desc: 'Porta matera de macramé para colgar, incluye aro de madera. Matera no incluida.' },
  ]
  for (const p of products) {
    await addDoc(collection(db, 'products'), {
      name: p.name, description: p.desc, price: p.price, comparePrice: null, material: p.material,
      categoryId: ids[p.cat], images: [u(p.img)], stock: 5, featured: p.featured,
      active: true, tags: ['Pintado a mano'], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    })
  }
}
