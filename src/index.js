import React, { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { store } from './app/store'
import { Provider } from 'react-redux'
import * as serviceWorker from './serviceWorker'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'

import { ThemeProvider } from './app/shared/theme'
import { isClientSite } from './app/shared/site'
import NotFound from './app/features/modules/common/pages/notFound'

// Cada página se descarga solo cuando alguien la abre
const Login = lazy(() => import('./app/features/modules/authorization/pages/login'))
const FamilyArea = lazy(() => import('./app/features/modules/authorization/components/family-area'))
const Access = lazy(() => import('./app/features/modules/authorization/pages/access'))
const Home = lazy(() => import('./app/features/modules/common/pages/home'))
const ModulePlaceholder = lazy(() => import('./app/features/modules/common/pages/module'))
const MemorizationNotes = lazy(() => import('./app/features/modules/music/pages/memorization-notes'))
const Billing = lazy(() => import('./app/features/modules/billing/pages/admin'))
const Portal = lazy(() => import('./app/features/modules/billing/pages/portal'))
const Pay = lazy(() => import('./app/features/modules/billing/pages/pay'))
const PayResult = lazy(() => import('./app/features/modules/billing/pages/result'))

document.title = isClientSite ? 'Pagos' : 'Wakanda · Plataforma familiar'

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
              {/* Todo lo de aquí adentro exige una cuenta de la familia; en el dominio de clientes no existe */}
              <Route element={isClientSite ? <Navigate to="/mis-pagos" replace /> : <FamilyArea />}>
                <Route path="/cobros" element={<Billing />} />
                <Route path="/" element={<Home />} />
                <Route path="/music/memorization" element={<MemorizationNotes />} />
                <Route path="/modulo/:id" element={<ModulePlaceholder />} />
                <Route path="/acceso" element={<Access />} />
              </Route>
              <Route path="*" element={<NotFound />} />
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
