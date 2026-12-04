import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing application root')
}

createRoot(root).render(
  <StrictMode>
    <main>
      <h1>25 Is Coming</h1>
    </main>
  </StrictMode>,
)
