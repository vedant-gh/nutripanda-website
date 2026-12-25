'use client'

import { useEffect, useRef, useState } from 'react'

export type Box3DArt = {
  /** Six side panels in the order they sit around the box (flat print file, left to right). */
  panels: string[]
  /** Which of the six panels is the front (0-based). */
  front: number
  /** Square art for the top of the lid. */
  lid: string
  /** Lid and bottom colour. */
  lidColor: string
}

export const BOX_3D: Record<string, Box3DArt> = {
  skin: {
    panels: [1, 2, 3, 4, 5, 6].map((n) => `/assets/3d/skin/p${n}.jpg`),
    front: 2,
    lid: '/assets/3d/skin/lid.jpg',
    lidColor: '#5bd888',
  },
}

/**
 * A real 3D model of the hexagonal box, built from the box's flat print file.
 * Drag to turn it, it spins slowly on its own until touched.
 */
export default function Box3D({ art, className = '' }: { art: Box3DArt; className?: string }) {
  const mount = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    ;(async () => {
      const THREE = await import('three')
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
      const el = mount.current
      if (!el || disposed) return

      let renderer: import('three').WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      } catch {
        setFailed(true)
        return
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.NoToneMapping
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)

      // Lighting: soft fill plus a key light from the front-left, like the photos.
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c0, 2.1))
      const key = new THREE.DirectionalLight(0xffffff, 1.1)
      key.position.set(-3, 4, 5)
      scene.add(key)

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

      // Panel size from the print file: width : height.
      const img = textures[0].image as HTMLImageElement
      const side = 1
      const height = (img.height / img.width) * side
      const apothem = (side * Math.sqrt(3)) / 2
      const box = new THREE.Group()

      art.panels.forEach((_, i) => {
        const theta = ((i - art.front) * Math.PI) / 3
        const mat = new THREE.MeshStandardMaterial({ map: textures[i], roughness: 0.55, metalness: 0 })
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(side, height), mat)
        plane.position.set(apothem * Math.sin(theta), 0, apothem * Math.cos(theta))
        plane.rotation.y = theta
        box.add(plane)
      })

      // Hexagon outline whose flat edges line up with the panels.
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
      const R = side // circumradius of a regular hexagon equals its side

      // Lid: a shallow cap slightly wider than the body, art on top.
      const lidH = height * 0.035
      const lidR = R * 1.025
      const lidGeo = new THREE.ExtrudeGeometry(hexShape(lidR), { depth: lidH, bevelEnabled: false })
      lidGeo.rotateX(-Math.PI / 2)
      const lidSide = new THREE.MeshStandardMaterial({ color: art.lidColor, roughness: 0.6 })
      const lid = new THREE.Mesh(lidGeo, [lidSide, lidSide])
      lid.position.y = height / 2 - lidH * 0.35
      box.add(lid)

      const topGeo = new THREE.ShapeGeometry(hexShape(lidR))
      const pos = topGeo.attributes.position
      const uv = new Float32Array(pos.count * 2)
      for (let k = 0; k < pos.count; k++) {
        uv[k * 2] = pos.getX(k) / (2 * lidR) + 0.5
        uv[k * 2 + 1] = pos.getY(k) / (2 * lidR) + 0.5
      }
      topGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
      topGeo.rotateX(-Math.PI / 2)
      const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ map: textures[6], roughness: 0.55 }))
      top.position.y = height / 2 + lidH * 0.65 + 0.0005
      box.add(top)

      const bottomGeo = new THREE.ShapeGeometry(hexShape(R))
      bottomGeo.rotateX(Math.PI / 2)
      const bottom = new THREE.Mesh(bottomGeo, new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.8 }))
      bottom.position.y = -height / 2
      box.add(bottom)

      // Soft shadow on the floor.
      const shadowCanvas = document.createElement('canvas')
      shadowCanvas.width = shadowCanvas.height = 128
      const g = shadowCanvas.getContext('2d')!
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
      grad.addColorStop(0, 'rgba(60,45,25,0.35)')
      grad.addColorStop(1, 'rgba(60,45,25,0)')
      g.fillStyle = grad
      g.fillRect(0, 0, 128, 128)
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(R * 3, R * 3),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }),
      )
      shadow.rotation.x = -Math.PI / 2
      shadow.position.y = -height / 2 - 0.002
      scene.add(shadow)

      scene.add(box)

      const dist = height * 2.9
      camera.position.set(0, height * 0.32, dist)
      const controls = new OrbitControls(camera, renderer.domElement)
      controls.target.set(0, 0, 0)
      controls.enableDamping = true
      controls.enablePan = false
      controls.enableZoom = true
      controls.minDistance = dist * 0.6
      controls.maxDistance = dist * 1.4
      controls.minPolarAngle = Math.PI * 0.12
      controls.maxPolarAngle = Math.PI * 0.62
      controls.autoRotate = true
      controls.autoRotateSpeed = 1.6
      controls.addEventListener('start', () => (controls.autoRotate = false))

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
        controls.update()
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
        renderer.dispose()
        renderer.domElement.remove()
      }
    })()
    return () => {
      disposed = true
      cleanup()
    }
  }, [art])

  return (
    <div ref={mount} className={`relative touch-none ${className}`}>
      {!ready && !failed && (
        <div className="absolute inset-0 flex items-center justify-center text-[14px] text-[#555]">Loading 3D box…</div>
      )}
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[14px] text-[#555]">
          3D view isn&apos;t supported on this device. The photos show every side of the box.
        </div>
      )}
    </div>
  )
}
