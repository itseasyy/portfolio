import { createPortal } from "react-dom"
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, useGLTF } from "@react-three/drei"
import { useInView, useReducedMotion } from "motion/react"
import * as THREE from "three"
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

// Set to "head.glb" once your model is in public/
const MODEL: string | null = "/head.glb"

// Phones and tablets get a lighter version that scrolls with the page
const TOUCH = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
const COUNT = TOUCH ? 12000 : 30000
const POINT_BOOST = TOUCH ? 1.3 : 1 // slightly bigger specks make up for having fewer

const vertexShader = /* glsl */ `
  uniform float uTime, uProgress, uScale;
  attribute vec3 aScatter;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uProgress);
    vec3 p = mix(aScatter, position, t);
    p += 0.018 * sin(uTime * 1.3 + aSeed * 60.0 + p.yzx * 4.0);
    // A few stray specks float off the surface
    p += normal * step(0.96, aSeed) * t * (0.12 + 0.1 * sin(uTime + aSeed * 90.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    float facing = dot(n, normalize(-mv.xyz));
    float rim = pow(1.0 - clamp(facing, 0.0, 1.0), 2.0);
    float light = max(dot(n, normalize(vec3(0.4, 0.6, 0.7))), 0.0);
    vec3 rimColor = mix(vec3(0.13, 0.83, 0.93), vec3(0.96, 0.45, 0.71), smoothstep(-0.5, 0.5, n.x));

    vColor = vec3(0.3, 0.32, 0.6) + light * vec3(0.55, 0.5, 0.45) + rimColor * rim * 1.4;
    // Fade the far side so the shape stays readable
    vAlpha = mix(0.6, mix(0.08, 0.85, smoothstep(-0.2, 0.3, facing)), t);

    gl_Position = projectionMatrix * mv;
    gl_PointSize = (0.014 + aSeed * 0.02) * uScale / -mv.z;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * vAlpha);
  }
`

// Scatters points evenly over any surface
function toDust(source: THREE.BufferGeometry) {
  const surface = source.clone().center()
  surface.computeBoundingBox()
  const size = surface.boundingBox!.getSize(new THREE.Vector3())
  const fit = 2.3 / Math.max(size.x, size.y, size.z)
  surface.scale(fit, fit, fit)

  const sampler = new MeshSurfaceSampler(new THREE.Mesh(surface)).build()
  const positions = new Float32Array(COUNT * 3)
  const normals = new Float32Array(COUNT * 3)
  const scatter = new Float32Array(COUNT * 3)
  const seeds = new Float32Array(COUNT)
  const point = new THREE.Vector3()
  const normal = new THREE.Vector3()

  for (let i = 0; i < COUNT; i++) {
    sampler.sample(point, normal)
    point.toArray(positions, i * 3)
    normal.toArray(normals, i * 3)
    point.randomDirection().multiplyScalar(2 + Math.random() * 3).toArray(scatter, i * 3)
    seeds[i] = Math.random()
  }
  surface.dispose()

  const dust = new THREE.BufferGeometry()
  dust.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  dust.setAttribute("normal", new THREE.BufferAttribute(normals, 3))
  dust.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3))
  dust.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1))
  return dust
}

function Dust({ source, show }: { source: THREE.BufferGeometry; show: boolean }) {
  const points = useRef<THREE.Points>(null)
  const material = useRef<THREE.ShaderMaterial>(null)
  const reduced = useReducedMotion()
  const geometry = useMemo(() => toDust(source), [source])
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uProgress: { value: 0 }, uScale: { value: 1 } }),
    [],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock, pointer, size, viewport, camera }, dt) => {
    const u = material.current!.uniforms
    u.uScale.value = size.height * viewport.dpr * camera.projectionMatrix.elements[5] * 0.5 * POINT_BOOST
    u.uTime.value = reduced ? 0 : clock.elapsedTime
    u.uProgress.value = reduced
      ? 1
      : THREE.MathUtils.damp(u.uProgress.value, show ? 1 : 0, 1.6, dt)

    const p = points.current!
    const sway = reduced ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.35
    p.rotation.y = THREE.MathUtils.damp(p.rotation.y, pointer.x * 0.6 + sway, 4, dt)
    p.rotation.x = THREE.MathUtils.damp(p.rotation.x, -pointer.y * 0.35, 4, dt)
  })

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function CubeDust({ show }: { show: boolean }) {
  const box = useMemo(() => new RoundedBoxGeometry(2, 2, 2, 8, 0.45), [])
  return <Dust source={box} show={show} />
}

function ModelDust({ url, show }: { url: string; show: boolean }) {
  const { scene } = useGLTF(import.meta.env.BASE_URL + url)

  // Combine every mesh in the model into one surface
  const merged = useMemo(() => {
    const parts: THREE.BufferGeometry[] = []
    scene.updateMatrixWorld(true)
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
      if (!g.attributes.normal) g.computeVertexNormals()
      const part = new THREE.BufferGeometry()
      part.setAttribute("position", g.attributes.position.clone())
      part.setAttribute("normal", g.attributes.normal.clone())
      parts.push(part.applyMatrix4(mesh.matrixWorld))
    })
    return mergeGeometries(parts)
  }, [scene])

  return <Dust source={merged} show={show} />
}

// Frames the camera on the anchor div, wherever the canvas around it is
function ScreenRig({ anchor }: { anchor: RefObject<HTMLDivElement | null> }) {
  const mouse = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => (mouse.current = { x: e.clientX, y: e.clientY })
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerdown", move) // a tap is enough on phones
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", move)
    }
  }, [])

  useFrame(({ camera, size, pointer, gl }) => {
    const rect = anchor.current?.getBoundingClientRect()
    if (!rect || !rect.width || !rect.height) return

    const canvas = gl.domElement.getBoundingClientRect()

    ;(camera as THREE.PerspectiveCamera).setViewOffset(
      rect.width, rect.height,  // the "virtual" frame: your container
      canvas.left - rect.left, canvas.top - rect.top, // where the canvas starts relative to it
      size.width, size.height,  // what actually gets drawn
    )

    if (!mouse.current) return
    pointer.set(
      THREE.MathUtils.clamp(((mouse.current.x - rect.left) / rect.width) * 2 - 1, -1, 1),
      THREE.MathUtils.clamp(1 - ((mouse.current.y - rect.top) / rect.height) * 2, -1, 1),
    )
  })

  return null
}

export default function Head() {
  const ref = useRef<HTMLDivElement>(null)
  const show = useInView(ref, { amount: 0.4 })
  const near = useInView(ref) // any part of the container on screen
  // The touch canvas reaches past the container, so keep drawing a bit longer
  const active = useInView(ref, { margin: "50% 0px" })

  const scene = (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 40 }}
      dpr={TOUCH ? 1 : [1, 1.5]}
      gl={{ antialias: !TOUCH }}
      frameloop={TOUCH && !active ? "never" : "always"}
      style={{ pointerEvents: "none" }}
    >
      <ScreenRig anchor={ref} />
      <Float speed={2} rotationIntensity={0.3} floatIntensity={1}>
        <Suspense fallback={null}>
          {MODEL ? <ModelDust url={MODEL} show={show} /> : <CubeDust show={show} />}
        </Suspense>
      </Float>
    </Canvas>
  )

  return (
    <div ref={ref} className="relative h-full w-full">
      {TOUCH ? (
        // Scrolls with the section, but is screen-sized so scattered specks aren't cut off
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-lvh w-screen -translate-x-1/2 -translate-y-1/2">
          {scene}
        </div>
      ) : (
        createPortal(
          <div
            aria-hidden
            className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-700 ${near ? "opacity-100" : "opacity-0"}`}
          >
            {scene}
          </div>,
          document.body,
        )
      )}
    </div>
  )
}