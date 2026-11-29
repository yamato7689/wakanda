import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../sidebar'
import Navbar from '../navbar'

const Layout = () => {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar onMenu={() => setOpen(true)} />
        <main className="flex-1 px-4 py-8 sm:px-10 sm:py-12">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
