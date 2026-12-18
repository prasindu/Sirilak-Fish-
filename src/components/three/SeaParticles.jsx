import { useEffect, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Clock, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'

// Soft bubbles that drift up through the hero, drawn with three.js.
// Small, light and pointer-aware: they lean a little toward the mouse.
// Pauses when off screen or when the tab is hidden; does nothing for reduced motion.
export default function SeaParticles({ count = 90, className = '' }) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let renderer
    try { renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'

    const scene = new Scene()
    const camera = new PerspectiveCamera(50, 1, 0.1, 50)
    camera.position.z = 10

    const n = innerWidth < 700 ? Math.round(count * 0.5) : count
    const pos = new Float32Array(n * 3), seed = new Float32Array(n), size = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6
      seed[i] = Math.random() * 100
      size[i] = 0.6 + Math.random() * 1.6
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(pos, 3))
    geo.setAttribute('seed', new BufferAttribute(seed, 1))
    geo.setAttribute('size', new BufferAttribute(size, 1))

    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uMouse: { value: new Vector2() }, uScale: { value: 1 } },
      vertexShader: `
        attribute float seed; attribute float size;
        uniform float uTime; uniform vec2 uMouse; uniform float uScale;
        varying float vFade;
        void main() {
          vec3 p = position;
          float t = uTime * (0.25 + fract(seed) * 0.35);
          p.y = mod(p.y + t + 6.0, 12.0) - 6.0;              // rise and wrap
          p.x += sin(uTime * 0.6 + seed) * 0.35;              // sway
          p.xy += uMouse * (0.4 + p.z * 0.08);                // lean toward the pointer
          vFade = smoothstep(-6.0, -3.5, p.y) * (1.0 - smoothstep(3.5, 6.0, p.y));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = size * uScale * (40.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying float vFade;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float ring = smoothstep(0.5, 0.42, d) * (0.35 + 0.65 * smoothstep(0.25, 0.48, d)); // bubble: bright rim, soft middle
          float shine = smoothstep(0.12, 0.0, length(c - vec2(-0.14, -0.14)));            // small highlight
          float a = (ring * 0.55 + shine * 0.8) * vFade;
          if (a < 0.01) discard;
          gl_FragColor = vec4(mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.92, 0.55), shine), a);
        }`,
    })
    scene.add(new Points(geo, mat))

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / Math.max(h, 1)
      camera.updateProjectionMatrix()
      mat.uniforms.uScale.value = h / 600
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    const target = new Vector2()
    const move = e => { target.set((e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2) }
    addEventListener('pointermove', move)

    let visible = true, raf = 0
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick) })
    io.observe(el)
    const clock = new Clock()
    function tick() {
      raf = 0
      if (!visible || document.hidden) return
      mat.uniforms.uTime.value = clock.getElapsedTime()
      mat.uniforms.uMouse.value.lerp(target, 0.04)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    const onVis = () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(tick) }
    document.addEventListener('visibilitychange', onVis)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', onVis)
      geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove()
    }
  }, [count])

  return <div ref={host} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />
}
