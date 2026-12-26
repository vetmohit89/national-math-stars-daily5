import { PALETTE, type EngineKind } from '../types'
import { Engine3D, type Vec3 } from './Engine3D'

function easeOutBack(t: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

// 3D rotation helpers around pivot point
function rotX(p: Vec3, pivot: Vec3, ang: number): Vec3 {
  const y = p[1] - pivot[1]
  const z = p[2] - pivot[2]
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  return [p[0], pivot[1] + y * c - z * s, pivot[2] + y * s + z * c]
}

function rotZ(p: Vec3, pivot: Vec3, ang: number): Vec3 {
  const x = p[0] - pivot[0]
  const y = p[1] - pivot[1]
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  return [pivot[0] + x * c - y * s, pivot[1] + x * s + y * c, p[2]]
}

/* ============================================================================
 * 1. BALANCE SCALES 3D
 * ========================================================================== */
function drawScale3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const scales = (data.scales as Array<Record<string, unknown>>) || []
  const floorDepth = scales.length >= 3 ? 12.2 : 9.5
  eng.addStageFloor(14.2, floorDepth, -2.6)
  const bob = Math.sin(eng.time * 2.2) * 0.05
  const anim = Math.min(1, t)

  for (const sc of scales) {
    const z = Number(sc.z || 0)
    const baseY = -2.4
    const isNew = Boolean(sc.highlightNew)
    const beamColor = isNew ? PALETTE.emerald : PALETTE.wood
    const baseColor = isNew ? PALETTE.teal : PALETTE.woodDark
    eng.addPyramid(0, baseY + 0.75, z, 0.75, 1.5, baseColor)
    eng.addBox(0, baseY + 1.55, z, 7.2, 0.24, 0.45, beamColor)
    eng.addCylinder(-3.1, baseY + 1.8, z, 1.55, 0.16, 12, baseColor)
    eng.addCylinder(3.1, baseY + 1.8, z, 1.55, 0.16, 12, baseColor)

    const placePan = (items: Array<Record<string, unknown>>, centerX: number) => {
      const n = items.length
      items.forEach((it, idx) => {
        const cols = n <= 3 ? n : 3
        const row = Math.floor(idx / cols)
        const col = idx % cols
        const rowCount = Math.min(cols, n - row * cols)
        const ox = (col - (rowCount - 1) / 2) * 0.92
        const oz = (row - (Math.ceil(n / cols) - 1) / 2) * 0.85
        const liftY = it.lift ? 0.45 + anim * 1.35 : 0
        const popScale = it.pop ? 0.65 + 0.35 * easeOutBack(anim) : 1
        const alpha = it.lift ? Math.max(0.24, 1 - anim * 0.7) : it.ghost ? 0.35 : 1
        const y = baseY + 2.38 + liftY + (it.pop ? bob : 0)
        const x = centerX + ox
        const sz = 0.68 * popScale
        const color = String(it.color || PALETTE.blue)

        if (it.type === 'cube') eng.addBox(x, y, z + oz, sz, sz, sz, color, { alpha })
        else if (it.type === 'sphere') eng.addSphere(x, y, z + oz, sz * 0.56, color, { alpha })
        else if (it.type === 'pyramid') eng.addPyramid(x, y, z + oz, sz * 0.55, sz * 1.15, color, { alpha })
        else if (it.type === 'cylinder') eng.addCylinder(x, y, z + oz, sz * 0.45, sz * 1.05, 10, color, { alpha })
        else if (it.type === 'star') eng.addStar3D(x, y + 0.08, z + oz, sz * 0.72, color, { alpha })
        else if (it.type === 'diamond') eng.addOctahedron(x, y + 0.06, z + oz, sz * 0.58, color, { alpha })
        else if (it.type === 'hexagon') eng.addHexagon3D(x, y + 0.08, z + oz, sz * 0.78, color, { alpha })
        else if (it.type === 'weight') {
          eng.addBox(x, y + 0.05, z + oz, sz * 1.35, sz * 1.15, sz * 1.05, color, { alpha })
          eng.addLabel3D(x, y + 0.68, z + oz, String(it.val || ''), { bg: color, fg: '#ffffff', size: 12 })
        }

        if (it.badge) {
          eng.addLabel3D(x, y + 0.84, z + oz, String(it.badge), {
            bg: it.lift ? PALETTE.coral : PALETTE.emerald,
            fg: '#ffffff',
            size: 11,
          })
        }
      })
    }

    placePan((sc.left as Array<Record<string, unknown>>) || [], -3.1)
    placePan((sc.right as Array<Record<string, unknown>>) || [], 3.1)
    if (sc.label) {
      eng.addLabel3D(0, baseY - 0.12, z + 1.25, String(sc.label), {
        bg: isNew ? PALETTE.emerald : null,
        fg: isNew ? '#ffffff' : null,
        size: 12,
      })
    }
  }

  const swapArrow = data.swapArrow as { fromZ: number; toZ: number; x?: number; label?: string } | undefined
  if (swapArrow) {
    const ax = Number(swapArrow.x ?? -3.1)
    eng.addArc3D([ax, 0.9, swapArrow.fromZ], [ax, 0.9, swapArrow.toZ], 1.5, PALETTE.emerald, false)
    if (swapArrow.label) {
      eng.addLabel3D(ax, 2.35, (swapArrow.fromZ + swapArrow.toZ) / 2, swapArrow.label, {
        bg: PALETTE.emerald,
        fg: '#ffffff',
        size: 12,
      })
    }
  }
}

/* ============================================================================
 * 2. 3D CUBES, PAINTED PRISMS & TUNNELS
 * ========================================================================== */
function drawCubes3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  eng.addStageFloor(10.5, 10.5, -2.5)
  const exp = Math.max(eng.explode, Number(data.explode || 0) * Math.min(1, t))
  const mode = String(data.mode || 'pyramid')
  const hl = String(data.highlight || 'all')

  if (mode === 'pyramid') {
    const layers = Number(data.layers || 3)
    const showLayerCounts = Boolean(data.showLayerCounts)
    const layerCols = [PALETTE.blue, PALETTE.teal, PALETTE.amber, PALETTE.emerald]
    for (let ly = 0; ly < layers; ly++) {
      const n = layers - ly
      const col = layerCols[ly % layerCols.length]
      const isHl = hl === 'all' || hl === `layer${ly}`
      const alpha = isHl ? 1 : 0.16
      const yOff = (ly - (layers - 1) / 2) * (1.02 + exp * 1.1)
      for (let x = 0; x < n; x++) {
        for (let z = 0; z < n; z++) {
          const px = (x - (n - 1) / 2) * (1.02 + exp * 0.22)
          const pz = (z - (n - 1) / 2) * (1.02 + exp * 0.22)
          eng.addBox(px, yOff, pz, 0.94, 0.94, 0.94, col, { alpha })
        }
      }
      if (hl === `layer${ly}`) {
        eng.addLabel3D(0, yOff + 1.05, 0, `${n} × ${n} = ${n * n} cubes`, { bg: col, fg: '#ffffff', size: 13 })
      } else if (showLayerCounts) {
        eng.addLabel3D((n / 2) * 1.15 + 1.2, yOff, 0, `${n}×${n} = ${n * n}`, { bg: col, fg: '#ffffff', size: 11 })
      }
    }
    if (data.summaryLabel) {
      eng.addLabel3D(0, (layers / 2) * (1.02 + exp * 1.1) + 1.2, 0, String(data.summaryLabel), {
        bg: PALETTE.emerald,
        fg: '#ffffff',
        size: 13,
      })
    }
    return
  }

  if (mode === 'paintedPrism') {
    const nx = Number(data.nx || 3)
    const ny = Number(data.ny || 3)
    const nz = Number(data.nz || 3)
    const paintCol = String(data.paint || PALETTE.blue)
    const showNumbers = Boolean(data.showNumbers)
    const hlCol = PALETTE.gold
    let matchCount = 0

    for (let x = 0; x < nx; x++) {
      for (let y = 0; y < ny; y++) {
        for (let z = 0; z < nz; z++) {
          const exposed =
            (x === 0 || x === nx - 1 ? 1 : 0) +
            (y === 0 || y === ny - 1 ? 1 : 0) +
            (z === 0 || z === nz - 1 ? 1 : 0)

          let active = true
          if (hl === 'corners') active = exposed === 3
          else if (hl === 'edges') active = exposed === 2
          else if (hl === 'centers') active = exposed === 1
          else if (hl === 'core') active = exposed === 0

          const gap = 1.04 + exp * 0.72
          const px = (x - (nx - 1) / 2) * gap
          const py = (y - (ny - 1) / 2) * gap
          const pz = (z - (nz - 1) / 2) * gap

          let col = paintCol
          if (hl === 'byCount') {
            col =
              exposed === 3
                ? PALETTE.coral
                : exposed === 2
                  ? PALETTE.gold
                  : exposed === 1
                    ? PALETTE.emerald
                    : PALETTE.slate
          } else if (hl !== 'all' && active) {
            col = hlCol
          }

          const alpha = hl === 'byCount' ? (exposed === 0 ? 0.55 : 0.96) : active ? 1 : 0.12
          eng.addBox(
            px,
            py,
            pz,
            0.92,
            0.92,
            0.92,
            {
              left: x === 0 ? col : PALETTE.whiteCube,
              right: x === nx - 1 ? col : PALETTE.whiteCube,
              bottom: y === 0 ? col : PALETTE.whiteCube,
              top: y === ny - 1 ? col : PALETTE.whiteCube,
              back: z === 0 ? col : PALETTE.whiteCube,
              front: z === nz - 1 ? col : PALETTE.whiteCube,
            },
            { alpha },
          )

          if (showNumbers && hl !== 'all' && hl !== 'byCount' && active) {
            matchCount++
            eng.addLabel3D(px, py + 0.1, pz, String(matchCount), {
              bg: PALETTE.indigo,
              fg: '#ffffff',
              size: 10,
            })
          }
        }
      }
    }

    if (data.summaryLabel) {
      const topY = ((ny - 1) / 2) * (1.04 + exp * 0.72) + 1.45
      eng.addLabel3D(0, topY, 0, String(data.summaryLabel), {
        bg: PALETTE.emerald,
        fg: '#ffffff',
        size: 13,
      })
    }
    return
  }

  if (mode === 'missingCorner') {
    const side = Number(data.side || 2)
    const anim = Math.min(1, t)
    const hi = side - 1
    for (let x = 0; x < side; x++) {
      for (let y = 0; y < side; y++) {
        for (let z = 0; z < side; z++) {
          const isCorner = x === hi && y === hi && z === hi
          if (isCorner && hl === 'dent') continue
          const slide = isCorner && hl === 'popCorner' ? anim * 2.0 : 0
          const gap = 1.04 + exp * 0.5
          const px = (x - hi / 2) * gap + slide * 0.8
          const py = (y - hi / 2) * gap + slide * 0.7
          const pz = (z - hi / 2) * gap + slide * 0.8
          const innerCol = hl === 'dent' || hl === 'popCorner' ? PALETTE.gold : PALETTE.emerald
          eng.addBox(
            px,
            py,
            pz,
            0.94,
            0.94,
            0.94,
            {
              left: x === 0 ? PALETTE.emerald : PALETTE.whiteCube,
              right: x === hi ? PALETTE.emerald : x === hi - 1 && y === hi && z === hi ? innerCol : PALETTE.whiteCube,
              bottom: y === 0 ? PALETTE.emerald : PALETTE.whiteCube,
              top: y === hi ? PALETTE.emerald : y === hi - 1 && x === hi && z === hi ? innerCol : PALETTE.whiteCube,
              back: z === 0 ? PALETTE.emerald : PALETTE.whiteCube,
              front: z === hi ? PALETTE.emerald : z === hi - 1 && x === hi && y === hi ? innerCol : PALETTE.whiteCube,
            },
            { alpha: isCorner && hl === 'popCorner' ? 0.85 : 1 },
          )
        }
      }
    }
    if (hl === 'dent') {
      eng.addLabel3D(hi * 0.6 + 0.5, hi * 0.6 + 0.5, hi * 0.6 + 0.5, '3 new inner faces!', {
        bg: PALETTE.gold,
        fg: '#0f172a',
        size: 12,
      })
    }
    return
  }

  if (mode === 'tunnel333') {
    const tunnels = Number(data.tunnels || 2)
    const anim = Math.min(1, t)
    for (let x = 0; x < 3; x++) {
      for (let y = 0; y < 3; y++) {
        for (let z = 0; z < 3; z++) {
          const inT1 = x === 1 && y === 1
          const inT2 = y === 1 && z === 1
          const inT3 = tunnels >= 3 && x === 1 && z === 1
          const isCenter = x === 1 && y === 1 && z === 1
          const gap = 1.04 + exp * 0.5
          let px = (x - 1) * gap
          let py = (y - 1) * gap
          let pz = (z - 1) * gap
          let col: string = PALETTE.teal
          let alpha = 1

          if (hl === 'tunnel1' && inT1) {
            col = PALETTE.coral
            pz += anim * 2.5
            alpha = 0.65
          } else if (hl === 'tunnel2') {
            if (inT1 && !isCenter) continue
            if (isCenter) {
              eng.addBox(px, py, pz, 0.82, 0.82, 0.82, PALETTE.gold, { alpha: 0.3 })
              eng.addLabel3D(px, py + 0.1, pz, 'Shared center!', { bg: PALETTE.gold, fg: '#0f172a', size: 11 })
              continue
            }
            if (inT2) {
              col = PALETTE.amber
              px += (x === 0 ? -1 : 1) * anim * 2.1
              alpha = 0.72
            } else if (inT3) {
              col = PALETTE.pink
              py += (y === 0 ? -1 : 1) * anim * 2.1
              alpha = 0.72
            }
          } else if (hl === 'done' && (inT1 || inT2 || inT3)) {
            continue
          }

          eng.addBox(px, py, pz, 0.92, 0.92, 0.92, col, { alpha })
        }
      }
    }
  }
}

/* ============================================================================
 * 3. LOGIC STAGE 3D (ROW PEDESTALS & VERTICAL TOWERS)
 * ========================================================================== */
function drawLogic3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const n = Number(data.slots || 4)
  const isTower = data.layout === 'tower'
  const anim = Math.min(1, t)
  const items = (data.items as Array<Record<string, unknown>>) || []
  const links = (data.links as Array<Record<string, unknown>>) || []

  if (isTower) {
    eng.addStageFloor(7.5, 7.5, -3.1)
    for (let i = 0; i < n; i++) {
      const y = -2.35 + i * 1.55
      eng.addBox(0, y - 0.52, 0, 3.4, 0.28, 2.8, i % 2 === 0 ? PALETTE.stone : PALETTE.slate, { alpha: 0.88 })
      eng.addLabel3D(-2.55, y - 0.2, 0, `Floor ${i + 1}`, { size: 11 })
    }
    for (const it of items) {
      const y = -2.35 + Number(it.slot) * 1.55 + (1 - easeOutBack(anim)) * 0.7
      const col = String(it.color || PALETTE.blue)
      eng.addCylinder(0, y, 0, 0.52, 0.78, 12, col)
      eng.addSphere(0, y + 0.56, 0, 0.36, col)
      eng.addLabel3D(0, y + 1.15, 0, String(it.name), {
        bg: it.bad ? PALETTE.coral : it.winner ? PALETTE.emerald : col,
        fg: '#ffffff',
        size: 12,
      })
    }
    return
  }

  const spacing = n === 4 ? 2.5 : 2.15
  eng.addStageFloor(n * spacing + 2.2, 5.5, -2.0)
  const slotPos = (i: number): Vec3 => [(i - (n - 1) / 2) * spacing, -1.5, 0]

  for (let i = 0; i < n; i++) {
    const [x, y, z] = slotPos(i)
    eng.addBox(x, y, z, 1.45, 0.7, 1.45, PALETTE.slate, { alpha: 0.9 })
    eng.addLabel3D(x, y - 0.1, z + 1.05, `#${i + 1}`, { size: 12 })
  }

  for (const it of items) {
    const [x, y, z] = slotPos(Number(it.slot))
    const drop = (1 - easeOutBack(anim)) * 1.6
    const py = y + 0.88 + drop + (it.winner ? Math.sin(eng.time * 3) * 0.08 : 0)
    const col = String(it.color || PALETTE.blue)
    eng.addCylinder(x, py, z, 0.45, 0.9, 12, col)
    eng.addSphere(x, py + 0.68, z, 0.38, col)
    eng.addLabel3D(x, py + 1.38, z, String(it.name), {
      bg: it.bad ? PALETTE.coral : it.winner ? PALETTE.emerald : col,
      fg: '#ffffff',
      size: 12,
    })
  }

  for (const lk of links) {
    const a = slotPos(Number(lk.from))
    const b = slotPos(Number(lk.to))
    eng.addArc3D([a[0], a[1] + 2.1, a[2]], [b[0], b[1] + 2.1, b[2]], 1.15, String(lk.color || PALETTE.emerald), false)
  }
}

/* ============================================================================
 * 4. CRYPTARITHM & PLACE-VALUE TILES 3D
 * ========================================================================== */
function drawDigits3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const rows = (data.rows as string[][]) || []
  const sum = (data.sum as string[]) || []
  const carry = Number(data.carry || 0)
  const highlightCol = Number(data.highlightCol ?? -1)
  const cols = sum.length
  const anim = Math.min(1, t)
  eng.addStageFloor(cols * 2.5 + 3.5, 6.0, -2.9)

  const tileSpacingX = 1.85
  const tileSpacingY = 1.45
  const totalH = (rows.length + 1) * tileSpacingY
  const topY = totalH / 2 - 0.35

  const colNames = cols === 3 ? ['Hundreds', 'Tens', 'Ones'] : ['Tens', 'Ones']
  for (let c = 0; c < cols; c++) {
    const x = (c - (cols - 1) / 2) * tileSpacingX
    eng.addLabel3D(x, topY + 1.35, 0, colNames[c], {
      bg: highlightCol === c ? PALETTE.amber : null,
      fg: highlightCol === c ? '#0f172a' : null,
      size: 11,
    })
  }

  if (carry > 0) {
    const tensCol = cols - 2
    const x = (tensCol - (cols - 1) / 2) * tileSpacingX
    const bob = Math.sin(eng.time * 3) * 0.08
    eng.addSphere(x, topY + 0.7 + bob, 0.4, 0.36, PALETTE.amber)
    eng.addLabel3D(x, topY + 0.72 + bob, 0.8, `+${carry}`, { bg: PALETTE.amber, fg: '#0f172a', size: 12 })
  }

  rows.forEach((row, rIdx) => {
    const y = topY - rIdx * tileSpacingY
    if (rIdx === rows.length - 1) {
      eng.addLabel3D((-cols / 2 - 0.35) * tileSpacingX, y, 0, '+', { size: 15 })
    }
    row.forEach((ch, cIdx) => {
      if (ch === ' ') return
      const x = (cIdx - (cols - 1) / 2) * tileSpacingX
      const isNum = /\d/.test(ch)
      const isHl = highlightCol === cIdx
      const col = isNum ? PALETTE.teal : isHl ? PALETTE.amber : PALETTE.blue
      const pop = isHl ? 0.85 + 0.15 * easeOutBack(anim) : 1
      eng.addBox(x, y, 0, 1.22 * pop, 1.12 * pop, 0.55, col)
      eng.addLabel3D(x, y, 0.42, ch, { bg: col, fg: '#ffffff', size: 16 })
    })
  })

  const barY = topY - (rows.length - 0.5) * tileSpacingY
  eng.addBox(0, barY, 0, cols * tileSpacingX + 0.9, 0.16, 0.4, PALETTE.stone)

  const sumY = topY - rows.length * tileSpacingY - 0.15
  sum.forEach((ch, cIdx) => {
    const x = (cIdx - (cols - 1) / 2) * tileSpacingX
    const isNum = /\d/.test(ch)
    const col = isNum ? PALETTE.emerald : PALETTE.indigo
    eng.addBox(x, sumY, 0, 1.26, 1.16, 0.65, col)
    eng.addLabel3D(x, sumY, 0.48, ch, { bg: col, fg: '#ffffff', size: 16 })
  })
}

/* ============================================================================
 * 5. WORKING BACKWARDS FLOW TRACK 3D
 * ========================================================================== */
function drawFlow3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const nodes = (data.nodes as Array<Record<string, unknown>>) || []
  const gates = (data.gates as string[]) || []
  const dir = String(data.dir || 'forward')
  const activeEdge = Number(data.activeEdge ?? -1)
  const n = nodes.length
  const spacing = n === 3 ? 3.8 : 3.1
  const anim = Math.min(1, t)
  eng.addStageFloor(n * spacing + 2.2, 5.5, -2.1)

  const pos = (i: number): Vec3 => [(i - (n - 1) / 2) * spacing, -1.2, 0]

  nodes.forEach((nd, i) => {
    const [x, y, z] = pos(i)
    const active = Boolean(nd.active)
    const col = String(nd.color || PALETTE.slate)
    const h = active ? 1.35 : 0.9
    eng.addCylinder(x, y + h / 2 - 0.5, z, 0.72, h, 14, col)
    const bob = active ? Math.sin(eng.time * 3.2) * 0.1 : 0
    const orbY = y + h + 0.2 + bob
    eng.addSphere(x, orbY, z, active ? 0.52 : 0.38, col)
    eng.addLabel3D(x, orbY + 0.85, z, String(nd.val), {
      bg: active ? PALETTE.emerald : col,
      fg: '#ffffff',
      size: 13,
    })
    eng.addLabel3D(x, y - 0.65, z + 1.15, String(nd.label), { size: 11 })
  })

  gates.forEach((gLabel, i) => {
    const a = pos(i)
    const b = pos(i + 1)
    const midX = (a[0] + b[0]) / 2
    const isActive = activeEdge === i
    const isBack = dir === 'backward'
    const arcColor = isActive ? PALETTE.amber : isBack ? PALETTE.teal : PALETTE.slate

    eng.addBox(midX, -0.6, -0.75, 0.18, 1.9, 0.18, arcColor, { alpha: isActive ? 1 : 0.55 })
    eng.addBox(midX, -0.6, 0.75, 0.18, 1.9, 0.18, arcColor, { alpha: isActive ? 1 : 0.55 })
    eng.addBox(midX, 0.35, 0, 0.24, 0.24, 1.7, arcColor, { alpha: isActive ? 1 : 0.65 })
    eng.addArc3D([a[0], a[1] + 1.2, 0], [b[0], b[1] + 1.2, 0], 1.35, arcColor, !isActive)

    if (isActive) {
      const u = isBack ? 1 - anim : anim
      const px = a[0] + (b[0] - a[0]) * u
      const py = a[1] + 1.2 + Math.sin(u * Math.PI) * 1.35
      eng.addSphere(px, py, 0, 0.24, PALETTE.gold)
    }

    const txt = isBack ? `← ${gLabel}` : `${gLabel} →`
    eng.addLabel3D(midX, 1.55, 0, txt, {
      bg: isActive ? PALETTE.amber : null,
      fg: isActive ? '#0f172a' : null,
      size: 12,
    })
  })
}

/* ============================================================================
 * 6. GEOMETRY & FOLDING 3D (L-PERIMETER, ORIGAMI, CUBE NETS, BORDERS, TILING)
 * ========================================================================== */
function drawGeom3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const mode = String(data.mode || 'lperimeter')
  const anim = easeInOut(Math.min(1, t))

  if (mode === 'lperimeter') {
    const w = Number(data.w || 6)
    const h = Number(data.h || 5)
    const cutW = Number(data.cutW || 2)
    const cutH = Number(data.cutH || 2)
    const phase = Number(data.phase || 0)
    const cell = 0.95
    eng.addStageFloor(w * cell + 3, h * cell + 3, -1.2)

    const ox = -((w - 1) * cell) / 2
    const oz = -((h - 1) * cell) / 2
    for (let x = 0; x < w; x++) {
      for (let z = 0; z < h; z++) {
        const inCut = x >= w - cutW && z < cutH
        if (inCut) {
          if (phase >= 1) {
            eng.addBox(ox + x * cell, -0.92, oz + z * cell, cell * 0.92, 0.14, cell * 0.92, PALETTE.amber, {
              alpha: 0.2,
            })
          }
          continue
        }
        eng.addBox(ox + x * cell, -0.7, oz + z * cell, cell * 0.92, 0.42, cell * 0.92, PALETTE.teal)
      }
    }

    // Animated horizontal notch edge pushing UP (to z = -0.5)
    const pushH = phase === 1 ? anim * cutH * cell : phase >= 2 ? cutH * cell : 0
    const hEdgeZ = oz + (cutH - 0.5) * cell - pushH
    const hEdgeX = ox + (w - cutW / 2 - 0.5) * cell
    eng.addBox(hEdgeX, -0.35, hEdgeZ, cutW * cell, 0.28, 0.24, PALETTE.gold)

    // Animated vertical notch edge pushing RIGHT (to x = w - 0.5)
    const pushV = phase >= 2 ? anim * cutW * cell : 0
    const vEdgeX = ox + (w - cutW - 0.5) * cell + pushV
    const vEdgeZ = oz + (cutH / 2 - 0.5) * cell
    eng.addBox(vEdgeX, -0.35, vEdgeZ, 0.24, 0.28, cutH * cell, PALETTE.coral)

    eng.addLabel3D(0, -0.1, oz + h * cell + 0.5, `Width = ${w}m`, { size: 12 })
    eng.addLabel3D(ox - 1.4, -0.1, 0, `Height = ${h}m`, { size: 12 })
    if (phase >= 2) {
      eng.addLabel3D(0, 1.0, 0, `Full Rectangle = ${2 * (w + h)}m!`, { bg: PALETTE.emerald, fg: '#ffffff', size: 13 })
    }
    return
  }

  if (mode === 'origami') {
    const folds = Number(data.folds || 2)
    const holes = Number(data.holes || 2)
    const phase = Number(data.unfoldPhase || 0)
    eng.addStageFloor(10, 10, -1.6)

    const cols = phase === 0 ? 1 : phase === 1 ? 2 : folds === 3 ? 4 : 2
    const rows = phase === 0 ? 1 : phase === 1 ? 1 : 2
    const panelW = 2.0
    const panelD = 2.0
    const spread = phase === 0 ? 0 : anim

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = (c - (cols - 1) / 2) * (panelW + 0.08) * (phase === 0 ? 0 : 0.35 + 0.65 * spread)
        const pz = (r - (rows - 1) / 2) * (panelD + 0.08) * (phase < 2 ? 0 : 0.35 + 0.65 * spread)
        const y = -0.8 + (phase === 0 ? 0.15 : 0)
        eng.addBox(px, y, pz, panelW * 0.96, phase === 0 ? 0.42 : 0.14, panelD * 0.96, PALETTE.sky, { alpha: 0.92 })

        for (let h = 0; h < holes; h++) {
          const hx = px + (h - (holes - 1) / 2) * 0.58
          eng.addCylinder(hx, y + (phase === 0 ? 0.25 : 0.11), pz, 0.2, 0.08, 12, PALETTE.gold)
        }
      }
    }
    const visHoles = cols * rows * holes
    eng.addLabel3D(0, 1.0, 0, `${visHoles} visible ${visHoles === 1 ? 'hole' : 'holes'}`, {
      bg: phase === 2 ? PALETTE.emerald : PALETTE.blue,
      fg: '#ffffff',
      size: 13,
    })
    return
  }

  if (mode === 'cubenet') {
    const net = (data.netFaces as Record<string, string>) || {
      top: '1',
      left: '2',
      base: '3',
      right: '4',
      front: '5',
      lid: '6',
    }
    const highlightPair = (data.highlightPair as [string, string] | null) || null
    const baseFold = Number(data.foldProgress || 0)
    const fold = Math.max(eng.explode, baseFold * anim)
    const ang = fold * (Math.PI / 2)
    eng.addStageFloor(10.5, 10.5, -1.5)

    const s = 1.85
    const half = s / 2
    const floorY = -0.95
    const makeQuad = (x0: number, z0: number, x1: number, z1: number): Vec3[] => [
      [x0, floorY, z0],
      [x1, floorY, z0],
      [x1, floorY, z1],
      [x0, floorY, z1],
    ]

    const colorFor = (key: string) => {
      if (highlightPair) {
        return highlightPair.includes(key) ? PALETTE.gold : PALETTE.slate
      }
      const map: Record<string, string> = {
        base: PALETTE.blue,
        top: PALETTE.teal,
        front: PALETTE.emerald,
        left: PALETTE.amber,
        right: PALETTE.coral,
        lid: PALETTE.indigo,
      }
      return map[key] || PALETTE.blue
    }

    const alphaFor = (key: string) => (highlightPair && !highlightPair.includes(key) ? 0.24 : 0.94)

    const drawQuad = (key: string, verts: Vec3[]) => {
      const col = colorFor(key)
      eng.addPoly(verts, col, { alpha: alphaFor(key), lineWidth: 1.5 })
      const cx = (verts[0][0] + verts[1][0] + verts[2][0] + verts[3][0]) / 4
      const cy = (verts[0][1] + verts[1][1] + verts[2][1] + verts[3][1]) / 4
      const cz = (verts[0][2] + verts[1][2] + verts[2][2] + verts[3][2]) / 4
      eng.addLabel3D(cx, cy + 0.12, cz, net[key], {
        bg: highlightPair && highlightPair.includes(key) ? PALETTE.gold : col,
        fg: highlightPair && highlightPair.includes(key) ? '#0f172a' : '#ffffff',
        size: 14,
      })
    }

    // Base (flat center)
    drawQuad('base', makeQuad(-half, -half, half, half))

    // Back / Top flap (hinged at z = -half, folds UP)
    const topQ = makeQuad(-half, -half - s, half, -half).map((v) => rotX(v, [0, floorY, -half], ang))
    drawQuad('top', topQ)

    // Left flap (hinged at x = -half, folds UP)
    const leftQ = makeQuad(-half - s, -half, -half, half).map((v) => rotZ(v, [-half, floorY, 0], -ang))
    drawQuad('left', leftQ)

    // Right flap (hinged at x = +half, folds UP)
    const rightQ = makeQuad(half, -half, half + s, half).map((v) => rotZ(v, [half, floorY, 0], ang))
    drawQuad('right', rightQ)

    // Front flap (hinged at z = +half, folds UP)
    const frontQ = makeQuad(-half, half, half, half + s).map((v) => rotX(v, [0, floorY, half], -ang))
    drawQuad('front', frontQ)

    // Lid flap (attached to far edge of front flap! Double hinge!)
    const lidQ = makeQuad(-half, half + s, half, half + 2 * s)
      .map((v) => rotX(v, [0, floorY, half + s], -ang))
      .map((v) => rotX(v, [0, floorY, half], -ang))
    drawQuad('lid', lidQ)
    return
  }

  if (mode === 'border') {
    const s = Number(data.side || 5)
    const phase = Number(data.phase || 0)
    const outer = s + 2
    const cell = 0.85
    eng.addStageFloor(outer * cell + 2.2, outer * cell + 2.2, -1.2)
    const off = -((outer - 1) * cell) / 2

    for (let x = 0; x < outer; x++) {
      for (let z = 0; z < outer; z++) {
        const isBorder = x === 0 || x === outer - 1 || z === 0 || z === outer - 1
        const isCorner = (x === 0 || x === outer - 1) && (z === 0 || z === outer - 1)
        const px = off + x * cell
        const pz = off + z * cell
        if (!isBorder) {
          eng.addBox(px, -0.82, pz, cell * 0.92, 0.28, cell * 0.92, PALETTE.emerald)
        } else if (isCorner) {
          const lift = phase >= 2 ? 0.25 * anim : 0
          eng.addBox(px, -0.68 + lift, pz, cell * 0.9, 0.45, cell * 0.9, phase >= 2 ? PALETTE.gold : PALETTE.stone)
        } else {
          const lift = phase === 1 ? 0.18 * anim : 0
          eng.addBox(px, -0.74 + lift, pz, cell * 0.9, 0.36, cell * 0.9, phase >= 1 ? PALETTE.sky : PALETTE.slate)
        }
      }
    }
    eng.addLabel3D(0, 0.35, 0, `${s} × ${s} Garden`, { bg: PALETTE.emerald, fg: '#ffffff', size: 12 })
    if (phase >= 2) {
      eng.addLabel3D(0, 1.25, 0, `4×${s} sides + 4 corners = ${4 * s + 4} tiles!`, {
        bg: PALETTE.gold,
        fg: '#0f172a',
        size: 12,
      })
    }
    return
  }

  if (mode === 'tiling') {
    const w = Number(data.w || 6)
    const h = Number(data.h || 4)
    const pw = Number(data.pw || 2)
    const ph = Number(data.ph || 2)
    const phase = Number(data.phase || 0)
    const cell = 0.88
    eng.addStageFloor(w * cell + 2.4, h * cell + 2.4, -1.2)

    const ox = -((w - 1) * cell) / 2
    const oz = -((h - 1) * cell) / 2
    const px0 = Math.floor((w - pw) / 2)
    const pz0 = Math.floor((h - ph) / 2)
    const inPond = (x: number, z: number) => x >= px0 && x < px0 + pw && z >= pz0 && z < pz0 + ph

    for (let z = 0; z < h; z++) {
      for (let x = 0; x < w; x++) {
        if (inPond(x, z)) {
          eng.addBox(ox + x * cell, -0.88, oz + z * cell, cell * 0.95, 0.2, cell * 0.95, PALETTE.sky)
        } else if (phase < 2) {
          eng.addBox(
            ox + x * cell,
            -0.76,
            oz + z * cell,
            cell * 0.9,
            0.32,
            cell * 0.9,
            phase === 1 ? PALETTE.amber : PALETTE.stone,
          )
        }
      }
    }

    if (phase >= 2) {
      // Draw horizontal 2x1 domino bricks covering every non-pond pair
      for (let z = 0; z < h; z++) {
        for (let x = 0; x < w; x += 2) {
          if (inPond(x, z)) continue
          const col = (x / 2 + z) % 2 === 0 ? PALETTE.coral : PALETTE.amber
          const drop = (1 - anim) * 1.2
          eng.addBox(ox + (x + 0.5) * cell, -0.68 + drop, oz + z * cell, cell * 1.88, 0.42, cell * 0.88, col)
        }
      }
      const bricks = (w * h - pw * ph) / 2
      eng.addLabel3D(0, 1.0, 0, `${bricks} domino bricks (2×1 each)`, {
        bg: PALETTE.emerald,
        fg: '#ffffff',
        size: 13,
      })
    } else {
      eng.addLabel3D(0, 0.25, 0, `Pond: ${pw}×${ph}`, { bg: PALETTE.sky, fg: '#ffffff', size: 12 })
    }
  }
}

/* ============================================================================
 * 7. COMBINATORICS & PATHS 3D
 * ========================================================================== */
function drawCombo3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const mode = String(data.mode || 'gridCombo')
  const anim = Math.min(1, t)

  if (mode === 'gridCombo') {
    const rows = Number(data.rows || 3)
    const cols = Number(data.cols || 4)
    const revealRows = Number(data.revealRows || rows)
    const baseCols = [PALETTE.blue, PALETTE.emerald, PALETTE.coral, PALETTE.indigo]
    const headCols = [PALETTE.gold, PALETTE.pink, PALETTE.teal, PALETTE.amber, PALETTE.sky]
    const sp = 1.65
    eng.addStageFloor(cols * sp + 2.2, rows * sp + 2.2, -1.6)

    for (let r = 0; r < revealRows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * sp
        const z = (r - (rows - 1) / 2) * sp
        const pop = r === revealRows - 1 ? 0.5 + 0.5 * easeOutBack(anim) : 1
        eng.addCylinder(x, -1.0, z, 0.36 * pop, 0.72 * pop, 10, baseCols[r % baseCols.length])
        eng.addBox(x, -0.35, z, 0.52 * pop, 0.48 * pop, 0.52 * pop, headCols[c % headCols.length])
      }
    }
    eng.addLabel3D(0, 1.35, 0, `${revealRows} × ${cols} = ${revealRows * cols} robots shown`, {
      bg: PALETTE.emerald,
      fg: '#ffffff',
      size: 13,
    })
    return
  }

  if (mode === 'gridPaths') {
    const w = Number(data.w || 3)
    const h = Number(data.h || 2)
    const dp = (data.dp as number[][]) || []
    const block = (data.block as [number, number] | undefined) || undefined
    const stage = Number(data.stage || 0)
    const sp = 1.9
    eng.addStageFloor(w * sp + 3.2, h * sp + 3.2, -1.9)

    const nodePos = (x: number, y: number): Vec3 => [(x - w / 2) * sp, -1.5, (h / 2 - y) * sp]

    // Grid road lines
    for (let x = 0; x <= w; x++) {
      for (let y = 0; y <= h; y++) {
        if (x < w) eng.addLine3D(nodePos(x, y), nodePos(x + 1, y), PALETTE.stone, 2)
        if (y < h) eng.addLine3D(nodePos(x, y), nodePos(x, y + 1), PALETTE.stone, 2)
      }
    }

    const maxVal = Math.max(1, dp[w]?.[h] || 1)
    for (let x = 0; x <= w; x++) {
      for (let y = 0; y <= h; y++) {
        const [px, py, pz] = nodePos(x, y)
        const isStart = x === 0 && y === 0
        const isEnd = x === w && y === h
        const isBlocked = block && block[0] === x && block[1] === y
        const val = dp[x]?.[y] ?? 0

        if (isBlocked) {
          eng.addPyramid(px, py + 0.55, pz, 0.45, 1.1, PALETTE.coral)
          eng.addLabel3D(px, py + 1.35, pz, '0 (Puddle)', { bg: PALETTE.coral, fg: '#ffffff', size: 11 })
          continue
        }

        const showVal =
          stage >= 3 ||
          (stage === 2 && !isEnd) ||
          (stage === 1 && (x === 0 || y === 0))

        const barH = showVal ? 0.35 + (val / maxVal) * 2.1 * Math.min(1, t + 0.2) : 0.25
        const col = isEnd
          ? PALETTE.emerald
          : isStart
            ? PALETTE.blue
            : showVal
              ? PALETTE.amber
              : PALETTE.slate
        eng.addCylinder(px, py + barH / 2, pz, 0.42, barH, 12, col)

        if (showVal) {
          eng.addLabel3D(px, py + barH + 0.55, pz, isEnd ? `★ ${val}` : String(val), {
            bg: isEnd ? PALETTE.emerald : col,
            fg: '#ffffff',
            size: isEnd ? 14 : 12,
          })
        } else if (isStart) {
          eng.addLabel3D(px, py + 0.85, pz, 'Start', { bg: PALETTE.blue, fg: '#ffffff', size: 11 })
        } else if (isEnd) {
          eng.addLabel3D(px, py + 0.85, pz, 'Flag', { bg: PALETTE.emerald, fg: '#ffffff', size: 11 })
        }
      }
    }
    return
  }

  if (mode === 'handshakes') {
    const n = Number(data.n || 5)
    const upto = Number(data.uptoPerson || 0)
    const rad = 3.2
    eng.addStageFloor(10.5, 10.5, -1.9)
    eng.addCylinder(0, -1.45, 0, rad - 0.65, 0.5, 20, PALETTE.wood)

    const pCols = [PALETTE.blue, PALETTE.coral, PALETTE.emerald, PALETTE.amber, PALETTE.indigo, PALETTE.pink, PALETTE.teal]
    const pts: Vec3[] = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2
      const x = Math.cos(a) * rad
      const z = Math.sin(a) * rad
      pts.push([x, -0.7, z])
      const col = pCols[i % pCols.length]
      eng.addCylinder(x, -1.1, z, 0.36, 0.9, 10, col)
      eng.addSphere(x, -0.45, z, 0.3, col)
      eng.addLabel3D(x * 1.24, -0.1, z * 1.24, `F${i + 1}`, { bg: col, fg: '#ffffff', size: 11 })
    }

    let count = 0
    for (let i = 0; i < Math.min(upto, n); i++) {
      for (let j = i + 1; j < n; j++) {
        count++
        const isLatest = i === upto - 1
        eng.addArc3D(
          [pts[i][0], pts[i][1] + 0.4, pts[i][2]],
          [pts[j][0], pts[j][1] + 0.4, pts[j][2]],
          0.9 + (isLatest ? 0.35 * anim : 0),
          isLatest ? PALETTE.gold : PALETTE.teal,
          false,
        )
      }
    }
    if (count > 0) {
      eng.addLabel3D(0, 1.5, 0, `${count} handshakes connected`, { bg: PALETTE.emerald, fg: '#ffffff', size: 13 })
    }
    return
  }

  if (mode === 'towers') {
    const rule = String(data.rule || 'adjacent')
    const numColors = Number(data.colors || 3)
    const revealLevel = Number(data.revealLevel || 3)
    const palette = [PALETTE.coral, PALETTE.blue, PALETTE.gold, PALETTE.emerald].slice(0, numColors)

    // Generate all valid 3-block towers (cap display cleanly at 12 or grouped)
    const towers: string[][] = []
    for (let a = 0; a < numColors; a++) {
      for (let b = 0; b < numColors; b++) {
        if (b === a) continue
        for (let c = 0; c < numColors; c++) {
          if (rule === 'distinct' && (c === a || c === b)) continue
          if (rule === 'adjacent' && c === b) continue
          towers.push([palette[a], palette[b], palette[c]])
        }
      }
    }

    const display = towers.slice(0, 12)
    const cols = 6
    const rows = Math.ceil(display.length / cols)
    eng.addStageFloor(12, 6.5, -1.9)

    display.forEach((tw, idx) => {
      const r = Math.floor(idx / cols)
      const c = idx % cols
      const x = (c - (cols - 1) / 2) * 1.65
      const z = (r - (rows - 1) / 2) * 2.0
      for (let lv = 0; lv < revealLevel; lv++) {
        const pop = lv === revealLevel - 1 ? easeOutBack(anim) : 1
        eng.addBox(x, -1.35 + lv * 0.85, z, 0.72 * pop, 0.72 * pop, 0.72 * pop, tw[lv])
      }
    })
    const labelTxt =
      towers.length > 12
        ? `Showing 12 of ${towers.length} valid towers (${numColors} × ${numColors - 1} × ${numColors - 2})`
        : `All ${towers.length} valid towers`
    eng.addLabel3D(0, 1.8, 0, labelTxt, { bg: PALETTE.emerald, fg: '#ffffff', size: 12 })
  }
}

/* ============================================================================
 * 8. PATTERNS & SEQUENCES 3D
 * ========================================================================== */
function drawPattern3D(eng: Engine3D, data: Record<string, unknown>, t: number) {
  const mode = String(data.mode || 'towers')
  const anim = Math.min(1, t)

  if (mode === 'towers') {
    const a = Number(data.a || 2)
    const d = Number(data.d || 3)
    const showCount = Number(data.showCount || 4)
    const hlStep = Boolean(data.highlightStep)
    const sp = 1.65
    eng.addStageFloor(showCount * sp + 2.4, 5.0, -2.6)

    for (let i = 0; i < showCount; i++) {
      const total = a + i * d
      const x = (i - (showCount - 1) / 2) * sp
      const blockH = Math.min(0.42, 4.2 / Math.max(10, a + (showCount - 1) * d))
      for (let k = 0; k < total; k++) {
        const isCap = hlStep && i > 0 && k >= total - d
        const col = isCap ? PALETTE.gold : i === showCount - 1 && showCount > 4 ? PALETTE.emerald : PALETTE.blue
        eng.addBox(x, -2.3 + k * (blockH + 0.04), 0, 0.85, blockH, 0.85, col)
      }
      eng.addLabel3D(x, -2.2 + total * (blockH + 0.04) + 0.45, 0, String(total), {
        bg: i === showCount - 1 && showCount > 4 ? PALETTE.emerald : PALETTE.blue,
        fg: '#ffffff',
        size: 11,
      })
      eng.addLabel3D(x, -2.6, 1.1, `T${i + 1}`, { size: 11 })
    }
    return
  }

  if (mode === 'cycle') {
    const cycle = (data.cycle as Array<{ name: string; color: string }>) || []
    const fullGroups = Number(data.fullGroups || 4)
    const remIdx = Number(data.remIdx || 0)
    const beadPos = Number(data.beadPos || 20)
    const phase = Number(data.phase || 0)
    const L = cycle.length
    const traysToShow = phase === 0 ? 1 : Math.min(fullGroups, 4) + (phase >= 2 ? 1 : 0)
    eng.addStageFloor(L * 1.4 + 3.2, traysToShow * 1.5 + 2.4, -1.9)

    for (let r = 0; r < traysToShow; r++) {
      const isRemTray = phase >= 2 && r === traysToShow - 1
      const z = (r - (traysToShow - 1) / 2) * 1.55
      eng.addBox(0, -1.55, z, L * 1.32, 0.2, 1.05, isRemTray ? PALETTE.amber : PALETTE.slate, { alpha: 0.75 })
      const countInRow = isRemTray ? remIdx + 1 : L
      for (let c = 0; c < countInRow; c++) {
        const x = (c - (L - 1) / 2) * 1.25
        const isTarget = isRemTray && c === remIdx
        const bob = isTarget ? Math.sin(eng.time * 3.5) * 0.14 : 0
        eng.addSphere(x, -1.0 + bob, z, isTarget ? 0.45 : 0.36, cycle[c].color)
        if (isTarget) {
          eng.addLabel3D(x, -0.15 + bob, z, `#${beadPos} ${cycle[c].name} ★`, {
            bg: cycle[c].color,
            fg: '#ffffff',
            size: 12,
          })
        }
      }
    }
    if (phase === 1) {
      eng.addLabel3D(0, 1.1, 0, `${fullGroups} full trays × ${L} = ${fullGroups * L} beads`, {
        bg: PALETTE.blue,
        fg: '#ffffff',
        size: 12,
      })
    }
    return
  }

  if (mode === 'staircase') {
    const n = Number(data.n || 6)
    const phase = Number(data.phase || 0)
    const cell = Math.min(0.88, 6.2 / n)
    eng.addStageFloor(n * cell + 3.2, 4.5, -2.5)
    const ox = -((n - 1) * cell) / 2
    const baseY = -2.1

    // Original Blue Staircase (columns 1..n)
    for (let c = 0; c < n; c++) {
      const h = c + 1
      for (let y = 0; y < h; y++) {
        eng.addBox(ox + c * cell, baseY + y * cell, 0, cell * 0.92, cell * 0.92, cell * 0.92, PALETTE.blue)
      }
    }

    // Twin Gold Staircase snapping upside-down on top to make n x (n+1)
    if (phase >= 1) {
      const drop = phase === 1 ? (1 - easeInOut(anim)) * 2.5 : 0
      const alpha = phase === 2 ? 0.25 : 0.92
      for (let c = 0; c < n; c++) {
        const startY = c + 1
        for (let y = startY; y < n + 1; y++) {
          eng.addBox(
            ox + c * cell,
            baseY + y * cell + drop,
            0,
            cell * 0.9,
            cell * 0.9,
            cell * 0.9,
            PALETTE.gold,
            { alpha },
          )
        }
      }
      const txt =
        phase === 1
          ? `Rectangle: ${n} × ${n + 1} = ${n * (n + 1)} cubes`
          : `Half of ${n * (n + 1)} = ${(n * (n + 1)) / 2} blue cubes!`
      eng.addLabel3D(0, baseY + (n + 1) * cell + 0.7, 0, txt, {
        bg: phase === 2 ? PALETTE.emerald : PALETTE.amber,
        fg: phase === 2 ? '#ffffff' : '#0f172a',
        size: 13,
      })
    }
    return
  }

  if (mode === 'oddSquares') {
    const n = Number(data.n || 6)
    const showShells = Number(data.showShells || n)
    const cell = Math.min(0.88, 6.2 / n)
    eng.addStageFloor(n * cell + 2.5, n * cell + 2.5, -1.2)
    const off = -((n - 1) * cell) / 2
    const shellColors = [PALETTE.blue, PALETTE.amber, PALETTE.teal, PALETTE.coral, PALETTE.indigo, PALETTE.emerald, PALETTE.pink, PALETTE.gold]

    for (let x = 0; x < showShells; x++) {
      for (let z = 0; z < showShells; z++) {
        const shell = Math.max(x, z)
        const isLatest = shell === showShells - 1
        const lift = isLatest ? (1 - anim) * 1.1 : 0
        eng.addBox(
          off + x * cell,
          -0.75 + lift,
          off + z * cell,
          cell * 0.92,
          0.38,
          cell * 0.92,
          shellColors[shell % shellColors.length],
        )
      }
    }
    eng.addLabel3D(0, 0.95, 0, `${showShells} × ${showShells} Square = ${showShells * showShells} tiles`, {
      bg: PALETTE.emerald,
      fg: '#ffffff',
      size: 13,
    })
    return
  }

  if (mode === 'plusCross') {
    const stage = Number(data.stage || 3)
    const targetStage = Number(data.targetStage || stage)
    const armLen = stage - 1
    const cell = Math.min(0.86, 5.6 / Math.max(4, armLen * 2 + 1))
    eng.addStageFloor((armLen * 2 + 1) * cell + 2.6, (armLen * 2 + 1) * cell + 2.6, -1.2)

    // Gold Center
    eng.addBox(0, -0.58, 0, cell * 0.95, 0.65, cell * 0.95, PALETTE.gold)
    eng.addLabel3D(0, 0.45, 0, 'Center (1)', { bg: PALETTE.gold, fg: '#0f172a', size: 11 })

    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]
    for (const [dx, dz] of dirs) {
      for (let k = 1; k <= armLen; k++) {
        const pop = k === armLen ? 0.5 + 0.5 * easeOutBack(anim) : 1
        eng.addBox(dx * k * cell, -0.68, dz * k * cell, cell * 0.9 * pop, 0.48 * pop, cell * 0.9 * pop, PALETTE.blue)
      }
    }
    if (data.showFormula) {
      eng.addLabel3D(0, 1.45, 0, `Stage ${targetStage}: 1 + 4 × ${targetStage - 1} = ${1 + 4 * (targetStage - 1)}`, {
        bg: PALETTE.emerald,
        fg: '#ffffff',
        size: 13,
      })
    }
  }
}

export function renderSceneByEngine(
  eng: Engine3D,
  engineKind: EngineKind,
  data: Record<string, unknown>,
  t: number,
) {
  switch (engineKind) {
    case 'scale3d':
      drawScale3D(eng, data, t)
      break
    case 'cubes3d':
      drawCubes3D(eng, data, t)
      break
    case 'logic3d':
      drawLogic3D(eng, data, t)
      break
    case 'digits3d':
      drawDigits3D(eng, data, t)
      break
    case 'flow3d':
      drawFlow3D(eng, data, t)
      break
    case 'geom3d':
      drawGeom3D(eng, data, t)
      break
    case 'combo3d':
      drawCombo3D(eng, data, t)
      break
    case 'pattern3d':
      drawPattern3D(eng, data, t)
      break
  }
}
