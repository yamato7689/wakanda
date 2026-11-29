import React from 'react'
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
import Login from './app/features/modules/authorization/pages/login'
import MemorizationNotes from './app/features/modules/music/pages/memorization-notes'
import NotFound from './app/features/modules/common/pages/notFound'

const container = document.getElementById('root')
const root = createRoot(container)

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/music/memorization" element={<MemorizationNotes />} />
              <Route path="/modulo/:id" element={<ModulePlaceholder />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
)

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister()
