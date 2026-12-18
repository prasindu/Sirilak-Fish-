import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// NOT USED any more (semini asked to remove the 3D hero, 16 Dec 2026). Safe to delete with three and @react-three/fiber.
// A small underwater world for the welcome page: one big fish that follows the pointer,
// a school of small fish circling behind, rising bubbles, drifting specks and light rays.
// Everything is built from code, so there are no model files to download.

const BLUE = new THREE.Color('#2e4aa8')
const DEEP = new THREE.Color('#1c2a5e')
const SILVER = new THREE.Color('#e8eef8')
const SUN = new THREE.Color('#f2d022')

const pointer = { x: 0, y: 0, moved: 0 }

function fishBody() {
  const g = new THREE.SphereGeometry(1, 48, 24)
  const pos = g.attributes.position
  const colors = []
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    // narrow towards the tail, slightly fuller head
    const taper = x < 0 ? 1 + x * 0.78 : 1 - x * x * 0.12
    y *= taper; z *= taper
    pos.setXYZ(i, x * 1.7, y * 0.62, z * 0.3)
    // dark blue back, silver belly, a thin yellow line along the side
    const t = THREE.MathUtils.smoothstep(y, -0.15, 0.45)
    c.copy(SILVER).lerp(y > 0.5 ? DEEP : BLUE, t)
    if (Math.abs(y - 0.08) < 0.05 && x < 0.75) c.lerp(SUN, 0.85)
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  g.userData.base = Float32Array.from(pos.array)
  return g
}

function finShape(points) {
  const s = new THREE.Shape()
  s.moveTo(...points[0])
  for (const p of points.slice(1)) s.lineTo(...p)
  s.closePath()
  return new THREE.ShapeGeometry(s)
}

function HeroFish({ still, framed }) {
  const group = useRef()
  const tail = useRef()
  const body = useRef()
  const { viewport } = useThree()
  const geo = useMemo(fishBody, [])
  const tailGeo = useMemo(() => finShape([[0.05, 0], [-0.55, 0.5], [-0.42, 0.02], [-0.55, -0.5]]), [])
  const dorsalGeo = useMemo(() => finShape([[0.45, 0], [-0.05, 0.38], [-0.4, 0]]), [])
  const finGeo = useMemo(() => finShape([[0, 0], [-0.32, 0.12], [-0.26, -0.08]]), [])
  const bodyMat = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.6, sheenColor: new THREE.Color('#9fc4ff') }), [])
  const finMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: SUN, metalness: 0.2, roughness: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 0.8, clearcoat: 0.6 }), [])
  const vel = useRef(new THREE.Vector2())
  const yaw = useRef(0.35)

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const g = group.current
    if (!g) return
    // target: the pointer, or a slow figure-eight when the pointer has not moved for a while
    const idle = t - pointer.moved > 3
    // framed (inside the round window): stay near the middle and lean toward the pointer
    const rx = framed ? 0.16 : 0.42, ry = framed ? 0.1 : 0.38
    const tx = idle ? Math.sin(t * 0.35) * viewport.width * (framed ? 0.18 : 0.32) : pointer.x * viewport.width * rx
    const ty = idle ? Math.sin(t * 0.7) * viewport.height * (framed ? 0.12 : 0.18) : pointer.y * viewport.height * ry
    const k = still ? 1 : Math.min(1, dt * 1.6)
    const nx = g.position.x + (tx - g.position.x) * k
    const ny = g.position.y + (ty - g.position.y) * k
    vel.current.set(nx - g.position.x, ny - g.position.y)
    g.position.set(nx, ny + Math.sin(t * 1.3) * 0.08, 0)
    // turn to face the way it swims, showing a three-quarter view
    if (Math.abs(vel.current.x) > 0.002) yaw.current = THREE.MathUtils.lerp(yaw.current, vel.current.x >= 0 ? 0.35 : Math.PI - 0.35, Math.min(1, dt * 3))
    g.rotation.y = yaw.current
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, THREE.MathUtils.clamp(vel.current.y * 6, -0.45, 0.45) * (vel.current.x >= 0 ? 1 : -1), Math.min(1, dt * 3))
    // swim: a wave runs down the body to the tail, faster when moving
    const speed = 6 + Math.min(10, vel.current.length() * 400)
    const pos = geo.attributes.position, base = geo.userData.base
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3]
      const w = THREE.MathUtils.clamp((0.6 - x) / 2.3, 0, 1)
      pos.setZ(i, base[i * 3 + 2] + Math.sin(t * speed - x * 2.2) * 0.16 * w * w)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    if (tail.current) tail.current.rotation.y = Math.sin(t * speed - 1.7 * 2.2 - 0.6) * 0.55
    if (body.current) body.current.rotation.y = Math.sin(t * speed * 0.5) * 0.04
  })

  return (
    <group ref={group} scale={framed ? 0.78 : viewport.width < 7 ? 0.62 : 0.95}>
      <group ref={body}>
        <mesh geometry={geo} material={bodyMat} castShadow />
        <group ref={tail} position={[-1.62, 0, 0]}><mesh geometry={tailGeo} material={finMat} /></group>
        <mesh geometry={dorsalGeo} material={finMat} position={[0.1, 0.46, 0]} />
        <mesh geometry={dorsalGeo} material={finMat} position={[-0.2, -0.46, 0]} rotation={[Math.PI, 0, 0]} scale={0.55} />
        <mesh geometry={finGeo} material={finMat} position={[0.75, -0.18, 0.24]} rotation={[0.5, -0.5, -0.4]} />
        <mesh geometry={finGeo} material={finMat} position={[0.75, -0.18, -0.24]} rotation={[-0.5, 0.5, -0.4]} />
        {[1, -1].map(s => (
          <group key={s} position={[1.22, 0.1, 0.17 * s]}>
            <mesh><sphereGeometry args={[0.11, 20, 20]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
            <mesh position={[0.03, 0, 0.06 * s]}><sphereGeometry args={[0.065, 16, 16]} /><meshStandardMaterial color="#0a1233" roughness={0.1} metalness={0.3} /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

function School({ count }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.12, 0.55, 6)
    g.rotateZ(-Math.PI / 2)
    return g
  }, [])
  const fish = useMemo(() => Array.from({ length: count }, (_, i) => ({
    r: 3.2 + Math.random() * 2.6, rz: 1.5 + Math.random() * 1.5, y: -2.2 + Math.random() * 4.4,
    a: Math.random() * Math.PI * 2, s: (0.18 + Math.random() * 0.12) * (i % 5 === 0 ? -1 : 1), z: -5 - Math.random() * 3, wob: Math.random() * 6,
  })), [count])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    fish.forEach((f, i) => {
      const a = f.a + t * f.s
      dummy.position.set(Math.cos(a) * f.r, f.y + Math.sin(t * 0.8 + f.wob) * 0.25, f.z + Math.sin(a) * f.rz)
      dummy.rotation.set(0, -a - (f.s > 0 ? Math.PI / 2 : -Math.PI / 2), Math.sin(t * 6 + f.wob) * 0.15)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geo, null, count]}>
      <meshStandardMaterial color="#cfe0ff" emissive="#3657c0" emissiveIntensity={0.35} metalness={0.5} roughness={0.35} />
    </instancedMesh>
  )
}

function Bubbles({ count }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const list = useMemo(() => Array.from({ length: count }, () => ({ x: (Math.random() - .5) * 14, z: -1 - Math.random() * 6, y: Math.random() * 10, s: 0.03 + Math.random() * 0.07, v: 0.4 + Math.random() * 0.8, w: Math.random() * 6 })), [count])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    list.forEach((b, i) => {
      b.y += b.v * dt
      if (b.y > 10) b.y = 0
      dummy.position.set(b.x + Math.sin(t * 2 + b.w) * 0.12, b.y - 5, b.z)
      dummy.scale.setScalar(b.s * (1 + b.y * 0.05))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial color="#dbe7ff" transparent opacity={0.28} roughness={0.1} metalness={0.2} depthWrite={false} />
    </instancedMesh>
  )
}

function Specks({ count }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - .5) * 18; p[i * 3 + 1] = (Math.random() - .5) * 10; p[i * 3 + 2] = -Math.random() * 8 }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [count])
  useFrame(({ clock }) => { if (ref.current) { ref.current.rotation.y = clock.elapsedTime * 0.01; ref.current.position.y = Math.sin(clock.elapsedTime * 0.2) * 0.2 } })
  return <points ref={ref} geometry={geo}><pointsMaterial color="#bcd2ff" size={0.035} transparent opacity={0.55} depthWrite={false} /></points>
}

function Rays() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256
    const g = c.getContext('2d').createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    const ctx = c.getContext('2d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  const group = useRef()
  useFrame(({ clock }) => { if (group.current) group.current.children.forEach((m, i) => { m.material.opacity = 0.1 + Math.sin(clock.elapsedTime * 0.6 + i * 1.7) * 0.06 }) })
  return (
    <group ref={group} position={[0, 3.6, -6]}>
      {[-5, -2.4, 0.6, 3.4, 6].map((x, i) => (
        <mesh key={x} position={[x, -2.5, 0]} rotation={[0, 0, 0.32 - i * 0.04]}>
          <planeGeometry args={[0.9 + (i % 2) * 0.6, 11]} />
          <meshBasicMaterial map={tex} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} color="#cfe0ff" />
        </mesh>
      ))}
    </group>
  )
}

export default function Ocean3D({ paused = false, framed = false }) {
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = typeof innerWidth !== 'undefined' && innerWidth < 700
  useEffect(() => {
    const move = e => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -((e.clientY / innerHeight) * 2 - 1); pointer.moved = performance.now() / 1000 - start }
    const start = performance.now() / 1000
    pointer.moved = -10
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <Canvas className="!absolute inset-0" style={{ pointerEvents: 'none' }} dpr={[1, small ? 1.5 : 1.75]} camera={{ position: [0, 0, 8], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} frameloop={paused ? 'never' : still ? 'demand' : 'always'}>
      <fog attach="fog" args={['#0f1a48', 7, 16]} />
      <hemisphereLight args={['#a9c4ff', '#0a1233', 1.1]} />
      <directionalLight position={[2, 6, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={18} color="#f2d022" distance={12} />
      <Rays />
      <Specks count={framed ? 70 : small ? 120 : 300} />
      {!framed && <School count={small ? 18 : 42} />}
      <Bubbles count={framed ? 22 : small ? 30 : 70} />
      <HeroFish still={still} framed={framed} />
    </Canvas>
  )
}
