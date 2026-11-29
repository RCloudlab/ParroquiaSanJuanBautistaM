import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App, { precargarRuta } from './App.tsx'

// Cada página llega ya dibujada en el HTML (scripts/prerender.mjs). Antes de
// montar React se descarga el código de la página actual; mientras tanto el
// visitante sigue viendo ese HTML, sin parpadeos.
precargarRuta(window.location.pathname).then(() => {
  // React crea su propio <title>, descripción y canonical al arrancar, así
  // que se quitan los del HTML para no dejarlos duplicados.
  document.head.querySelectorAll('[data-prerender]').forEach(el => el.remove())

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})
