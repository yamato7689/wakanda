import React, { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { store } from './app/store'
import { Provider } from 'react-redux'
import * as serviceWorker from './serviceWorker'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { ThemeProvider } from './app/shared/theme'
import Layout from './app/shared/components/layout'
import Home from './app/features/modules/common/pages/home'
import ModulePlaceholder from './app/features/modules/common/pages/module'
import MemorizationNotes from './app/features/modules/music/pages/memorization-notes'
import NotFound from './app/features/modules/common/pages/notFound'

// Estas páginas usan Firebase; se descargan solo cuando alguien las abre
const Login = lazy(() => import('./app/features/modules/authorization/pages/login'))
const Billing = lazy(() => import('./app/features/modules/billing/pages/admin'))
const Portal = lazy(() => import('./app/features/modules/billing/pages/portal'))
const Pay = lazy(() => import('./app/features/modules/billing/pages/pay'))
const PayResult = lazy(() => import('./app/features/modules/billing/pages/result'))

const container = document.getElementById('root')
const root = createRoot(container)

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/pagar/:token" element={<Pay />} />
              <Route path="/pago/resultado" element={<PayResult />} />
              <Route path="/mis-pagos" element={<Portal />} />
              <Route element={<Layout />}>
                <Route path="/cobros" element={<Billing />} />
                <Route path="/" element={<Home />} />
                <Route path="/music/memorization" element={<MemorizationNotes />} />
                <Route path="/modulo/:id" element={<ModulePlaceholder />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
)

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister()
