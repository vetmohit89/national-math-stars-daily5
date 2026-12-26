import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Engine3D } from '../engine3d/Engine3D'
import { renderSceneByEngine } from '../engine3d/renderers'
import type { Question } from '../types'

interface Scene3DViewerProps {
  question: Question
  unlocked: boolean
  theme: 'light' | 'dark'
  onUnlock: () => void
}

export function Scene3DViewer({ question, unlocked, theme, onUnlock }: Scene3DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const engineRef = useRef<Engine3D | null>(null)
  const steps = question.scene.steps
  const sceneKey = `${question.id}-${unlocked ? 'open' : 'setup'}`
  const defaultStepIdx = unlocked && steps.length > 1 ? 1 : 0

  const [viewerState, setViewerState] = useState(() => ({
    sceneKey,
    stepIdx: defaultStepIdx,
    explodePct: 0,
    playing: false,
  }))
  const [renderError, setRenderError] = useState<string | null>(null)

  const sameScene = viewerState.sceneKey === sceneKey
  const stepIdx = sameScene ? viewerState.stepIdx : defaultStepIdx
  const explodePct = sameScene ? viewerState.explodePct : 0
  const playing = sameScene ? viewerState.playing : false

  const setStepIdx = (updater: number | ((prev: number) => number)) => {
    setViewerState((prev) => {
      const base =
        prev.sceneKey === sceneKey
          ? prev
          : { sceneKey, stepIdx: defaultStepIdx, explodePct: 0, playing: false }
      const nextIdx = typeof updater === 'function' ? updater(base.stepIdx) : updater
      return { ...base, stepIdx: nextIdx }
    })
  }

  const setExplodePct = (val: number) => {
    setViewerState((prev) => {
      const base =
        prev.sceneKey === sceneKey
          ? prev
          : { sceneKey, stepIdx: defaultStepIdx, explodePct: 0, playing: false }
      return { ...base, explodePct: val }
    })
  }

  const setPlaying = (val: boolean) => {
    setViewerState((prev) => {
      const base =
        prev.sceneKey === sceneKey
          ? prev
          : { sceneKey, stepIdx: defaultStepIdx, explodePct: 0, playing: false }
      return { ...base, playing: val }
    })
  }

  const activeStepIdx = unlocked ? Math.min(stepIdx, steps.length - 1) : 0
  const activeStep = steps[activeStepIdx]

  // Reset camera & explode cleanly when question or unlock state changes (without remounting <canvas>)
  useEffect(() => {
    const eng = engineRef.current
    if (!eng) return
    eng.setCamera(question.scene.defaultCam, true)
    eng.explode = 0
    eng.stepAnim = 0
  }, [question.id, question.scene.defaultCam, unlocked])

  // Trigger step transition animation on step change
  useEffect(() => {
    if (engineRef.current) engineRef.current.stepAnim = 0
  }, [activeStepIdx])

  // Auto-play timer
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setViewerState((prev) => {
        const base =
          prev.sceneKey === sceneKey
            ? prev
            : { sceneKey, stepIdx: defaultStepIdx, explodePct: 0, playing: false }
        if (base.stepIdx < steps.length - 1) {
          return { ...base, stepIdx: base.stepIdx + 1 }
        }
        return { ...base, playing: false }
      })
    }, 2400)
    return () => window.clearInterval(timer)
  }, [playing, sceneKey, defaultStepIdx, steps.length])

  // Sync latest scene props to ref inside effect (React 19 safe)
  const latestProps = useRef({ question, activeStep, theme })
  useEffect(() => {
    latestProps.current = { question, activeStep, theme }
  }, [question, activeStep, theme])

  // Initialize Engine3D + resilient animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let eng: Engine3D
    try {
      eng = new Engine3D(canvas)
      eng.setCamera(latestProps.current.question.scene.defaultCam, true)
      engineRef.current = eng
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : 'Unable to initialize 3D canvas')
      return
    }

    let rafId = 0
    let errored = false
    const tick = () => {
      try {
        eng.time += 0.016
        eng.stepAnim = Math.min(1, eng.stepAnim + 0.045)
        const { question: q, activeStep: st, theme: th } = latestProps.current
        eng.beginFrame(th)
        renderSceneByEngine(eng, q.scene.engine, st.data, eng.stepAnim)
        eng.render()
        if (errored) {
          errored = false
          setRenderError(null)
        }
      } catch (err) {
        if (!errored) {
          errored = true
          setRenderError(err instanceof Error ? err.message : '3D render error')
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      eng.dispose()
      engineRef.current = null
    }
  }, [])

  const handleExplodeChange = (val: number) => {
    setExplodePct(val)
    if (engineRef.current) engineRef.current.explode = val / 100
  }

  const handleResetCam = () => {
    setExplodePct(0)
    if (engineRef.current) {
      engineRef.current.setCamera(question.scene.defaultCam, false)
      engineRef.current.explode = 0
    }
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
    } else {
      if (stepIdx >= steps.length - 1) setStepIdx(0)
      setPlaying(true)
    }
  }

  const isFinalStep = unlocked && activeStepIdx === steps.length - 1

  return (
    <section id="scene-3d-panel" className="panel-card" aria-label="Interactive 3D Explanation Studio">
      <div className="studio-toolbar">
        <div className="studio-title-group">
          <span className="studio-title">3D Visual Explorer</span>
          <span className="mode-badge">
            {unlocked ? `3D Proof · Step ${activeStepIdx + 1}/${steps.length}` : 'Problem Setup'}
          </span>
        </div>

        <div className="btn-group">
          {question.scene.supportsExplode && (
            <label className="slider-label">
              <span>{question.scene.explodeLabel || 'Explode'}</span>
              <input
                id="scene-explode-slider"
                type="range"
                min={0}
                max={100}
                value={explodePct}
                onChange={(e) => handleExplodeChange(Number(e.target.value))}
              />
            </label>
          )}
          <button
            id="btn-zoom-in"
            type="button"
            className="btn btn-icon"
            title="Zoom in"
            onClick={() => engineRef.current?.zoom(-2)}
          >
            <ZoomIn size={14} />
          </button>
          <button
            id="btn-zoom-out"
            type="button"
            className="btn btn-icon"
            title="Zoom out"
            onClick={() => engineRef.current?.zoom(2)}
          >
            <ZoomOut size={14} />
          </button>
          <button id="btn-reset-3d" type="button" className="btn btn-sm" onClick={handleResetCam}>
            <RotateCcw size={13} />
            Reset 3D
          </button>
        </div>
      </div>

      <div className="canvas-stage">
        <canvas ref={canvasRef} id="scene-3d-canvas" className="canvas-3d" />
        {renderError && (
          <div className="canvas-error-overlay" role="alert">
            3D preview error: {renderError}
          </div>
        )}
        <div className="canvas-hint-chip">Drag to rotate 360°</div>
        {isFinalStep && (
          <div className="answer-chip-overlay">
            Answer: {question.answer}
            {question.unit ? ` ${question.unit}` : ''}
          </div>
        )}
      </div>

      <div className="stepper-footer">
        {!unlocked ? (
          <div className="locked-row">
            <span>
              <strong>Interactive 3D Setup:</strong> Spin the model above to inspect the puzzle. Submit your answer or
              open the animated 3D proof anytime.
            </span>
            <button id="btn-unlock-3d" type="button" className="btn btn-primary btn-sm" onClick={onUnlock}>
              Walk Through 3D Answer
            </button>
          </div>
        ) : (
          <>
            <div className="stepper-controls">
              <div className="step-dots">
                {steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`step-dot ${idx === activeStepIdx ? 'active' : ''}`}
                    onClick={() => {
                      setPlaying(false)
                      setStepIdx(idx)
                    }}
                  >
                    {idx === 0 ? 'Setup' : `Step ${idx}`}
                  </button>
                ))}
              </div>
              <div className="btn-group">
                <button
                  id="btn-step-prev"
                  type="button"
                  className="btn btn-sm"
                  disabled={activeStepIdx === 0}
                  onClick={() => {
                    setPlaying(false)
                    setStepIdx((p) => Math.max(0, p - 1))
                  }}
                >
                  ← Back
                </button>
                <button id="btn-step-play" type="button" className="btn btn-sm" onClick={togglePlay}>
                  {playing ? <Pause size={13} /> : <Play size={13} />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  id="btn-step-next"
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={activeStepIdx === steps.length - 1}
                  onClick={() => {
                    setPlaying(false)
                    setStepIdx((p) => Math.min(steps.length - 1, p + 1))
                  }}
                >
                  Next Step →
                </button>
              </div>
            </div>

            <div key={`${question.id}-${activeStepIdx}`} className="step-caption">
              <div className="step-caption-title">{activeStep.title}</div>
              <div className="step-caption-text">{activeStep.text}</div>
              {activeStep.equation && <div className="step-equation-pill">{activeStep.equation}</div>}
              {activeStep.bullets && activeStep.bullets.length > 0 && (
                <ul className="step-bullets">
                  {activeStep.bullets.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
              {activeStep.legend && activeStep.legend.length > 0 && (
                <div className="step-legend">
                  {activeStep.legend.map((item, i) => (
                    <span key={i} className="legend-chip">
                      <span className="legend-swatch" style={{ background: item.color }} />
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
