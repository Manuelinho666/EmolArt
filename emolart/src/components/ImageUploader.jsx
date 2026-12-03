import { useRef, useState } from 'react'
import { X, ImagePlus } from 'lucide-react'
import { uploadImage } from '../lib/upload'
import { useToast } from '../context/ToastContext'

// value: string[] (multiple) o string (single)
export default function ImageUploader({ value, onChange, multiple = true, folder = 'products', size = 110 }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(0)
  const toast = useToast()
  const list = multiple ? value || [] : value ? [value] : []

  const onFiles = async (files) => {
    const arr = [...files]
    setBusy(arr.length)
    const urls = []
    for (const f of arr) {
      try { urls.push(await uploadImage(f, folder)) }
      catch (e) { console.error(e); toast('No se pudo subir ' + f.name + '. Revisa la configuración de imágenes.', 'error') }
      setBusy((b) => b - 1)
    }
    if (urls.length) onChange(multiple ? [...list, ...urls] : urls[0])
  }
  const removeAt = (i) => onChange(multiple ? list.filter((_, k) => k !== i) : '')
  const makeFirst = (i) => multiple && onChange([list[i], ...list.filter((_, k) => k !== i)])
  const sz = { width: size, height: size }

  return (
    <div className="uploader">
      {list.map((u, i) => (
        <div key={u + i} className="img" style={sz} onDoubleClick={() => makeFirst(i)} title={multiple ? 'Doble clic para hacerla principal' : ''}>
          <img src={u} alt="" />
          <button type="button" className="x" onClick={() => removeAt(i)}><X size={14} /></button>
          {multiple && i === 0 && <span className="first">Principal</span>}
        </div>
      ))}
      {Array.from({ length: busy }).map((_, i) => <div key={'b' + i} className="img skeleton" style={sz} />)}
      {(multiple || list.length === 0) && (
        <button type="button" className="add" style={sz} onClick={() => input.current?.click()}>
          <span><ImagePlus size={26} /><br />Subir foto</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden
        onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
    </div>
  )
}
