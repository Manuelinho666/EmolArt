import { useEffect, lazy, Suspense } from 'react'
import Loader from './components/Loader'
import { Routes, Route, useLocation, Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import { RequireAuth, RequireAdmin } from './components/Guards'
import { firebaseReady } from './firebase'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Login from './pages/Login'
import Account from './pages/Account'
import NotFound from './pages/NotFound'
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Products = lazy(() => import('./pages/admin/Products'))
const Categories = lazy(() => import('./pages/admin/Categories'))
const Orders = lazy(() => import('./pages/admin/Orders'))
const Customers = lazy(() => import('./pages/admin/Customers'))
const Customize = lazy(() => import('./pages/admin/Customize'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80)
    else window.scrollTo({ top: 0 })
  }, [pathname, hash])
  return null
}

function StoreLayout() {
  return (
    <>
      <Navbar />
      <main><Outlet /></main>
      <Footer />
      <CartDrawer />
    </>
  )
}

export default function App() {
  return (
    <>
      {!firebaseReady && <div className="setup-banner">⚙️ Falta configurar Firebase: copia <code>.env.example</code> como <code>.env</code> y pon tus datos (ver README).</div>}
      <ScrollManager />
      <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/tienda" element={<Shop />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/pedido/:id" element={<RequireAuth><OrderSuccess /></RequireAuth>} />
          <Route path="/cuenta" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="pedidos" element={<Orders />} />
          <Route path="productos" element={<Products />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="clientes" element={<Customers />} />
          <Route path="personalizar" element={<Customize />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  )
}
