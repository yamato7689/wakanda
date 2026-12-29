import { Outlet } from 'react-router-dom'
import Navbar from '../navbar'

const Layout = () => (
  <div className="relative min-h-full overflow-x-hidden">
    <Navbar />
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-10 sm:pt-16">
      <Outlet />
    </main>
  </div>
)

export default Layout
