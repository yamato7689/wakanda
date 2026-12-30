import { Outlet } from 'react-router-dom'
import Navbar from '../navbar'

// Mismas medidas que el marco de las páginas de clientes
const Layout = () => (
  <div className="mx-auto min-h-full max-w-5xl px-5 sm:px-10">
    <Navbar />
    <main className="pb-20 pt-10 sm:pt-20">
      <Outlet />
    </main>
  </div>
)

export default Layout
