# 🎨 Emolart — Tienda online (React + Firebase)

Tienda de piezas de yeso y resina pintadas a mano (y macramé) con panel de administración. Los clientes arman su carrito y hacen el pedido (sin pago en línea); tú lo ves al instante en el panel y lo confirmas por WhatsApp.

## Qué trae

**Clientes**
- Inicio animado (portada, carrusel de texto, categorías, productos destacados, sección "Nosotros", botón de WhatsApp flotante)
- Tienda con búsqueda, filtro por categoría y por material, orden por precio y favoritos 💗
- Detalle de producto con galería, zoom, stock, material (yeso, resina o macramé) con sus cuidados, y productos relacionados
- Carrito lateral con barra de "te falta X para envío gratis"
- Registro / login (correo o Google) y recuperar contraseña
- Checkout con dirección e instrucciones de pago (Nequi, Daviplata, etc.)
- Pantalla de "¡gracias!" con confeti y botón para mandar el pedido por WhatsApp
- "Mi cuenta": pedidos con línea de tiempo del estado, cancelar si sigue pendiente, datos guardados

**Admin (`/admin`)**
- Resumen: ventas del mes, pendientes, productos más pedidos, alertas de poco stock
- Pedidos en tiempo real, filtros por estado, cambiar estado, nota interna, escribirle al cliente por WhatsApp
- El inventario se descuenta solo al confirmar un pedido, y se devuelve si lo cancelas
- Productos: crear (con material: yeso, resina, macramé), editar, duplicar, ocultar, destacar, subir varias fotos
- Categorías con emoji y orden
- Clientes: lo que ha comprado cada uno, y dar o quitar el rol de admin
- **Personalizar página**: colores (5 paletas pastel o los tuyos, con vista previa en vivo), logo, textos de portada, foto, sección "Nosotros", WhatsApp, Instagram, costo de envío, envío gratis, instrucciones de pago y tarjetas de beneficios

---

## Ponerla a andar (unos 15 minutos)

### 1. Instalar
Necesitas [Node.js](https://nodejs.org) 20 o superior.
```bash
npm install
```

### 2. Crear el proyecto en Firebase
1. Entra a https://console.firebase.google.com → **Agregar proyecto**.
2. **Authentication** → Comenzar → activa **Correo/contraseña** y **Google**.
3. **Firestore Database** → Crear base de datos → modo producción → región `southamerica-east1` (o la que prefieras).
4. ⚙️ **Configuración del proyecto** → *Tus apps* → ícono web `</>` → registra la app y copia los datos de `firebaseConfig`.

### 3. Fotos con Cloudinary (gratis)
Firebase Storage ahora pide el plan Blaze (de pago por uso, con tarjeta). Por eso la tienda sube las fotos a **Cloudinary**, que tiene plan gratis:
1. Crea tu cuenta en https://cloudinary.com
2. **Settings → Upload → Upload presets → Add upload preset** → Signing mode: **Unsigned** → guarda.
3. Anota el **Cloud name** (sale en el Dashboard) y el **nombre del preset**.

> Si prefieres Firebase Storage, deja vacías las variables de Cloudinary, activa Storage (plan Blaze) y despliega `storage.rules`.

### 4. Variables de entorno
Copia `.env.example` como `.env` y llénalo:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_CLOUDINARY_CLOUD_NAME=...
VITE_CLOUDINARY_UPLOAD_PRESET=...
```

### 5. Subir las reglas de seguridad
```bash
npm i -g firebase-tools
firebase login
firebase use --add          # elige tu proyecto
firebase deploy --only firestore:rules
```

### 6. Correr en tu compu
```bash
npm run dev
```
Abre http://localhost:5173

### 7. Volverte admin 👑
1. En la página, **regístrate** con tu correo.
2. En la consola de Firebase → **Firestore** → colección `users` → abre tu documento.
3. Cambia el campo `role` de `cliente` a `admin`.
4. Recarga la página y entra a **/admin**. (Desde *Clientes* puedes hacer admin a otras personas sin volver a la consola.)

En el Resumen del admin hay un botón **"Cargar ejemplos"** para ver la tienda con productos de prueba. Después los borras o los editas.

### 8. Publicarla en internet
```bash
npm run deploy
```
Queda en `https://TU-PROYECTO.web.app`. Para usar tu propio dominio: Firebase → Hosting → *Agregar dominio personalizado*.

> Después de publicar, agrega tu dominio en **Authentication → Configuración → Dominios autorizados**; si no, el login con Google no funciona ahí.

---

## Estructura
```
src/
  firebase.js            conexión a Firebase
  context/               sesión, carrito/favoritos, configuración de la página, avisos
  components/            navbar, footer, carrito, tarjeta de producto, subir fotos…
  pages/                 páginas de la tienda
  pages/admin/           panel de administración
  lib/                   formatos (COP), WhatsApp, subida de imágenes, constantes
  styles/global.css      todos los estilos (colores en variables CSS)
firestore.rules          quién puede leer y escribir cada cosa
```

## Seguridad
- Cualquiera puede ver productos, categorías y la configuración de la página.
- Solo los admin pueden crear o editar productos, categorías, la página y los pedidos.
- Un cliente solo ve sus propios pedidos y solo puede cancelarlos si siguen pendientes.
- Nadie puede ponerse admin a sí mismo desde la página.

## Para más adelante
- Pagos en línea (Wompi, Mercado Pago o ePayco) con una Cloud Function
- Correo automático cuando cambia el estado del pedido
- Cupones de descuento
