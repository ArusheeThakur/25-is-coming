import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const Diorama = lazy(() => import('./scene/Diorama'))

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing application root')
}

createRoot(root).render(
  <StrictMode>
    <main className="experience">
      <header className="title">
        <h1>25 is coming<span>.</span></h1>
        <p>2002 babies for the remainder of 2026.</p>
      </header>
      <div className="scene">
        <Suspense fallback={null}>
          <Diorama />
        </Suspense>
      </div>
    </main>
  </StrictMode>,
)
