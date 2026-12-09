// Product Studio — a full 3D configurator with sizes, finishes, add-ons and a
// live price. Each size can point at its own .glb, so choosing a size swaps the
// model rather than just changing a label.
//
// The current configuration is broadcast as a "atelier:configuration" window
// event and kept in sessionStorage, which is how the Enquiry Form on the same
// page fills in "Your configuration" without the two components importing
// each other.
import { useEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

const CDN = "https://esm.sh"
const THREE_VERSION = "0.169.0"
let modulesPromise: Promise<any> | null = null
function loadThree() {
    if (modulesPromise) return modulesPromise
    const base = `${CDN}/three@${THREE_VERSION}`
    modulesPromise = Promise.all([
        import(/* webpackIgnore: true */ /* @vite-ignore */ `${base}`),
        import(/* webpackIgnore: true */ /* @vite-ignore */ `${base}/examples/jsm/controls/OrbitControls.js`),
        import(/* webpackIgnore: true */ /* @vite-ignore */ `${base}/examples/jsm/loaders/GLTFLoader.js`),
        import(/* webpackIgnore: true */ /* @vite-ignore */ `${base}/examples/jsm/environments/RoomEnvironment.js`),
    ]).then(([THREE, orbit, gltf, room]) => ({
        THREE, OrbitControls: orbit.OrbitControls, GLTFLoader: gltf.GLTFLoader, RoomEnvironment: room.RoomEnvironment,
    }))
    return modulesPromise
}

type Size = { label: string; detail: string; modelUrl: string; price: number }
type Finish = { label: string; color: string; price: number }
type Extra = { label: string; price: number }
type ProductStudioProps = {
    title: string
    sizes: Size[]
    finishes: Finish[]
    extras: Extra[]
    target: string
    currency: string
    ctaLabel: string
    ctaLink: string
    note: string
    accent: string
    ink: string
    muted: string
    line: string
    stage: string
    surface: string
    style?: React.CSSProperties
}

const RAW = "https://raw.githubusercontent.com/Javidan1997/Morphix/main/public/pergola-configurators/models"
const DEFAULT_SIZES: Size[] = [
    { label: "3 × 3 m", detail: "Terrace", modelUrl: `${RAW}/10x10.glb`, price: 6900 },
    { label: "3 × 4 m", detail: "Patio", modelUrl: `${RAW}/10x13.glb`, price: 8400 },
    { label: "4 × 5 m", detail: "Garden", modelUrl: `${RAW}/13x16.glb`, price: 11200 },
]
const DEFAULT_FINISHES: Finish[] = [
    { label: "Anthracite", color: "#303438", price: 0 },
    { label: "Signal white", color: "#E5E4DE", price: 0 },
    { label: "Sand", color: "#B6A58A", price: 350 },
]
const DEFAULT_EXTRAS: Extra[] = [
    { label: "Integrated LED lighting", price: 690 },
    { label: "Motorised ZIP screen", price: 1450 },
    { label: "Rain sensor", price: 320 },
]

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1120
 * @framerIntrinsicHeight 640
 */
export default function ProductStudio(props: ProductStudioProps) {
    const {
        title = "Configure your pergola",
        sizes = DEFAULT_SIZES,
        finishes = DEFAULT_FINISHES,
        extras = DEFAULT_EXTRAS,
        target = "",
        currency = "EUR",
        ctaLabel = "Request this configuration",
        ctaLink = "#enquiry",
        note = "Price includes delivery and installation. Final quote after a site survey.",
        accent = "#14181D",
        ink = "#14181D",
        muted = "#6B7480",
        line = "#E3E7EC",
        stage = "#ECEEF1",
        surface = "#FFFFFF",
        style,
    } = props

    const rootRef = useRef<HTMLDivElement>(null)
    const hostRef = useRef<HTMLDivElement>(null)
    const engine = useRef<any>(null)
    const onCanvas = RenderTarget.current() === RenderTarget.canvas

    const [sizeIndex, setSizeIndex] = useState(0)
    const [finishIndex, setFinishIndex] = useState(0)
    const [picked, setPicked] = useState<boolean[]>(() => extras.map(() => false))
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
    const [progress, setProgress] = useState(0)
    const [narrow, setNarrow] = useState(false)

    const size = sizes[Math.min(sizeIndex, sizes.length - 1)]
    const finish = finishes[Math.min(finishIndex, finishes.length - 1)]

    const total = useMemo(
        () => (size?.price ?? 0) + (finish?.price ?? 0) + extras.reduce((sum, e, i) => sum + (picked[i] ? e.price : 0), 0),
        [size, finish, extras, picked]
    )
    const money = (n: number) => {
        try { return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n) }
        catch { return `${n} ${currency}` }
    }

    // Stack the panel under the stage when the component itself is narrow —
    // measuring the component, not the window, is what makes it responsive
    // inside any Framer breakpoint.
    useEffect(() => {
        const el = rootRef.current
        if (!el || typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 820))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    // Scene, created once.
    useEffect(() => {
        const host = hostRef.current
        if (!host || typeof window === "undefined") return
        let disposed = false
        let teardown: (() => void) | null = null

        loadThree().then(({ THREE, OrbitControls, RoomEnvironment }) => {
            if (disposed) return
            const scene = new THREE.Scene()
            const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
            renderer.toneMapping = THREE.ACESFilmicToneMapping
            renderer.shadowMap.enabled = true
            renderer.shadowMap.type = THREE.PCFSoftShadowMap
            renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none"
            host.appendChild(renderer.domElement)

            const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 500)
            const controls = new OrbitControls(camera, renderer.domElement)
            controls.enableDamping = true
            controls.dampingFactor = 0.08
            controls.enablePan = false
            controls.maxPolarAngle = Math.PI / 2 - 0.03

            const sun = new THREE.DirectionalLight(0xfff4e6, 2.6)
            sun.position.set(-4, 8, 5)
            sun.castShadow = true
            sun.shadow.mapSize.set(2048, 2048)
            sun.shadow.normalBias = 0.02
            Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 })
            scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xb9bfc7, 0.9))

            const pmrem = new THREE.PMREMGenerator(renderer)
            const room = new RoomEnvironment()
            const env = pmrem.fromScene(room, 0.04)
            scene.environment = env.texture
            scene.environmentIntensity = 0.7
            room.dispose()

            const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }))
            ground.rotation.x = -Math.PI / 2
            ground.receiveShadow = true
            scene.add(ground)

            let frame = 0, running = false, idleAt = performance.now() + 2500, last = performance.now()
            const step = () => {
                if (disposed) { running = false; return }
                const now = performance.now(), delta = Math.min(50, now - last)
                last = now
                let busy = false
                if (!onCanvas && now > idleAt) {
                    const offset = camera.position.clone().sub(controls.target)
                    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.0002 * delta)
                    camera.position.copy(controls.target).add(offset)
                    busy = true
                }
                if (controls.update()) busy = true
                renderer.render(scene, camera)
                if (busy) frame = requestAnimationFrame(step)
                else running = false
            }
            const wake = () => { if (!disposed && !running) { running = true; last = performance.now(); frame = requestAnimationFrame(step) } }
            controls.addEventListener("start", () => { idleAt = Infinity })
            controls.addEventListener("end", () => { idleAt = performance.now() + 2500; wake() })
            controls.addEventListener("change", wake)

            const resize = () => {
                const { width, height } = host.getBoundingClientRect()
                if (!width || !height) return
                renderer.setSize(width, height, false)
                camera.aspect = width / height
                camera.updateProjectionMatrix()
                wake()
            }
            const ro = new ResizeObserver(resize)
            ro.observe(host)

            engine.current = { THREE, scene, camera, controls, wake, product: null, framed: false }
            setStatus("loading")
            resize()

            teardown = () => {
                cancelAnimationFrame(frame)
                ro.disconnect()
                controls.dispose()
                scene.traverse((n: any) => {
                    if (!n.isMesh) return
                    n.geometry?.dispose()
                    ;(Array.isArray(n.material) ? n.material : [n.material]).forEach((m: any) => m?.dispose())
                })
                env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove()
                engine.current = null
            }
            // Load whatever size is selected now that the scene exists.
            host.dispatchEvent(new Event("studio:ready"))
        }).catch(() => { if (!disposed) setStatus("error") })

        return () => { disposed = true; teardown?.() }
    }, [onCanvas])

    // Swap the model whenever the size changes.
    useEffect(() => {
        const host = hostRef.current
        if (!host) return
        let cancelled = false

        const load = () => {
            const e = engine.current
            if (!e || !size?.modelUrl) return
            setStatus("loading")
            setProgress(0)
            loadThree().then(({ GLTFLoader }) => {
                new GLTFLoader().load(
                    size.modelUrl,
                    (gltf: any) => {
                        if (cancelled || !engine.current) return
                        const { THREE, scene, camera, controls, wake } = engine.current
                        if (engine.current.product) {
                            scene.remove(engine.current.product)
                            engine.current.product.traverse((n: any) => {
                                if (!n.isMesh) return
                                n.geometry?.dispose()
                                ;(Array.isArray(n.material) ? n.material : [n.material]).forEach((m: any) => m?.dispose())
                            })
                        }
                        const model = gltf.scene
                        model.traverse((n: any) => {
                            if (!n.isMesh) return
                            n.castShadow = true
                            n.receiveShadow = true
                            n.material = Array.isArray(n.material) ? n.material.map((m: any) => m.clone()) : n.material.clone()
                        })
                        const box = new THREE.Box3().setFromObject(model)
                        const dims = box.getSize(new THREE.Vector3())
                        const center = box.getCenter(new THREE.Vector3())
                        model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z))
                        scene.add(model)
                        engine.current.product = model

                        // First model: a fixed three-quarter view. Later swaps
                        // keep the visitor's viewing angle but re-fit the
                        // distance, so a bigger size never clips out of frame.
                        const radius = Math.max(dims.x, dims.y, dims.z)
                        const dist = (radius / 2 / Math.tan((35 * Math.PI) / 360)) * 2.1
                        controls.target.set(0, dims.y * 0.42, 0)
                        if (!engine.current.framed) {
                            camera.position.set(dist * 0.72, dims.y * 1.1, dist * 0.82)
                            engine.current.framed = true
                        } else {
                            const dir = camera.position.clone().sub(controls.target).normalize()
                            camera.position.copy(controls.target).add(dir.multiplyScalar(dist * 1.08))
                        }
                        controls.minDistance = radius * 0.8
                        controls.maxDistance = dist * 2.6
                        controls.update()
                        setStatus("ready")
                        wake()
                        applyFinish()
                    },
                    (ev: any) => { if (ev.total && !cancelled) setProgress(ev.loaded / ev.total) },
                    () => { if (!cancelled) setStatus("error") }
                )
            })
        }

        if (engine.current) load()
        else host.addEventListener("studio:ready", load, { once: true })
        return () => { cancelled = true; host.removeEventListener("studio:ready", load) }
    }, [size?.modelUrl])

    const applyFinish = () => {
        const e = engine.current
        if (!e?.product || !finish) return
        const names = target.split(",").map((s) => s.trim()).filter(Boolean)
        e.product.traverse((n: any) => {
            if (!n.isMesh) return
            // Match the mesh, any ancestor, or the material by name, so a
            // target can be a whole group from the model's hierarchy.
            let hitNode = names.length === 0
            for (let p = n; p && !hitNode; p = p.parent) if (names.includes(p.name)) hitNode = true
            for (const m of Array.isArray(n.material) ? n.material : [n.material]) {
                if ((hitNode || names.includes(m.name)) && m.color) { m.color.set(finish.color); m.needsUpdate = true }
            }
        })
        e.wake()
    }
    useEffect(applyFinish, [finish?.color, target, status])

    // Share the configuration with the rest of the page.
    useEffect(() => {
        if (typeof window === "undefined") return
        const detail = {
            size: size?.label ?? "",
            finish: finish?.label ?? "",
            extras: extras.filter((_, i) => picked[i]).map((e) => e.label),
            total,
            currency,
            summary: [size?.label, finish?.label, ...extras.filter((_, i) => picked[i]).map((e) => e.label)].filter(Boolean).join(" · "),
        }
        try { sessionStorage.setItem("atelier:configuration", JSON.stringify(detail)) } catch {}
        window.dispatchEvent(new CustomEvent("atelier:configuration", { detail }))
    }, [size, finish, picked, total, extras, currency])

    const chip = (active: boolean): React.CSSProperties => ({
        border: `1px solid ${active ? accent : line}`, background: active ? `${accent}0D` : surface,
        color: ink, borderRadius: 12, padding: "12px 14px", cursor: "pointer", textAlign: "left",
        font: "inherit", transition: "border-color .2s, background .2s, transform .2s",
    })
    const label: React.CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: muted, margin: "0 0 10px" }

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative", width: "100%", height: "100%", display: "flex",
                flexDirection: narrow ? "column" : "row", gap: 20, fontFamily: "Inter, system-ui, sans-serif",
                color: ink, ...style,
            }}
        >
            <div style={{ position: "relative", flex: narrow ? "none" : "1 1 0", minHeight: narrow ? 380 : 0, borderRadius: 20, overflow: "hidden", background: stage }}>
                <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
                {status !== "ready" && (
                    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: muted, fontSize: 13 }}>
                        {status === "error" ? "Could not load the model." : `Loading ${size?.label ?? ""}… ${Math.round(progress * 100)}%`}
                    </div>
                )}
                <div style={{ position: "absolute", left: 16, bottom: 16, padding: "8px 12px", borderRadius: 999, background: "rgba(255,255,255,.85)", backdropFilter: "blur(10px)", fontSize: 12, fontWeight: 500 }}>
                    Drag to rotate · {size?.label}
                </div>
            </div>

            <div style={{ flex: narrow ? "none" : "0 0 360px", display: "flex", flexDirection: "column", gap: 22, background: surface, border: `1px solid ${line}`, borderRadius: 20, padding: 24, overflowY: narrow ? "visible" : "auto" }}>
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{title}</div>

                <div>
                    <p style={label}>Size</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: 8 }}>
                        {sizes.map((s, i) => (
                            <button key={i} type="button" aria-pressed={i === sizeIndex} onClick={() => setSizeIndex(i)} style={chip(i === sizeIndex)}>
                                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.label}</div>
                                <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>{s.detail}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <p style={label}>Finish · {finish?.label}</p>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        {finishes.map((f, i) => (
                            <button
                                key={i} type="button" aria-label={f.label} aria-pressed={i === finishIndex} onClick={() => setFinishIndex(i)}
                                style={{
                                    width: 38, height: 38, borderRadius: "50%", cursor: "pointer", background: f.color,
                                    border: "1px solid rgba(0,0,0,.12)", outline: i === finishIndex ? `2px solid ${accent}` : "none", outlineOffset: 3,
                                }}
                            />
                        ))}
                    </div>
                </div>

                {extras.length > 0 && (
                    <div>
                        <p style={label}>Add-ons</p>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {extras.map((e, i) => (
                                <label key={i} style={{ ...chip(picked[i]), display: "flex", alignItems: "center", gap: 12 }}>
                                    <input
                                        type="checkbox" checked={!!picked[i]}
                                        onChange={(ev) => setPicked((old) => extras.map((_, k) => (k === i ? ev.target.checked : !!old[k])))}
                                        style={{ accentColor: accent, width: 16, height: 16 }}
                                    />
                                    <span style={{ flex: 1, fontSize: 14 }}>{e.label}</span>
                                    <span style={{ fontSize: 13, color: muted }}>+{money(e.price)}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: "auto", paddingTop: 18, borderTop: `1px solid ${line}` }}>
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 13, color: muted }}>Estimated total</span>
                        <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{money(total)}</span>
                    </div>
                    <a
                        href={ctaLink}
                        style={{
                            display: "flex", justifyContent: "center", alignItems: "center", marginTop: 14, padding: "15px 20px",
                            borderRadius: 999, background: accent, color: surface, fontWeight: 600, fontSize: 15, textDecoration: "none",
                        }}
                    >
                        {ctaLabel} →
                    </a>
                    <p style={{ margin: "12px 0 0", fontSize: 12, lineHeight: 1.5, color: muted }}>{note}</p>
                </div>
            </div>
        </div>
    )
}

ProductStudio.displayName = "Product Studio"

addPropertyControls(ProductStudio, {
    title: { type: ControlType.String, title: "Title", defaultValue: "Configure your pergola" },
    sizes: {
        type: ControlType.Array, title: "Sizes", defaultValue: DEFAULT_SIZES,
        control: {
            type: ControlType.Object,
            controls: {
                label: { type: ControlType.String, title: "Label", defaultValue: "3 × 3 m" },
                detail: { type: ControlType.String, title: "Detail", defaultValue: "Terrace" },
                modelUrl: { type: ControlType.String, title: "Model URL", defaultValue: `${RAW}/10x10.glb`, description: "Public .glb URL with CORS enabled." },
                price: { type: ControlType.Number, title: "Price", defaultValue: 6900, step: 10 },
            },
        },
    },
    finishes: {
        type: ControlType.Array, title: "Finishes", defaultValue: DEFAULT_FINISHES,
        control: {
            type: ControlType.Object,
            controls: {
                label: { type: ControlType.String, title: "Label", defaultValue: "Anthracite" },
                color: { type: ControlType.Color, title: "Colour", defaultValue: "#303438" },
                price: { type: ControlType.Number, title: "Price", defaultValue: 0, step: 10 },
            },
        },
    },
    extras: {
        type: ControlType.Array, title: "Add-ons", defaultValue: DEFAULT_EXTRAS,
        control: {
            type: ControlType.Object,
            controls: {
                label: { type: ControlType.String, title: "Label", defaultValue: "LED lighting" },
                price: { type: ControlType.Number, title: "Price", defaultValue: 500, step: 10 },
            },
        },
    },
    target: { type: ControlType.String, title: "Finish applies to", defaultValue: "", placeholder: "Empty = whole model", description: "Material or node names, comma separated." },
    currency: { type: ControlType.String, title: "Currency", defaultValue: "EUR" },
    ctaLabel: { type: ControlType.String, title: "Button", defaultValue: "Request this configuration" },
    ctaLink: { type: ControlType.String, title: "Button link", defaultValue: "#enquiry" },
    note: { type: ControlType.String, title: "Note", defaultValue: "Price includes delivery and installation. Final quote after a site survey.", displayTextArea: true },
    accent: { type: ControlType.Color, title: "Accent", defaultValue: "#14181D" },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#14181D" },
    muted: { type: ControlType.Color, title: "Muted", defaultValue: "#6B7480" },
    line: { type: ControlType.Color, title: "Lines", defaultValue: "#E3E7EC" },
    stage: { type: ControlType.Color, title: "Stage", defaultValue: "#ECEEF1" },
    surface: { type: ControlType.Color, title: "Surface", defaultValue: "#FFFFFF" },
})
