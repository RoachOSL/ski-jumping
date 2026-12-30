import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/app/App.tsx'
import './ui/i18n/i18n.ts'
import './ui/styles.css'

const root = document.getElementById('root')
if (!root) {
  throw new Error('index.html has no element with the id root')
}
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
