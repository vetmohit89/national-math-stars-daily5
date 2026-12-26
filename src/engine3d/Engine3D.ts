import { PALETTE, type CameraSpec } from '../types'

export type Vec3 = [number, number, number]

interface ProjectedPoint {
  x: number
  y: number
  z: number
  scale: number
}

interface PolyFace {
  isSphere?: false
  proj: ProjectedPoint[]
  avgZ: number
  fill: string
  stroke: string
  alpha: number
  lineWidth: number
}

interface SphereFace {
  isSphere: true
  x: number
  y: number
  r: number
  avgZ: number
  color: string
  alpha: number
}

interface Line3D {
  a: ProjectedPoint
  b: ProjectedPoint
  color: string
  width: number
  dashed: boolean
}

interface Label3D {
  x: number
  y: number
  z: number
  text: string
  bg: string | null
  fg: string | null
  bold: boolean
  size: number
}

export interface PolyOptions {
  stroke?: string
  alpha?: number
  lineWidth?: number
  unlit?: boolean
}

export interface BoxFaceColors {
  front?: string
  back?: string
  top?: string
  bottom?: string
  left?: string
  right?: string
}

export class Engine3D {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  public cam: CameraSpec = { yaw: 0.45, pitch: 0.35, dist: 14 }
  public targetCam: CameraSpec = { yaw: 0.45, pitch: 0.35, dist: 14 }
  public faces: Array<PolyFace | SphereFace> = []
  public labels: Label3D[] = []
  public lines: Line3D[] = []
  public time = 0
  public stepAnim = 1
  public explode = 0
  public w = 600
  public h = 380
  public isLightTheme = true
  public fgColor = '#0f172a'

  private dragging = false
  private lastX = 0
  private lastY = 0
  private cleanupFns: Array<() => void> = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2D canvas context unavailable')
    this.ctx = ctx
    this.bindPointer()
  }

  private bindPointer() {
    const el = this.canvas
    const startDrag = (x: number, y: number) => {
      this.dragging = true
      this.lastX = x
      this.lastY = y
    }
    const moveDrag = (x: number, y: number) => {
      if (!this.dragging) return
      const dx = x - this.lastX
      const dy = y - this.lastY
      this.lastX = x
      this.lastY = y
      this.targetCam.yaw += dx * 0.011
      this.targetCam.pitch = Math.max(-0.95, Math.min(1.3, this.targetCam.pitch + dy * 0.011))
    }
    const endDrag = () => {
      this.dragging = false
    }

    const supportsPointer = typeof window !== 'undefined' && 'PointerEvent' in window
    if (supportsPointer) {
      const onDown = (e: PointerEvent) => {
        startDrag(e.clientX, e.clientY)
        try {
          el.setPointerCapture(e.pointerId)
        } catch {
          // ignore synthetic events
        }
      }
      const onMove = (e: PointerEvent) => moveDrag(e.clientX, e.clientY)
      const onTouchMovePrevent = (e: TouchEvent) => {
        if (this.dragging && e.cancelable) e.preventDefault()
      }
      el.addEventListener('pointerdown', onDown)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerup', endDrag)
      el.addEventListener('pointercancel', endDrag)
      el.addEventListener('touchmove', onTouchMovePrevent, { passive: false })
      this.cleanupFns.push(() => {
        el.removeEventListener('pointerdown', onDown)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', endDrag)
        el.removeEventListener('pointercancel', endDrag)
        el.removeEventListener('touchmove', onTouchMovePrevent)
      })
    } else {
      const onMouseDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY)
      const onMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY)
      const onTouchStart = (e: TouchEvent) => {
        if (e.touches.length === 1) {
          startDrag(e.touches[0].clientX, e.touches[0].clientY)
        }
      }
      const onTouchMove = (e: TouchEvent) => {
        if (this.dragging && e.touches.length === 1) {
          if (e.cancelable) e.preventDefault()
          moveDrag(e.touches[0].clientX, e.touches[0].clientY)
        }
      }
      el.addEventListener('mousedown', onMouseDown)
      el.addEventListener('mousemove', onMouseMove)
      el.addEventListener('mouseup', endDrag)
      el.addEventListener('mouseleave', endDrag)
      el.addEventListener('touchstart', onTouchStart, { passive: true })
      el.addEventListener('touchmove', onTouchMove, { passive: false })
      el.addEventListener('touchend', endDrag)
      el.addEventListener('touchcancel', endDrag)
      this.cleanupFns.push(() => {
        el.removeEventListener('mousedown', onMouseDown)
        el.removeEventListener('mousemove', onMouseMove)
        el.removeEventListener('mouseup', endDrag)
        el.removeEventListener('mouseleave', endDrag)
        el.removeEventListener('touchstart', onTouchStart)
        el.removeEventListener('touchmove', onTouchMove)
        el.removeEventListener('touchend', endDrag)
        el.removeEventListener('touchcancel', endDrag)
      })
    }
  }

  dispose() {
    this.cleanupFns.forEach((fn) => fn())
    this.cleanupFns = []
    try {
      this.canvas.width = 0
      this.canvas.height = 0
    } catch {
      // ignore mock canvas
    }
  }

  setCamera(cam: CameraSpec, instant = false) {
    this.targetCam = { ...cam }
    if (instant) this.cam = { ...cam }
  }

  zoom(delta: number) {
    this.targetCam.dist = Math.max(6.5, Math.min(28, this.targetCam.dist + delta))
  }

  beginFrame(theme: 'light' | 'dark') {
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    const dpr = Math.min(2, Math.max(1, rawDpr))
    const rect = this.canvas.getBoundingClientRect()
    const cssW = rect.width || this.canvas.clientWidth || 600
    const cssH = rect.height || this.canvas.clientHeight || 380
    const w = Math.max(120, Math.round(cssW))
    const h = Math.max(120, Math.round(cssH))
    const targetW = Math.round(w * dpr)
    const targetH = Math.round(h * dpr)
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW
      this.canvas.height = targetH
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.w = w
    this.h = h

    this.cam.yaw += (this.targetCam.yaw - this.cam.yaw) * 0.16
    this.cam.pitch += (this.targetCam.pitch - this.cam.pitch) * 0.16
    this.cam.dist += (this.targetCam.dist - this.cam.dist) * 0.16

    this.faces = []
    this.labels = []
    this.lines = []
    this.isLightTheme = theme === 'light'
    this.fgColor = this.isLightTheme ? '#0f172a' : '#f8fafc'
  }

  project(p: Vec3): ProjectedPoint {
    const cy = Math.cos(this.cam.yaw)
    const sy = Math.sin(this.cam.yaw)
    const cp = Math.cos(this.cam.pitch)
    const sp = Math.sin(this.cam.pitch)
    const x1 = p[0] * cy - p[2] * sy
    const z1 = p[0] * sy + p[2] * cy
    const y1 = p[1]
    const y2 = y1 * cp - z1 * sp
    const z2 = y1 * sp + z1 * cp
    const cz = this.cam.dist - z2
    const fovFactor = this.w < 460 ? 0.96 : 1.15
    const fov = Math.min(this.w, this.h) * fovFactor
    const scale = fov / Math.max(1.2, cz)
    return {
      x: this.w / 2 + x1 * scale,
      y: this.h / 2 - y2 * scale,
      z: z2,
      scale,
    }
  }

  shadeColor(hex: string, factor: number): string {
    let r = 128
    let g = 128
    let b = 128
    if (hex && hex.startsWith('#') && hex.length === 7) {
      r = parseInt(hex.slice(1, 3), 16)
      g = parseInt(hex.slice(3, 5), 16)
      b = parseInt(hex.slice(5, 7), 16)
    }
    r = Math.max(0, Math.min(255, Math.round(r * factor)))
    g = Math.max(0, Math.min(255, Math.round(g * factor)))
    b = Math.max(0, Math.min(255, Math.round(b * factor)))
    return `rgb(${r},${g},${b})`
  }

  addPoly(verts: Vec3[], color: string, opts: PolyOptions = {}) {
    const [a, b, c] = verts
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2]
    const vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2]
    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const len = Math.hypot(nx, ny, nz) || 1
    nx /= len
    ny /= len
    nz /= len

    const dot = Math.abs(nx * 0.42 + ny * 0.78 + nz * 0.46)
    const shade = opts.unlit ? 1 : 0.58 + 0.46 * dot
    const proj = verts.map((v) => this.project(v))
    const avgZ = proj.reduce((s, p) => s + p.z, 0) / proj.length

    this.faces.push({
      proj,
      avgZ,
      fill: this.shadeColor(color, shade),
      stroke: opts.stroke || (this.isLightTheme ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.16)'),
      alpha: opts.alpha ?? 1,
      lineWidth: opts.lineWidth ?? 1,
    })
  }

  addBox(
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    colorOrMap: string | BoxFaceColors,
    opts: PolyOptions = {},
  ) {
    const hx = sx / 2,
      hy = sy / 2,
      hz = sz / 2
    const v: Vec3[] = [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz],
    ]
    const col = (face: keyof BoxFaceColors) =>
      typeof colorOrMap === 'string' ? colorOrMap : colorOrMap[face] || PALETTE.whiteCube
    this.addPoly([v[4], v[5], v[6], v[7]], col('front'), opts)
    this.addPoly([v[1], v[0], v[3], v[2]], col('back'), opts)
    this.addPoly([v[3], v[7], v[6], v[2]], col('top'), opts)
    this.addPoly([v[0], v[1], v[5], v[4]], col('bottom'), opts)
    this.addPoly([v[5], v[1], v[2], v[6]], col('right'), opts)
    this.addPoly([v[0], v[4], v[7], v[3]], col('left'), opts)
  }

  addPyramid(cx: number, cy: number, cz: number, r: number, h: number, color: string, opts: PolyOptions = {}) {
    const b = cy - h / 2,
      t = cy + h / 2
    const p0: Vec3 = [cx - r, b, cz - r]
    const p1: Vec3 = [cx + r, b, cz - r]
    const p2: Vec3 = [cx + r, b, cz + r]
    const p3: Vec3 = [cx - r, b, cz + r]
    const apex: Vec3 = [cx, t, cz]
    this.addPoly([p0, p1, p2, p3], color, opts)
    this.addPoly([p3, p2, apex], color, opts)
    this.addPoly([p2, p1, apex], color, opts)
    this.addPoly([p1, p0, apex], color, opts)
    this.addPoly([p0, p3, apex], color, opts)
  }

  addOctahedron(cx: number, cy: number, cz: number, r: number, color: string, opts: PolyOptions = {}) {
    const top: Vec3 = [cx, cy + r * 1.15, cz]
    const bot: Vec3 = [cx, cy - r * 1.15, cz]
    const ring: Vec3[] = [
      [cx + r, cy, cz],
      [cx, cy, cz + r],
      [cx - r, cy, cz],
      [cx, cy, cz - r],
    ]
    for (let i = 0; i < 4; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 4]
      this.addPoly([a, b, top], color, opts)
      this.addPoly([b, a, bot], color, opts)
    }
  }

  addCylinder(
    cx: number,
    cy: number,
    cz: number,
    r: number,
    h: number,
    segs: number,
    color: string,
    opts: PolyOptions = {},
  ) {
    const topY = cy + h / 2,
      botY = cy - h / 2
    const topRing: Vec3[] = []
    const botRing: Vec3[] = []
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2
      const x = cx + Math.cos(a) * r
      const z = cz + Math.sin(a) * r
      topRing.push([x, topY, z])
      botRing.push([x, botY, z])
    }
    this.addPoly(topRing, color, opts)
    this.addPoly([...botRing].reverse(), color, opts)
    for (let i = 0; i < segs; i++) {
      const n = (i + 1) % segs
      this.addPoly([botRing[i], botRing[n], topRing[n], topRing[i]], color, opts)
    }
  }

  addExtrudedPolygon(
    cx: number,
    cy: number,
    cz: number,
    pts2d: Array<[number, number]>,
    depth: number,
    color: string,
    opts: PolyOptions = {},
  ) {
    const zf = cz + depth / 2,
      zb = cz - depth / 2
    const front: Vec3[] = pts2d.map(([x, y]) => [cx + x, cy + y, zf])
    const back: Vec3[] = pts2d.map(([x, y]) => [cx + x, cy + y, zb])
    this.addPoly(front, color, opts)
    this.addPoly([...back].reverse(), color, opts)
    for (let i = 0; i < pts2d.length; i++) {
      const n = (i + 1) % pts2d.length
      this.addPoly([back[i], back[n], front[n], front[i]], color, opts)
    }
  }

  addStar3D(cx: number, cy: number, cz: number, r: number, color: string, opts: PolyOptions = {}) {
    const pts: Array<[number, number]> = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2
      const rad = i % 2 === 0 ? r : r * 0.46
      pts.push([Math.cos(a) * rad, -Math.sin(a) * rad])
    }
    this.addExtrudedPolygon(cx, cy, cz, pts, r * 0.55, color, opts)
  }

  addHexagon3D(cx: number, cy: number, cz: number, r: number, color: string, opts: PolyOptions = {}) {
    const pts: Array<[number, number]> = []
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      pts.push([Math.cos(a) * r, Math.sin(a) * r])
    }
    this.addExtrudedPolygon(cx, cy, cz, pts, r * 0.65, color, opts)
  }

  addSphere(cx: number, cy: number, cz: number, r: number, color: string, opts: { alpha?: number } = {}) {
    const p = this.project([cx, cy, cz])
    this.faces.push({
      isSphere: true,
      x: p.x,
      y: p.y,
      r: Math.max(3, r * p.scale),
      avgZ: p.z,
      color,
      alpha: opts.alpha ?? 1,
    })
  }

  addLine3D(p1: Vec3, p2: Vec3, color: string, width = 2, dashed = false) {
    this.lines.push({ a: this.project(p1), b: this.project(p2), color, width, dashed })
  }

  addArc3D(p1: Vec3, p2: Vec3, liftY: number, color: string, dashed = false) {
    const steps = 14
    let prev = p1
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const cur: Vec3 = [
        p1[0] + (p2[0] - p1[0]) * t,
        p1[1] + (p2[1] - p1[1]) * t + Math.sin(t * Math.PI) * liftY,
        p1[2] + (p2[2] - p1[2]) * t,
      ]
      this.addLine3D(prev, cur, color, 2.5, dashed)
      prev = cur
    }
  }

  addLabel3D(
    x: number,
    y: number,
    z: number,
    text: string,
    opts: { bg?: string | null; fg?: string | null; bold?: boolean; size?: number } = {},
  ) {
    const p = this.project([x, y, z])
    this.labels.push({
      x: p.x,
      y: p.y,
      z: p.z,
      text,
      bg: opts.bg ?? null,
      fg: opts.fg ?? null,
      bold: opts.bold ?? true,
      size: opts.size ?? 12,
    })
  }

  addStageFloor(w = 12, d = 8, y = -2.2) {
    const col = this.isLightTheme ? '#e2e8f0' : '#1e293b'
    this.addBox(0, y - 0.14, 0, w, 0.24, d, col, {
      alpha: 0.72,
      stroke: this.isLightTheme ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)',
    })
  }

  render() {
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.w, this.h)

    this.faces.sort((a, b) => a.avgZ - b.avgZ)

    for (const f of this.faces) {
      ctx.save()
      ctx.globalAlpha = f.alpha
      if (f.isSphere) {
        const grad = ctx.createRadialGradient(
          f.x - f.r * 0.32,
          f.y - f.r * 0.32,
          f.r * 0.12,
          f.x,
          f.y,
          f.r,
        )
        grad.addColorStop(0, this.shadeColor(f.color, 1.38))
        grad.addColorStop(0.55, f.color)
        grad.addColorStop(1, this.shadeColor(f.color, 0.52))
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
        ctx.strokeStyle = this.isLightTheme ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.14)'
        ctx.lineWidth = 1
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.moveTo(f.proj[0].x, f.proj[0].y)
        for (let i = 1; i < f.proj.length; i++) ctx.lineTo(f.proj[i].x, f.proj[i].y)
        ctx.closePath()
        ctx.fillStyle = f.fill
        ctx.fill()
        ctx.strokeStyle = f.stroke
        ctx.lineWidth = f.lineWidth
        ctx.lineJoin = 'round'
        ctx.stroke()
      }
      ctx.restore()
    }

    for (const ln of this.lines) {
      ctx.save()
      ctx.beginPath()
      if (ln.dashed) ctx.setLineDash([5, 4])
      ctx.moveTo(ln.a.x, ln.a.y)
      ctx.lineTo(ln.b.x, ln.b.y)
      ctx.strokeStyle = ln.color
      ctx.lineWidth = ln.width
      ctx.stroke()
      ctx.restore()
    }

    this.labels.sort((a, b) => a.z - b.z)
    for (const lb of this.labels) {
      ctx.save()
      const scaledSize = Math.round(lb.size * 1.2)
      ctx.font = `${lb.bold ? '700' : '500'} ${scaledSize}px system-ui, -apple-system, sans-serif`
      const tw = ctx.measureText(lb.text).width
      const padX = 9
      const padY = 5
      const bw = tw + padX * 2
      const bh = scaledSize + padY * 2
      const bx = lb.x - bw / 2
      const by = lb.y - bh / 2

      ctx.fillStyle = lb.bg || (this.isLightTheme ? 'rgba(255,255,255,0.96)' : 'rgba(15,23,42,0.92)')
      ctx.strokeStyle = this.isLightTheme ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(bx, by, bw, bh, 7)
      } else {
        ctx.rect(bx, by, bw, bh)
      }
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = lb.fg || this.fgColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(lb.text, lb.x, lb.y + 0.5)
      ctx.restore()
    }
  }
}
