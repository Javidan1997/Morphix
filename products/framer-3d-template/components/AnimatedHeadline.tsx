// Animated Headline — a hero heading that rises in word by word behind a mask.
// Font size is fluid (clamp between Min and Max size) so one heading works from
// phone to desktop; Framer text styles cannot express clamp(), code can.
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type AnimatedHeadlineProps = {
    text: string
    color: string
    font: React.CSSProperties
    minSize: number
    maxSize: number
    align: "left" | "center"
    stagger: number
    duration: number
    tag: "h1" | "h2"
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 560
 */
export default function AnimatedHeadline(props: AnimatedHeadlineProps) {
    const {
        text = "Shade, built to your measure.",
        color = "#14181D",
        font = {},
        minSize = 40,
        maxSize = 76,
        align = "left",
        stagger = 0.06,
        duration = 0.9,
        tag = "h1",
        style,
    } = props

    const ref = useRef<HTMLHeadingElement>(null)
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    // Server and canvas render the finished state, so layout and SEO never see
    // an empty heading.
    const [shown, setShown] = useState(true)

    useEffect(() => {
        if (typeof window === "undefined" || onCanvas) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const el = ref.current
        if (!el) return
        setShown(false)
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return
                observer.disconnect()
                requestAnimationFrame(() => setShown(true))
            },
            { threshold: 0.2 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [text, onCanvas])

    const Tag = tag
    const words = text.split(/\s+/).filter(Boolean)

    return (
        <Tag
            ref={ref}
            aria-label={text}
            style={{
                position: "relative",
                margin: 0,
                width: "100%",
                color,
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
                ...font,
                fontSize: `clamp(${minSize}px, 6vw, ${maxSize}px)`,
                textAlign: align,
                ...style,
            }}
        >
            {words.map((word, i) => (
                <span
                    key={`${word}-${i}`}
                    aria-hidden="true"
                    style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.08em" }}
                >
                    <span
                        style={{
                            display: "inline-block",
                            transform: shown ? "translateY(0)" : "translateY(110%)",
                            opacity: shown ? 1 : 0,
                            transition: `transform ${duration}s cubic-bezier(.22,.61,.36,1) ${i * stagger}s, opacity ${duration}s ease ${i * stagger}s`,
                        }}
                    >
                        {word}
                        {i < words.length - 1 ? " " : ""}
                    </span>
                </span>
            ))}
        </Tag>
    )
}

AnimatedHeadline.displayName = "Animated Headline"

addPropertyControls(AnimatedHeadline, {
    text: { type: ControlType.String, title: "Text", defaultValue: "Shade, built to your measure.", displayTextArea: true },
    tag: { type: ControlType.Enum, title: "Tag", defaultValue: "h1", options: ["h1", "h2"], displaySegmentedControl: true },
    color: { type: ControlType.Color, title: "Colour", defaultValue: "#14181D" },
    font: {
        type: ControlType.Font,
        title: "Font",
        controls: "extended",
        defaultFontType: "sans-serif",
        defaultValue: { fontFamily: "Inter", fontWeight: 700, letterSpacing: "-0.035em", lineHeight: "1.02em" },
    },
    minSize: { type: ControlType.Number, title: "Min size", defaultValue: 40, min: 20, max: 80, unit: "px" },
    maxSize: { type: ControlType.Number, title: "Max size", defaultValue: 76, min: 32, max: 140, unit: "px" },
    align: { type: ControlType.Enum, title: "Align", defaultValue: "left", options: ["left", "center"], displaySegmentedControl: true },
    stagger: { type: ControlType.Number, title: "Stagger", defaultValue: 0.06, min: 0, max: 0.3, step: 0.01, unit: "s" },
    duration: { type: ControlType.Number, title: "Duration", defaultValue: 0.9, min: 0.2, max: 2, step: 0.05, unit: "s" },
})
