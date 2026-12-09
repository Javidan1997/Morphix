// Scroll Motion — place ONE instance anywhere on a page.
// Reveals named layers as they scroll into view (fade, rise, un-blur), staggers
// their children, and optionally draws a scroll progress bar.
//
// It finds layers by their Framer layer name: published Framer sites render
// every named layer with a data-framer-name attribute, so list the section
// names you want animated. Nothing happens on the Framer canvas, and visitors
// with prefers-reduced-motion get the content immediately.
import { useEffect } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type ScrollMotionProps = {
    targets: string
    staggerChildren: boolean
    distance: number
    duration: number
    stagger: number
    blur: boolean
    progressBar: boolean
    progressColor: string
    progressHeight: number
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 40
 * @framerIntrinsicHeight 40
 */
export default function ScrollMotion(props: ScrollMotionProps) {
    const {
        targets = "Hero Copy, Hero Stage, Stats, Features, How It Works, Detail, Price Builder, Specification, Reviews, FAQ, Enquiry, Closing CTA",
        staggerChildren = true,
        distance = 28,
        duration = 0.9,
        stagger = 0.08,
        blur = true,
        progressBar = true,
        progressColor = "#14181D",
        progressHeight = 2,
    } = props

    const onCanvas = RenderTarget.current() === RenderTarget.canvas

    // Prepare Atelier's section links for the sellable template.
    useEffect(() => {
        if (typeof window === "undefined" || onCanvas) return
        const sections = { "Price Builder": "configure", Features: "features", Reviews: "reviews", FAQ: "faq", "How It Works": "process", "Specification Wrap": "specification", Hero: "top" }
        const assigned: HTMLElement[] = []
        for (const [name, id] of Object.entries(sections)) {
            if (document.getElementById(id)) continue
            const el = document.querySelector<HTMLElement>(`[data-framer-name="${name}"]`)
            if (el && !el.id) {
                el.id = id
                el.style.scrollMarginTop = "88px"
                assigned.push(el)
            }
        }
        return () => assigned.forEach((el) => { el.removeAttribute("id"); el.style.scrollMarginTop = "" })
    }, [onCanvas])

    useEffect(() => {
        if (typeof window === "undefined" || onCanvas) return
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

        const names = targets.split(",").map((n) => n.trim()).filter(Boolean)
        const roots = names.flatMap((name) =>
            Array.from(document.querySelectorAll<HTMLElement>(`[data-framer-name="${CSS.escape(name)}"]`))
        )

        // A section with staggering animates its direct children in sequence,
        // which reads as the section assembling itself rather than one block
        // sliding up.
        const units: { el: HTMLElement; delay: number }[] = []
        for (const root of roots) {
            const kids = staggerChildren
                ? Array.from(root.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
                : []
            if (kids.length > 1) kids.forEach((el, i) => units.push({ el, delay: i * stagger }))
            else units.push({ el: root, delay: 0 })
        }

        const hidden = `translate3d(0, ${distance}px, 0)`
        const ease = "cubic-bezier(.22,.61,.36,1)"
        if (!reduce) {
            for (const { el } of units) {
                el.style.opacity = "0"
                el.style.transform = hidden
                if (blur) el.style.filter = "blur(8px)"
                el.style.willChange = "opacity, transform, filter"
            }
        }

        const reveal = (el: HTMLElement, delay: number) => {
            el.style.transition = `opacity ${duration}s ${ease} ${delay}s, transform ${duration}s ${ease} ${delay}s, filter ${duration}s ${ease} ${delay}s`
            el.style.opacity = "1"
            el.style.transform = "none"
            el.style.filter = "none"
            window.setTimeout(() => { el.style.willChange = "auto" }, (duration + delay) * 1000 + 50)
        }

        let observer: IntersectionObserver | null = null
        if (!reduce && "IntersectionObserver" in window) {
            const delays = new Map(units.map((u) => [u.el, u.delay]))
            observer = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue
                        const el = entry.target as HTMLElement
                        reveal(el, delays.get(el) ?? 0)
                        observer?.unobserve(el)
                    }
                },
                { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
            )
            units.forEach(({ el }) => observer!.observe(el))
        }

        let bar: HTMLDivElement | null = null
        let frame = 0
        const onScroll = () => {
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => {
                if (!bar) return
                const max = document.documentElement.scrollHeight - window.innerHeight
                bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
            })
        }
        if (progressBar) {
            bar = document.createElement("div")
            bar.setAttribute("aria-hidden", "true")
            Object.assign(bar.style, {
                position: "fixed", top: "0", left: "0", right: "0", height: `${progressHeight}px`,
                background: progressColor, transformOrigin: "0 50%", transform: "scaleX(0)", zIndex: "9999",
                pointerEvents: "none",
            })
            document.body.appendChild(bar)
            window.addEventListener("scroll", onScroll, { passive: true })
            onScroll()
        }

        return () => {
            observer?.disconnect()
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", onScroll)
            bar?.remove()
            for (const { el } of units) {
                el.style.opacity = ""
                el.style.transform = ""
                el.style.filter = ""
                el.style.transition = ""
                el.style.willChange = ""
            }
        }
    }, [targets, staggerChildren, distance, duration, stagger, blur, progressBar, progressColor, progressHeight, onCanvas])

    // Invisible on the site; a small label on the canvas so it can be found.
    return (
        <div
            style={{
                position: "relative", width: "100%", height: "100%",
                display: onCanvas ? "flex" : "none", alignItems: "center", justifyContent: "center",
                fontSize: 10, color: "#6B7480", border: "1px dashed #C9CFD6", borderRadius: 6,
            }}
        >
            Motion
        </div>
    )
}

ScrollMotion.displayName = "Scroll Motion"

addPropertyControls(ScrollMotion, {
    targets: {
        type: ControlType.String,
        title: "Layer names",
        defaultValue:
            "Hero Copy, Hero Stage, Stats, Features, How It Works, Detail, Price Builder, Specification, Reviews, FAQ, Enquiry, Closing CTA",
        displayTextArea: true,
        description: "Comma-separated layer names to reveal on scroll.",
    },
    staggerChildren: { type: ControlType.Boolean, title: "Stagger", defaultValue: true },
    stagger: { type: ControlType.Number, title: "Step", defaultValue: 0.08, min: 0, max: 0.4, step: 0.01, unit: "s", hidden: (p) => !p.staggerChildren },
    distance: { type: ControlType.Number, title: "Distance", defaultValue: 28, min: 0, max: 120, unit: "px" },
    duration: { type: ControlType.Number, title: "Duration", defaultValue: 0.9, min: 0.2, max: 2, step: 0.05, unit: "s" },
    blur: { type: ControlType.Boolean, title: "Blur in", defaultValue: true },
    progressBar: { type: ControlType.Boolean, title: "Progress bar", defaultValue: true },
    progressColor: { type: ControlType.Color, title: "Bar colour", defaultValue: "#14181D", hidden: (p) => !p.progressBar },
    progressHeight: { type: ControlType.Number, title: "Bar height", defaultValue: 2, min: 1, max: 8, unit: "px", hidden: (p) => !p.progressBar },
})
