import { useState, useRef, useCallback, useEffect } from 'react'

function createClick(audioCtx, frequency, duration, volume) {
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = 'sine'
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(volume, audioCtx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration)
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start(audioCtx.currentTime)
  osc.stop(audioCtx.currentTime + duration)
}

export default function App() {
  const [bpm, setBpm] = useState(120)
  const [playing, setPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(-1)

  const audioCtxRef = useRef(null)
  const intervalRef = useRef(null)
  const beatRef = useRef(0)

  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return audioCtxRef.current
  }, [])

  const tick = useCallback(() => {
    const ctx = getAudioCtx()
    const beat = beatRef.current
    if (beat === 0) {
      createClick(ctx, 1000, 0.08, 1)
    } else {
      createClick(ctx, 600, 0.06, 0.6)
    }
    setCurrentBeat(beat)
    beatRef.current = (beat + 1) % 4
  }, [getAudioCtx])

  const start = useCallback(() => {
    beatRef.current = 0
    tick()
    const ms = (60 / bpm) * 1000
    intervalRef.current = setInterval(tick, ms)
    setPlaying(true)
  }, [bpm, tick])

  const stop = useCallback(() => {
    clearInterval(intervalRef.current)
    intervalRef.current = null
    setPlaying(false)
    setCurrentBeat(-1)
    beatRef.current = 0
  }, [])

  useEffect(() => {
    if (playing) {
      clearInterval(intervalRef.current)
      const ms = (60 / bpm) * 1000
      intervalRef.current = setInterval(tick, ms)
    }
  }, [bpm, playing, tick])

  useEffect(() => {
    return () => clearInterval(intervalRef.current)
  }, [])

  return (
    <div className="app">
      <h1>Metronome</h1>

      <div className="beats">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`beat ${currentBeat === i ? 'active' : ''} ${i === 0 ? 'accent' : ''}`}
          />
        ))}
      </div>

      <div className="bpm-display">{bpm} BPM</div>

      <input
        type="range"
        min={30}
        max={300}
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        className="slider"
      />

      <div className="bpm-controls">
        <button onClick={() => setBpm((b) => Math.max(30, b - 1))}>-</button>
        <button onClick={() => setBpm((b) => Math.min(300, b + 1))}>+</button>
      </div>

      <button className="play-btn" onClick={playing ? stop : start}>
        {playing ? '⏹ Stop' : '▶ Start'}
      </button>
    </div>
  )
}
