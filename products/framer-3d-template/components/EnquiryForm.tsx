// Enquiry Form — a validated quote request with name, email, phone, postcode,
// preferred visit date and message. It picks up the configuration chosen in a
// Product Studio on the same page automatically.
//
// Submits JSON to any endpoint you paste in (Formspree, Make, Zapier, n8n, your
// own API). With no endpoint set it falls back to opening the visitor's email
// app, so the template works before a backend exists.
import { useEffect, useState } from "react"
import { addPropertyControls, ControlType } from "framer"

type EnquiryFormProps = {
    demoMode: boolean
    endpoint: string
    email: string
    title: string
    subtitle: string
    buttonLabel: string
    successTitle: string
    successText: string
    accent: string
    ink: string
    muted: string
    line: string
    surface: string
    style?: React.CSSProperties
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 640
 */
export default function EnquiryForm(props: EnquiryFormProps) {
    const {
        demoMode = true,
        endpoint = "",
        email = "",
        title = "Book a free site survey",
        subtitle = "Tell us about your space. We reply within one working day with a fixed quote.",
        buttonLabel = "Send request",
        successTitle = "Thank you — we’re on it.",
        successText = "A specialist will call you within one working day to arrange your survey.",
        accent = "#14181D",
        ink = "#14181D",
        muted = "#6B7480",
        line = "#E3E7EC",
        surface = "#FFFFFF",
        style,
    } = props

    const [values, setValues] = useState({ name: "", email: "", phone: "", postcode: "", date: "", message: "" })
    const [configuration, setConfiguration] = useState("")
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "demo" | "draft">("idle")

    // Listen for a Product Studio on the page.
    useEffect(() => {
        if (typeof window === "undefined") return
        try {
            const saved = sessionStorage.getItem("atelier:configuration")
            if (saved) setConfiguration(JSON.parse(saved).summary || "")
        } catch {}
        const onConfig = (e: Event) => setConfiguration((e as CustomEvent).detail?.summary || "")
        window.addEventListener("atelier:configuration", onConfig)
        return () => window.removeEventListener("atelier:configuration", onConfig)
    }, [])

    const set = (key: keyof typeof values, value: string) => {
        setValues((old) => ({ ...old, [key]: value }))
        if (errors[key]) setErrors((old) => ({ ...old, [key]: "" }))
    }

    const submit = async (event: React.FormEvent) => {
        event.preventDefault()
        const next: Record<string, string> = {}
        if (!values.name.trim()) next.name = "Please tell us your name."
        if (!EMAIL.test(values.email.trim())) next.email = "Enter a valid email address."
        if (!values.postcode.trim()) next.postcode = "We need this to check we cover your area."
        setErrors(next)
        if (Object.keys(next).length) return

        if (demoMode) {
            setState("demo")
            return
        }

        const payload = { ...values, configuration, submittedAt: new Date().toISOString(), page: typeof location !== "undefined" ? location.href : "" }

        if (!endpoint.trim()) {
            if (!EMAIL.test(email.trim())) {
                setState("error")
                return
            }
            const body = Object.entries(payload).map(([k, v]) => `${k}: ${v}`).join("\n")
            window.location.href = `mailto:${email}?subject=${encodeURIComponent("Site survey request")}&body=${encodeURIComponent(body)}`
            setState("draft")
            return
        }

        setState("sending")
        try {
            const res = await fetch(endpoint.trim(), {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload),
            })
            setState(res.ok ? "sent" : "error")
        } catch {
            setState("error")
        }
    }

    const field: React.CSSProperties = {
        width: "100%", boxSizing: "border-box", border: `1px solid ${line}`, borderRadius: 12, padding: "13px 14px",
        font: "inherit", fontSize: 15, color: ink, background: surface, outline: "none",
    }
    const labelStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: ink }
    const err = (k: string) => errors[k] ? <span style={{ color: "#C8332F", fontWeight: 400, fontSize: 12 }}>{errors[k]}</span> : null

    if (state === "sent") {
        return (
            <div style={{ position: "relative", width: "100%", boxSizing: "border-box", padding: 40, borderRadius: 24, background: surface, border: `1px solid ${line}`, textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", ...style }}>
                <div style={{ width: 52, height: 52, margin: "0 auto 18px", borderRadius: "50%", background: accent, color: surface, display: "grid", placeItems: "center", fontSize: 24 }}>✓</div>
                <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: ink }}>{successTitle}</div>
                <p style={{ margin: "10px auto 0", maxWidth: 420, color: muted, lineHeight: 1.6 }}>{successText}</p>
            </div>
        )
    }

    return (
        <form
            id="enquiry"
            onSubmit={submit}
            noValidate
            style={{
                position: "relative", width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 16,
                padding: 32, borderRadius: 24, background: surface, border: `1px solid ${line}`,
                fontFamily: "Inter, system-ui, sans-serif", color: ink, ...style,
            }}
        >
            <div>
                <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.025em" }}>{title}</div>
                <p style={{ margin: "8px 0 0", color: muted, lineHeight: 1.6, fontSize: 15 }}>{subtitle}</p>
            </div>

            {configuration && (
                <div style={{ padding: "12px 14px", borderRadius: 12, background: surface, border: `1px solid ${line}`, fontSize: 14 }}>
                    <span style={{ color: muted }}>Your configuration: </span><strong>{configuration}</strong>
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 14 }}>
                <label style={labelStyle}>Full name<input style={field} value={values.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />{err("name")}</label>
                <label style={labelStyle}>Email<input style={field} type="email" value={values.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" aria-invalid={!!errors.email} />{err("email")}</label>
                <label style={labelStyle}>Phone <span style={{ fontWeight: 400, color: muted }}>(optional)</span><input style={field} type="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></label>
                <label style={labelStyle}>Postcode<input style={field} value={values.postcode} onChange={(e) => set("postcode", e.target.value)} autoComplete="postal-code" aria-invalid={!!errors.postcode} />{err("postcode")}</label>
            </div>
            <label style={labelStyle}>Preferred survey date <span style={{ fontWeight: 400, color: muted }}>(optional)</span><input style={field} type="date" value={values.date} onChange={(e) => set("date", e.target.value)} /></label>
            <label style={labelStyle}>About your space <span style={{ fontWeight: 400, color: muted }}>(optional)</span><textarea style={{ ...field, minHeight: 110, resize: "vertical" }} value={values.message} onChange={(e) => set("message", e.target.value)} placeholder="Terrace size, wall or freestanding, anything we should know" /></label>

            {state === "error" && <p role="alert" style={{ margin: 0, color: "#C8332F", fontSize: 14 }}>Something went wrong. Please try again or email {email}.</p>}
            {state === "demo" && <p role="status" style={{ margin: 0, fontSize: 14, color: muted }}>Demo request previewed. Nothing was sent or booked.</p>}
            {state === "draft" && <p role="status" style={{ margin: 0, fontSize: 14, color: muted }}>Complete and send the draft in your email app. This website has not sent your request.</p>}

            <button
                type="submit"
                disabled={state === "sending"}
                style={{
                    marginTop: 4, padding: "16px 22px", border: 0, borderRadius: 999, background: accent, color: surface,
                    font: "inherit", fontWeight: 600, fontSize: 15, cursor: state === "sending" ? "progress" : "pointer",
                    opacity: state === "sending" ? 0.7 : 1,
                }}
            >
                {state === "sending" ? "Sending…" : `${buttonLabel} →`}
            </button>
            <p style={{ margin: 0, fontSize: 12, color: muted, textAlign: "center" }}>{demoMode ? "Template demo — use sample details. This form does not send enquiries." : "No spam. We only use your details to arrange your survey."}</p>
        </form>
    )
}

EnquiryForm.displayName = "Enquiry Form"

addPropertyControls(EnquiryForm, {
    demoMode: { type: ControlType.Boolean, title: "Demo mode", defaultValue: true, description: "Turn off after configuring your own submission URL or email." },
    endpoint: { type: ControlType.String, title: "Submit URL", defaultValue: "", placeholder: "https://formspree.io/f/…", description: "POSTs JSON. Leave empty to open the visitor's email app." },
    email: { type: ControlType.String, title: "Email fallback", defaultValue: "", placeholder: "hello@example.com" },
    title: { type: ControlType.String, title: "Title", defaultValue: "Book a free site survey" },
    subtitle: { type: ControlType.String, title: "Subtitle", defaultValue: "Tell us about your space. We reply within one working day with a fixed quote.", displayTextArea: true },
    buttonLabel: { type: ControlType.String, title: "Button", defaultValue: "Send request" },
    successTitle: { type: ControlType.String, title: "Success title", defaultValue: "Thank you — we’re on it." },
    successText: { type: ControlType.String, title: "Success text", defaultValue: "A specialist will call you within one working day to arrange your survey.", displayTextArea: true },
    accent: { type: ControlType.Color, title: "Accent", defaultValue: "#14181D" },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#14181D" },
    muted: { type: ControlType.Color, title: "Muted", defaultValue: "#6B7480" },
    line: { type: ControlType.Color, title: "Lines", defaultValue: "#E3E7EC" },
    surface: { type: ControlType.Color, title: "Surface", defaultValue: "#FFFFFF" },
})
