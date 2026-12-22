import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {})
  })
}

const syncAngle = () => {
  const angle = screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0
  document.documentElement.dataset.angle = String(((angle % 360) + 360) % 360)
}
syncAngle()
screen.orientation?.addEventListener('change', syncAngle)
window.addEventListener('orientationchange', syncAngle)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
