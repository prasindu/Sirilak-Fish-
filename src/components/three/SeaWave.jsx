import { useEffect, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Clock, Color, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'

// A calm sea made of dots, drawn with three.js. A grid of points rolls in gentle waves
// toward the horizon, and the pointer sends a soft ripple through it.
// Pauses when off screen or when the tab is hidden; does nothing for reduced motion.
export default function SeaWave({ color = '#344a92', opacity = 0.5, className = '' }) {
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
    const camera = new PerspectiveCamera(55, 1, 0.1, 100)
    camera.position.set(0, 3.2, 9)
    camera.lookAt(0, 0, -4)

    // the grid of dots, wider at the back so it fills the horizon
    const small = innerWidth < 700
    const cols = small ? 70 : 130, rows = small ? 26 : 40
    const pos = new Float32Array(cols * rows * 3)
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const z = 6 - (r / (rows - 1)) * 26
        const spread = 1 + (-z + 6) * 0.06
        pos[i++] = (c / (cols - 1) - 0.5) * 30 * spread
        pos[i++] = 0
        pos[i++] = z
      }
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(pos, 3))

    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uMouse: { value: new Vector2(0, 0) }, uColor: { value: new Color(color) }, uOpacity: { value: opacity }, uScale: { value: 1 } },
      vertexShader: `
        uniform float uTime; uniform vec2 uMouse; uniform float uScale;
        varying float vFade; varying float vLift;
        void main() {
          vec3 p = position;
          float w = sin(p.x * 0.35 + uTime * 0.7) * 0.35
                  + sin(p.z * 0.45 + uTime * 0.9) * 0.3
                  + sin((p.x + p.z) * 0.18 + uTime * 0.5) * 0.4;
          // ripple from the pointer, mapped onto the near part of the sea
          vec2 m = vec2(uMouse.x * 12.0, mix(4.0, -6.0, uMouse.y * 0.5 + 0.5));
          float d = distance(p.xz, m);
          w += sin(d * 1.4 - uTime * 3.0) * 0.35 * exp(-d * 0.28);
          p.y += w;
          vLift = w;
          vFade = smoothstep(-20.0, -8.0, p.z) * smoothstep(7.0, 3.0, p.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uScale * 40.0 / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity;
        varying float vFade; varying float vLift;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.2, d) * vFade * uOpacity * (0.55 + 0.45 * smoothstep(-0.6, 0.8, vLift));
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor, a);
        }`,
    })
    scene.add(new Points(geo, mat))

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / Math.max(h, 1)
      camera.updateProjectionMatrix()
      mat.uniforms.uScale.value = Math.min(Math.max(h / 420, 0.7), 1.6)
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    // the pointer position relative to this block
    const target = new Vector2()
    const move = e => {
      const r = el.getBoundingClientRect()
      target.set(((e.clientX - r.left) / r.width - 0.5) * 2, -(((e.clientY - r.top) / r.height) - 0.5) * 2)
    }
    addEventListener('pointermove', move)

    let visible = true, raf = 0
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick) })
    io.observe(el)
    const clock = new Clock()
    function tick() {
      raf = 0
      if (!visible || document.hidden) return
      mat.uniforms.uTime.value = clock.getElapsedTime()
      mat.uniforms.uMouse.value.lerp(target, 0.05)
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
  }, [color, opacity])

  return <div ref={host} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />
}
