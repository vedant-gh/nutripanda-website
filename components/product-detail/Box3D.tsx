'use client'

import { useEffect, useRef, useState } from 'react'

export type Box3DArt = {
  /** Six side panels in the order they sit around the box (flat print file, left to right). */
  panels: string[]
  /** Which of the six panels is the front (0-based). */
  front: number
  /** Square art for the top of the lid. */
  lid: string
  /** Quick-view buttons: label and panel index. */
  views: { label: string; panel: number }[]
  /** Background of the full-screen viewer. */
  bg: string
}

export const BOX_3D: Record<string, Box3DArt> = {
  skin: {
    panels: [1, 2, 3, 4, 5, 6].map((n) => `/assets/3d/skin/p${n}.jpg`),
    front: 2,
    lid: '/assets/3d/skin/lid.jpg',
    views: [
      { label: 'Front', panel: 2 },
      { label: 'Label & MRP', panel: 0 },
      { label: 'Pack of 30', panel: 4 },
      { label: 'Back', panel: 5 },
    ],
    bg: 'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #f4f8e6 45%, #e6f1cf 100%)',
  },
  immunity: {
    panels: [1, 2, 3, 4, 5, 6].map((n) => `/assets/3d/immunity/p${n}.jpg`),
    front: 2,
    lid: '/assets/3d/immunity/lid.jpg',
    views: [
      { label: 'Front', panel: 2 },
      { label: 'Label & MRP', panel: 0 },
      { label: 'Pack of 30', panel: 4 },
      { label: 'Back', panel: 5 },
    ],
    bg: 'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #fdf1e6 45%, #fbdcc4 100%)',
  },
}

type Api = {
  view: (panel: number | 'top') => void
  turn: (deg: number) => void
  zoom: (factor: number) => void
  setSpin: (on: boolean) => void
}

/**
 * A 3D model of the hexagonal box, built from its flat print file.
 * Drag to turn, pinch or scroll to zoom, or use the buttons.
 */
export default function Box3D({
  art,
  className = '',
  compact = false,
  onExpand,
}: {
  art: Box3DArt
  className?: string
  /** Inline in the photo gallery: no zoom (keeps page scrolling normal), small controls. */
  compact?: boolean
  onExpand?: () => void
}) {
  const [touched, setTouched] = useState(false)
  const mount = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [spin, setSpin] = useState(true)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    ;(async () => {
      const THREE = await import('three')
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      const el = mount.current
      if (!el || disposed) return

      let renderer: import('three').WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      } catch {
        setFailed(true)
        return
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.NeutralToneMapping
      renderer.toneMappingExposure = 0.95
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.domElement.style.touchAction = 'none'
      Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', display: 'block' })
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)

      scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e2cf, 0.45))
      const key = new THREE.DirectionalLight(0xffffff, 1.6)
      key.position.set(-1.6, 6.5, 2.6)
      key.castShadow = true
      key.shadow.mapSize.set(2048, 2048)
      key.shadow.radius = 6
      key.shadow.bias = -0.0004
      const sc = key.shadow.camera as import('three').OrthographicCamera
      sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 15
      scene.add(key)
      const rim = new THREE.DirectionalLight(0xfff4e0, 0.6)
      rim.position.set(3, 2, -3)
      scene.add(rim)

      const loader = new THREE.TextureLoader()
      const load = (src: string) =>
        new Promise<import('three').Texture>((res, rej) =>
          loader.load(src, (t) => {
            t.colorSpace = THREE.SRGBColorSpace
            t.anisotropy = renderer.capabilities.getMaxAnisotropy()
            res(t)
          }, undefined, rej),
        )

      let textures: import('three').Texture[]
      try {
        textures = await Promise.all([...art.panels.map(load), load(art.lid)])
      } catch {
        setFailed(true)
        return
      }
      if (disposed) return

      const img = textures[0].image as HTMLImageElement
      const side = 1
      const height = (img.height / img.width) * side
      const apothem = (side * Math.sqrt(3)) / 2
      const R = side
      const box = new THREE.Group()

      const carton = (map: import('three').Texture) =>
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.42,
          metalness: 0,
          clearcoat: 0.2,
          clearcoatRoughness: 0.45,
          envMapIntensity: 0.32,
        })

      art.panels.forEach((_, i) => {
        const theta = ((i - art.front) * Math.PI) / 3
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(side, height), carton(textures[i]))
        plane.position.set(apothem * Math.sin(theta), 0, apothem * Math.cos(theta))
        plane.rotation.y = theta
        plane.castShadow = true
        box.add(plane)
      })

      function hexShape(r: number) {
        const s = new THREE.Shape()
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3
          const x = r * Math.sin(a)
          const y = r * Math.cos(a)
          if (k === 0) s.moveTo(x, y)
          else s.lineTo(x, y)
        }
        s.closePath()
        return s
      }

      // Lid: the flat hexagonal top of the box, flush with the panels (no cap).
      const topR = R
      const topGeo = new THREE.ShapeGeometry(hexShape(topR))
      const pos = topGeo.attributes.position
      const uv = new Float32Array(pos.count * 2)
      // Fit the square artwork across the hexagon, centred.
      for (let k = 0; k < pos.count; k++) {
        uv[k * 2] = pos.getX(k) / (2 * topR) + 0.5
        uv[k * 2 + 1] = pos.getY(k) / (2 * topR) + 0.5
      }
      topGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
      topGeo.rotateX(-Math.PI / 2)
      const top = new THREE.Mesh(topGeo, carton(textures[6]))
      top.position.y = height / 2
      top.castShadow = true
      box.add(top)

      const bottomGeo = new THREE.ShapeGeometry(hexShape(R))
      bottomGeo.rotateX(Math.PI / 2)
      const bottom = new THREE.Mesh(bottomGeo, new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: 0.8 }))
      bottom.position.y = -height / 2
      box.add(bottom)
      scene.add(box)

      // Floor: real cast shadow plus a soft contact shadow right under the box.
      const floorY = -height / 2 - 0.001
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.12 }))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = floorY
      floor.receiveShadow = true
      scene.add(floor)
      const cv = document.createElement('canvas')
      cv.width = cv.height = 256
      const g = cv.getContext('2d')!
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
      grad.addColorStop(0, 'rgba(50,38,20,0.45)')
      grad.addColorStop(0.45, 'rgba(50,38,20,0.18)')
      grad.addColorStop(1, 'rgba(50,38,20,0)')
      g.fillStyle = grad
      g.fillRect(0, 0, 256, 256)
      const contact = new THREE.Mesh(
        new THREE.PlaneGeometry(R * 2.8, R * 2.8),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }),
      )
      contact.rotation.x = -Math.PI / 2
      contact.position.y = floorY + 0.0005
      scene.add(contact)

      const target = new THREE.Vector3(0, compact ? -height * 0.04 : height * 0.02, 0)
      const baseDist = height * (compact ? 3.2 : 3.0)
      const controls = new OrbitControls(camera, renderer.domElement)
      controls.target.copy(target)
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.enablePan = false
      controls.rotateSpeed = 0.9
      controls.minDistance = baseDist * 0.55
      controls.maxDistance = baseDist * 1.5
      controls.minPolarAngle = 0.05
      controls.maxPolarAngle = Math.PI * 0.58
      controls.autoRotate = true
      controls.autoRotateSpeed = 1.2
      controls.enableZoom = !compact
      const stopSpin = () => {
        controls.autoRotate = false
        setSpin(false)
        setTouched(true)
      }
      controls.addEventListener('start', stopSpin)

      const sph = new THREE.Spherical(baseDist, Math.PI * 0.42, 0)
      camera.position.setFromSpherical(sph).add(target)
      camera.lookAt(target)

      // Smooth camera moves for the buttons.
      let anim: { from: import('three').Spherical; to: import('three').Spherical; t: number } | null = null
      function animateTo(to: import('three').Spherical) {
        const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
        // shortest way round
        let d = to.theta - from.theta
        d = Math.atan2(Math.sin(d), Math.cos(d))
        to.theta = from.theta + d
        anim = { from, to, t: 0 }
      }
      api.current = {
        view(panel) {
          stopSpin()
          const cur = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
          if (panel === 'top') animateTo(new THREE.Spherical(cur.radius, 0.12, cur.theta))
          else animateTo(new THREE.Spherical(cur.radius, Math.PI * 0.44, ((panel - art.front) * Math.PI) / 3))
        },
        turn(deg) {
          stopSpin()
          const cur = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
          animateTo(new THREE.Spherical(cur.radius, cur.phi, cur.theta + (deg * Math.PI) / 180))
        },
        zoom(f) {
          const cur = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
          const r = Math.min(controls.maxDistance, Math.max(controls.minDistance, cur.radius * f))
          animateTo(new THREE.Spherical(r, cur.phi, cur.theta))
        },
        setSpin(on) {
          controls.autoRotate = on
          setSpin(on)
        },
      }

      function resize() {
        const w = el!.clientWidth
        const h = el!.clientHeight
        renderer.setSize(w, h, false)
        renderer.domElement.style.width = '100%'
        renderer.domElement.style.height = '100%'
        camera.aspect = w / Math.max(h, 1)
        camera.updateProjectionMatrix()
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(el)

      let raf = 0
      const tick = () => {
        if (anim) {
          anim.t = Math.min(1, anim.t + 1 / 36)
          const e = 1 - Math.pow(1 - anim.t, 3)
          const s = new THREE.Spherical(
            anim.from.radius + (anim.to.radius - anim.from.radius) * e,
            anim.from.phi + (anim.to.phi - anim.from.phi) * e,
            anim.from.theta + (anim.to.theta - anim.from.theta) * e,
          )
          camera.position.setFromSpherical(s).add(target)
          camera.lookAt(target)
          if (anim.t >= 1) anim = null
        } else {
          controls.update()
        }
        renderer.render(scene, camera)
        raf = requestAnimationFrame(tick)
      }
      tick()
      setReady(true)

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        controls.dispose()
        scene.traverse((o) => {
          const m = o as import('three').Mesh
          m.geometry?.dispose?.()
          const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
          mats.forEach((mm) => mm.dispose())
        })
        textures.forEach((t) => t.dispose())
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
        renderer.domElement.remove()
        api.current = null
      }
    })()
    return () => {
      disposed = true
      cleanup()
    }
  }, [art, compact])

  const btn =
    'flex min-h-[44px] items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-white px-4 text-[13px] font-bold hover:bg-[#c8f25a] disabled:opacity-40'
  const icon = 'flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-white hover:bg-[#c8f25a]'

  return (
    <div className={`relative flex flex-col ${className}`}>
      <div ref={mount} className="relative min-h-0 flex-1 cursor-grab active:cursor-grabbing">
        {!ready && !failed && (
          <div className="absolute inset-0 flex items-center justify-center text-[14px] text-[#555]">Loading 3D box…</div>
        )}
        {failed && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[14px] text-[#555]">
            3D view isn&apos;t supported on this device. The photos show every side of the box.
          </div>
        )}
      </div>

      {ready && compact && (
        <>
          {!touched && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
              <span className="flex items-center gap-2 rounded-full bg-[#121212]/80 px-4 py-2 text-[13px] font-bold text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12" /><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0V12" /><path d="M14 10.5a1.5 1.5 0 0 1 3 0V12" /><path d="M17 11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7L4.3 15a1.5 1.5 0 0 1 2.4-1.8L8 15" /></svg>
                Drag to turn the box
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 top-3 flex justify-center gap-2">
            <button type="button" className={icon} aria-label="Turn left" onClick={() => api.current?.turn(-60)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
            </button>
            <button type="button" className={icon} aria-label="Look at the top" onClick={() => api.current?.view('top')}>
              <span className="text-[11px] font-extrabold">TOP</span>
            </button>
            {onExpand && (
              <button type="button" className={`${icon} w-auto px-4 text-[12px] font-extrabold uppercase`} onClick={onExpand}>
                Full screen
              </button>
            )}
            <button type="button" className={icon} aria-label="Turn right" onClick={() => api.current?.turn(60)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
            </button>
          </div>
        </>
      )}

      {ready && !compact && (
        <div className="flex flex-col items-center gap-3 px-4 pb-4 pt-2">
          <div className="flex flex-wrap justify-center gap-2">
            {art.views.map((v) => (
              <button key={v.label} type="button" className={btn} onClick={() => api.current?.view(v.panel)}>
                {v.label}
              </button>
            ))}
            <button type="button" className={btn} onClick={() => api.current?.view('top')}>Top</button>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className={icon} aria-label="Turn left" onClick={() => api.current?.turn(-60)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
            </button>
            <button type="button" className={icon} aria-label="Zoom out" onClick={() => api.current?.zoom(1.2)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden><path d="M5 12h14" /></svg>
            </button>
            <button
              type="button"
              className={`${icon} w-auto px-4 text-[13px] font-bold`}
              aria-pressed={spin}
              onClick={() => api.current?.setSpin(!spin)}
            >
              {spin ? 'Pause spin' : 'Auto spin'}
            </button>
            <button type="button" className={icon} aria-label="Zoom in" onClick={() => api.current?.zoom(1 / 1.2)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden><path d="M5 12h14M12 5v14" /></svg>
            </button>
            <button type="button" className={icon} aria-label="Turn right" onClick={() => api.current?.turn(60)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
