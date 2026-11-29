import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

// Cada página llega ya con su <title>, descripción y canonical escritos en
// el HTML (scripts/prerender.mjs). React crea los suyos al arrancar, así
// que se quitan los del HTML para no dejarlos duplicados.
document.head.querySelectorAll('[data-prerender]').forEach(el => el.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
