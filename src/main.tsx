import { lazy, StrictMode, Suspense, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { SoundToggle, useChaseAudio } from './audio/SoundToggle'
import './style.css'

const Diorama = lazy(() => import('./scene/Diorama'))
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribeToMotionPreference(update: () => void) {
  motionPreference.addEventListener('change', update)
  return () => motionPreference.removeEventListener('change', update)
}

function App() {
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, () => motionPreference.matches)
  const sound = useChaseAudio()

  return (
    <main className="experience">
      <header className="title">
        <h1>25 is coming<span>.</span></h1>
        <p>2002 babies for the remainder of 2026.</p>
      </header>
      <div className="scene">
        <Suspense fallback={null}>
          <Diorama reducedMotion={reducedMotion} playSound={sound.play} />
        </Suspense>
      </div>
      <SoundToggle enabled={sound.enabled} onToggle={sound.toggle} />
    </main>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')

createRoot(root).render(<StrictMode><App /></StrictMode>)
