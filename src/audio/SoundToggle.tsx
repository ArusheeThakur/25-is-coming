import { useCallback, useEffect, useRef, useState } from 'react'
import { createChaseAudio, type SoundCue } from './chaseAudio'

export function useChaseAudio() {
  const audio = useRef<ReturnType<typeof createChaseAudio> | null>(null)
  const nextEnabled = useRef(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => () => {
    audio.current?.dispose()
    audio.current = null
  }, [])

  async function toggle() {
    nextEnabled.current = !nextEnabled.current
    if (!nextEnabled.current) {
      audio.current?.mute()
      setEnabled(false)
      return
    }
    try {
      const engine = audio.current ??= createChaseAudio()
      await engine.enable()
      if (audio.current !== engine) return
      if (!nextEnabled.current) engine.mute()
      setEnabled(nextEnabled.current)
    } catch {
      nextEnabled.current = false
      setEnabled(false)
    }
  }

  const play = useCallback((cue: SoundCue, strength?: number) => audio.current?.play(cue, strength), [])
  return { enabled, toggle, play }
}

export function SoundToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="sound-toggle" aria-label="Sound" aria-pressed={enabled} onClick={onToggle}>
      <span className="sound-icon" aria-hidden="true">
        <i className="speaker" />
        <i className={enabled ? 'wave' : 'mute'} />
      </span>
      <span>Sound {enabled ? 'on' : 'off'}</span>
    </button>
  )
}
