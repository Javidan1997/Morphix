// Marquee — an infinite, seamless horizontal ticker for logos, awards or claims.
// Pauses on hover, fades at both edges, and sits still for reduced motion.
import { addPropertyControls, ControlType } from "framer"

type MarqueeProps = {
    items: string[]
    speed: number
    gap: number
    color: string
    separatorColor: string
    font: React.CSSProperties
    fadeEdges: boolean
    pauseOnHover: boolean
    reverse: boolean
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 */
export default function Marquee(props: MarqueeProps) {
    const {
        items = ["Aluminium, powder-coated", "Wind-rated to 120 km/h", "Motorised louvres", "10-year warranty", "Installed in 1 day"],
        speed = 40,
        gap = 56,
        color = "#6B7480",
        separatorColor = "#C9CFD6",
        font = {},
        fadeEdges = true,
        pauseOnHover = true,
        reverse = false,
        style,
    } = props

    const list = items.length ? items : ["Add items in the properties panel"]
    // Duration scales with content, so the perceived speed stays constant
    // however many items there are.
    const seconds = Math.max(8, (list.join("").length * 9 + list.length * gap) / Math.max(5, speed))
    const id = `mq-${list.length}-${Math.round(speed)}-${reverse ? "r" : "f"}`

    const row = (hidden: boolean) => (
        <div aria-hidden={hidden || undefined} style={{ display: "flex", alignItems: "center", gap, paddingRight: gap, flexShrink: 0 }}>
            {list.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap, flexShrink: 0 }}>
                    <span
                        style={{
                            color, whiteSpace: "nowrap", fontSize: 13, fontWeight: 500,
                            letterSpacing: "0.04em", textTransform: "uppercase", ...font,
                        }}
                    >
                        {item}
                    </span>
                    <span style={{ width: 5, height: 5, borderRadius: 5, background: separatorColor, flexShrink: 0 }} />
                </div>
            ))}
        </div>
    )

    const mask = fadeEdges
        ? "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)"
        : undefined

    return (
        <div
            className={id}
            style={{ position: "relative", width: "100%", overflow: "hidden", WebkitMaskImage: mask, maskImage: mask, ...style }}
        >
            <style>{`
                @keyframes ${id} { from { transform: translate3d(0,0,0) } to { transform: translate3d(-50%,0,0) } }
                .${id} .track { animation: ${id} ${seconds}s linear infinite ${reverse ? "reverse" : "normal"}; }
                ${pauseOnHover ? `.${id}:hover .track { animation-play-state: paused; }` : ""}
                @media (prefers-reduced-motion: reduce) { .${id} .track { animation: none; } }
            `}</style>
            <div className="track" style={{ display: "flex", width: "max-content", padding: "4px 0" }}>
                {row(false)}
                {row(true)}
            </div>
        </div>
    )
}

Marquee.displayName = "Marquee"

addPropertyControls(Marquee, {
    items: {
        type: ControlType.Array,
        title: "Items",
        control: { type: ControlType.String },
        defaultValue: ["Aluminium, powder-coated", "Wind-rated to 120 km/h", "Motorised louvres", "10-year warranty", "Installed in 1 day"],
    },
    speed: { type: ControlType.Number, title: "Speed", defaultValue: 40, min: 5, max: 200 },
    gap: { type: ControlType.Number, title: "Gap", defaultValue: 56, min: 8, max: 160, unit: "px" },
    color: { type: ControlType.Color, title: "Text", defaultValue: "#6B7480" },
    separatorColor: { type: ControlType.Color, title: "Dots", defaultValue: "#C9CFD6" },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: { fontFamily: "Inter", fontSize: 13, fontWeight: 500, letterSpacing: "0.04em" },
    },
    fadeEdges: { type: ControlType.Boolean, title: "Fade edges", defaultValue: true },
    pauseOnHover: { type: ControlType.Boolean, title: "Pause on hover", defaultValue: true },
    reverse: { type: ControlType.Boolean, title: "Reverse", defaultValue: false },
})
