import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '../firebase'

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

// Reduce la imagen antes de subirla (más rápido y ahorra espacio)
async function compress(file, max = 1600, quality = 0.85) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', quality))
  return blob ? new File([blob], file.name.replace(/\.\w+$/, '.webp'), { type: 'image/webp' }) : file
}

export async function uploadImage(file, folder = 'products') {
  const img = await compress(file)
  if (CLOUD && PRESET) {
    const fd = new FormData()
    fd.append('file', img)
    fd.append('upload_preset', PRESET)
    fd.append('folder', `emolart/${folder}`)
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body: fd })
    if (!res.ok) throw new Error('No se pudo subir la imagen a Cloudinary')
    const data = await res.json()
    return data.secure_url
  }
  const r = ref(storage, `uploads/${folder}/${Date.now()}-${img.name}`)
  await uploadBytes(r, img)
  return getDownloadURL(r)
}
