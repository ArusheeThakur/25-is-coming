export type SoundCue = 'runnerStep' | 'monsterStep' | 'impact' | 'paper' | 'jump' | 'land' | 'suction' | 'pop' | 'wardrobe' | 'kick' | 'miniPop' | 'miniStep' | 'miniStomp'

type Noise = { duration: number; level: number; from: number; to: number; attack?: number; type?: BiquadFilterType }
type Tone = { duration: number; level: number; from: number; to: number; attack?: number; type?: OscillatorType }
type Voice = { noise?: Noise; tone?: Tone }

const voices: Record<SoundCue, Voice> = {
  runnerStep: { noise: { duration: 0.079, level: 0.075, from: 1060, to: 420, type: 'lowpass' }, tone: { duration: 0.061, level: 0.015, from: 175, to: 92 } },
  monsterStep: { noise: { duration: 0.142, level: 0.14, from: 500, to: 180, type: 'lowpass' }, tone: { duration: 0.151, level: 0.105, from: 85, to: 34 } },
  impact: { noise: { duration: 0.21, level: 0.16, from: 950, to: 155, type: 'lowpass' }, tone: { duration: 0.215, level: 0.10, from: 114, to: 40 } },
  paper: { noise: { duration: 0.28, level: 0.16, from: 2900, to: 1080, attack: 0.025, type: 'bandpass' } },
  jump: { noise: { duration: 0.14, level: 0.05, from: 460, to: 1310, attack: 0.03 }, tone: { duration: 0.13, level: 0.04, from: 130, to: 256, attack: 0.02 } },
  land: { noise: { duration: 0.135, level: 0.13, from: 800, to: 255, type: 'lowpass' }, tone: { duration: 0.14, level: 0.045, from: 115, to: 52 } },
  suction: { noise: { duration: 1.54, level: 0.15, from: 260, to: 1930, attack: 0.56 }, tone: { duration: 1.51, level: 0.065, from: 72, to: 220, attack: 0.66, type: 'triangle' } },
  pop: { noise: { duration: 0.135, level: 0.10, from: 1620, to: 455 }, tone: { duration: 0.19, level: 0.125, from: 320, to: 108, type: 'sine' } },
  wardrobe: { noise: { duration: 0.18, level: 0.11, from: 850, to: 1780, attack: 0.032 }, tone: { duration: 0.24, level: 0.055, from: 291, to: 588, type: 'triangle' } },
  kick: { noise: { duration: 0.17, level: 0.19, from: 1840, to: 238, type: 'lowpass' }, tone: { duration: 0.21, level: 0.14, from: 151, to: 52 } },
  miniPop: { noise: { duration: 0.115, level: 0.079, from: 1460, to: 380 }, tone: { duration: 0.12, level: 0.084, from: 245, to: 91, type: 'triangle' } },
  miniStep: { noise: { duration: 0.059, level: 0.063, from: 1450, to: 585, type: 'lowpass' } },
  miniStomp: { noise: { duration: 0.086, level: 0.083, from: 850, to: 295, type: 'lowpass' }, tone: { duration: 0.075, level: 0.040, from: 113, to: 62 } },
}

function envelope(context: AudioContext, output: AudioNode, now: number, voice: Noise | Tone, strength: number) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, voice.level * strength), now + (voice.attack ?? 0.008))
  gain.gain.exponentialRampToValueAtTime(0.0001, now + voice.duration)
  gain.connect(output)
  return gain
}

export function createChaseAudio() {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)

  const noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * 1.65), context.sampleRate)
  const samples = noiseBuffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  let enabled = false
  let disposed = false

  return {
    async enable() {
      await context.resume()
      if (disposed) return
      enabled = true
      master.gain.setTargetAtTime(0.36, context.currentTime, 0.018)
    },
    mute() {
      enabled = false
      if (!disposed) master.gain.setTargetAtTime(0, context.currentTime, 0.014)
    },
    play(cue: SoundCue, strength = 1) {
      if (!enabled || context.state !== 'running') return
      const now = context.currentTime + 0.006
      const { noise, tone } = voices[cue]
      const variation = 0.91 + Math.random() * 0.18
      const volume = Math.max(0.1, Math.min(1.4, strength))
      if (noise) {
        const source = context.createBufferSource()
        source.buffer = noiseBuffer
        const filter = context.createBiquadFilter()
        filter.type = noise.type ?? 'bandpass'
        filter.Q.value = 0.75
        filter.frequency.setValueAtTime(noise.from * variation, now)
        filter.frequency.exponentialRampToValueAtTime(noise.to * variation, now + noise.duration)
        const gain = envelope(context, master, now, noise, volume)
        source.connect(filter).connect(gain)
        source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect() }
        source.start(now, Math.random() * 0.09)
        source.stop(now + noise.duration + 0.012)
      }
      if (tone) {
        const source = context.createOscillator()
        source.type = tone.type ?? 'sine'
        source.frequency.setValueAtTime(tone.from * variation, now)
        source.frequency.exponentialRampToValueAtTime(tone.to * variation, now + tone.duration)
        const gain = envelope(context, master, now, tone, volume)
        source.connect(gain)
        source.onended = () => { source.disconnect(); gain.disconnect() }
        source.start(now)
        source.stop(now + tone.duration + 0.012)
      }
    },
    dispose() {
      enabled = false
      disposed = true
      void context.close().catch(() => undefined)
    },
  }
}
