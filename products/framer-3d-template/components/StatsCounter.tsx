// Stats Counter — a row of figures that count up when scrolled into view.
// Wraps to two columns, then one, as the container narrows.
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Stat = { value: number; prefix: string; suffix: string; label: string; decimals: number }
type StatsCounterProps = {
    stats: Stat[]
    duration: number
    valueColor: string
    labelColor: string
    dividerColor: string
    valueFont: React.CSSProperties
    labelFont: React.CSSProperties
    style?: React.CSSProperties
}

const DEFAULT_STATS: Stat[] = [
    { value: 1200, prefix: "", suffix: "+", label: "Pergolas installed", decimals: 0 },
    { value: 4.9, prefix: "", suffix: "/5", label: "Average rating", decimals: 1 },
    { value: 1, prefix: "", suffix: " day", label: "Typical install", decimals: 0 },
    { value: 10, prefix: "", suffix: " yr", label: "Frame warranty", decimals: 0 },
]

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1120
 */
export default function StatsCounter(props: StatsCounterProps) {
    const {
        stats = DEFAULT_STATS,
        duration = 1.6,
        valueColor = "#14181D",
        labelColor = "#6B7480",
        dividerColor = "#E3E7EC",
        valueFont = {},
        labelFont = {},
        style,
    } = props

    const ref = useRef<HTMLDivElement>(null)
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    // Final values by default: the server, the canvas and reduced-motion
    // visitors all see real numbers, never zeros.
    const [progress, setProgress] = useState(1)

    useEffect(() => {
        if (typeof window === "undefined" || onCanvas) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const el = ref.current
        if (!el) return
        setProgress(0)
        let frame = 0
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return
                observer.disconnect()
                const start = performance.now()
                const tick = (now: number) => {
                    const t = Math.min(1, (now - start) / (duration * 1000))
                    setProgress(easeOut(t))
                    if (t < 1) frame = requestAnimationFrame(tick)
                }
                frame = requestAnimationFrame(tick)
            },
            { threshold: 0.35 }
        )
        observer.observe(el)
        return () => { observer.disconnect(); cancelAnimationFrame(frame) }
    }, [duration, onCanvas, stats.length])

    return (
        <div
            ref={ref}
            style={{
                position: "relative", width: "100%", display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", ...style,
            }}
        >
            {stats.map((stat, i) => {
                const shown = (stat.value * progress).toFixed(stat.decimals)
                const formatted = Number(shown).toLocaleString(undefined, {
                    minimumFractionDigits: stat.decimals, maximumFractionDigits: stat.decimals,
                })
                return (
                    <div
                        key={i}
                        style={{
                            padding: "8px 28px", borderLeft: i === 0 ? "none" : `1px solid ${dividerColor}`,
                            display: "flex", flexDirection: "column", gap: 6,
                        }}
                    >
                        <span
                            style={{
                                color: valueColor, fontSize: 48, fontWeight: 700, letterSpacing: "-0.04em",
                                lineHeight: 1, fontVariantNumeric: "tabular-nums", ...valueFont,
                            }}
                        >
                            {stat.prefix}{formatted}{stat.suffix}
                        </span>
                        <span style={{ color: labelColor, fontSize: 14, lineHeight: 1.5, ...labelFont }}>{stat.label}</span>
                    </div>
                )
            })}
        </div>
    )
}

StatsCounter.displayName = "Stats Counter"

addPropertyControls(StatsCounter, {
    stats: {
        type: ControlType.Array,
        title: "Stats",
        defaultValue: DEFAULT_STATS,
        control: {
            type: ControlType.Object,
            controls: {
                value: { type: ControlType.Number, title: "Value", defaultValue: 100, step: 0.1 },
                decimals: { type: ControlType.Number, title: "Decimals", defaultValue: 0, min: 0, max: 2, step: 1 },
                prefix: { type: ControlType.String, title: "Prefix", defaultValue: "" },
                suffix: { type: ControlType.String, title: "Suffix", defaultValue: "+" },
                label: { type: ControlType.String, title: "Label", defaultValue: "Label" },
            },
        },
    },
    duration: { type: ControlType.Number, title: "Duration", defaultValue: 1.6, min: 0.3, max: 4, step: 0.1, unit: "s" },
    valueColor: { type: ControlType.Color, title: "Value", defaultValue: "#14181D" },
    labelColor: { type: ControlType.Color, title: "Label", defaultValue: "#6B7480" },
    dividerColor: { type: ControlType.Color, title: "Divider", defaultValue: "#E3E7EC" },
    valueFont: {
        type: ControlType.Font, title: "Value font", controls: "extended", defaultFontType: "sans-serif",
        defaultValue: { fontFamily: "Inter", fontSize: 48, fontWeight: 700, letterSpacing: "-0.04em" },
    },
    labelFont: {
        type: ControlType.Font, title: "Label font", controls: "extended", defaultFontType: "sans-serif",
        defaultValue: { fontFamily: "Inter", fontSize: 14, fontWeight: 400 },
    },
})
