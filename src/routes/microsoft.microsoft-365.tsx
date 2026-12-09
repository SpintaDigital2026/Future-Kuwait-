import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  Download,
  Gauge,
  KeyRound,
  Layers,
  PiggyBank,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import futureLogo from "@/assets/future-logo.png.asset.json";
import { CONTACT_EMAIL } from "@/lib/contact";
import { submitContactEnquiry } from "@/lib/contact.functions";

const GUIDE_TITLE = "The Microsoft 365 Playbook";
const GUIDE_URL: string | null = null;

export const Route = createFileRoute("/microsoft/microsoft-365")({
  head: () => ({
    meta: [
      { title: `${GUIDE_TITLE} — Free Guide for UK Businesses | FCC` },
      {
        name: "description",
        content:
          "Free handbook for UK IT and operations leaders: cut Microsoft 365 licence waste, secure your tenant and roll out Copilot with confidence.",
      },
      { property: "og:title", content: `${GUIDE_TITLE} — Free Guide for UK Businesses` },
      {
        property: "og:description",
        content:
          "Cut licence waste, secure your tenant and roll out Copilot with confidence. Download the free FCC handbook.",
      },
    ],
  }),
  component: Microsoft365Page,
});

const CHALLENGES = [
  {
    icon: PiggyBank,
    title: "Stop paying for licences you don't use",
    body: "Find unused seats and over-specified plans, and match every user to the right Business or Enterprise licence.",
  },
  {
    icon: ShieldCheck,
    title: "Close the security gaps in your tenant",
    body: "Spot weak identity settings, unmanaged devices and over-shared files before they become an incident.",
  },
  {
    icon: Sparkles,
    title: "Roll out Copilot with confidence",
    body: "Get your data, permissions and people ready so Copilot delivers value from day one, not risk.",
  },
];

const INSIDE = [
  {
    icon: Gauge,
    title: "The Microsoft 365 Maturity Model",
    body: "Assess where your organisation stands today across collaboration, security and automation, and map a phased path forward.",
  },
  {
    icon: KeyRound,
    title: "Security & Compliance Checklist",
    body: "A practical checklist for Entra ID, Intune, Defender and Purview, aligned with UK GDPR and Cyber Essentials.",
  },
  {
    icon: Layers,
    title: "Licensing & ROI Business Case",
    body: "Templates, metrics and talking points to rationalise licences and win board approval for your next Microsoft 365 investment.",
  },
];

const PRODUCT_LOGOS = [
  { src: "/partners/azure/logo.png", alt: "Microsoft Azure" },
  { src: "/partners/microsoft-security/logo.png", alt: "Microsoft Security" },
  { src: "/partners/power-bi/logo.png?v=3", alt: "Power BI" },
  { src: "/partners/power-apps/logo.png", alt: "Power Apps" },
  { src: "/partners/d365-crm/logo.png", alt: "Dynamics 365" },
];

const ROLES = [
  "IT Director / Head of IT",
  "CIO / CTO",
  "IT Manager",
  "Operations Leader",
  "Finance Leader",
  "Other",
];

function Microsoft365Page() {
  return (
    <div className="bg-background text-ink">
      <Header />
      <Hero />
      <TrustStrip />
      <Inside />
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-hairline bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 py-4">
        <Link to="/" aria-label="Future Communications Company home">
          <img src={futureLogo.url} alt="Future" width={140} height={36} className="h-8 w-auto" />
        </Link>
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-ink-soft">
          Microsoft Solutions Partner
        </span>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[700px] w-[700px] rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--brand) 60%, transparent), transparent 70%)",
          filter: "blur(20px)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at top, black 40%, transparent 80%)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 pt-12 pb-16 sm:pt-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-brand-tint/40 bg-brand/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-brand-tint">
                Free B2B handbook
              </span>
              <span className="text-sm text-white/70">New release for UK businesses</span>
            </div>
            <h1 className="mt-8 font-sans text-[2.2rem] sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]">
              Get more from <span className="italic text-brand-tint">Microsoft 365</span>
            </h1>
            <p className="mt-6 text-lg text-white/75 max-w-xl leading-relaxed">
              The practical handbook for UK IT directors and operations leaders to cut licence
              waste, harden security and prepare for Copilot — without disrupting the business.
            </p>

            <h2 className="mt-10 font-sans text-lg font-semibold">
              Overcome today's Microsoft 365 challenges:
            </h2>
            <ul className="mt-5 space-y-5 max-w-xl">
              {CHALLENGES.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/30 text-brand-tint">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold">{title}</h3>
                    <p className="mt-1 text-white/70 leading-relaxed">{body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3">
                {["IT", "OP", "CX", "FN"].map((initials, i) => (
                  <span
                    key={initials}
                    className="inline-flex size-10 items-center justify-center rounded-full border-2 border-ink text-xs font-semibold text-white"
                    style={{ background: `color-mix(in oklab, var(--brand) ${90 - i * 15}%, white)` }}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-sm text-white/70">
                Written by FCC's certified Microsoft 365 consultants
              </p>
            </div>
          </div>

          <div id="get-guide" className="lg:col-span-5 scroll-mt-8">
            <div className="rounded-[24px] bg-white text-ink shadow-elevated overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-brand via-brand-tint to-brand-deep" />
              <div className="p-6 sm:p-8">
                <GuideForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BookMockup({ size = "sm", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  const large = size === "lg";
  return (
    <div className={`relative ${className}`} aria-hidden>
      <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-r-md rounded-l-sm bg-brand-deep/40" />
      <div
        className={`relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-r-md rounded-l-sm bg-gradient-to-br from-brand via-brand-deep to-[#160D24] shadow-elevated ${large ? "p-7" : "p-3"}`}
      >
        <div className={`absolute inset-y-0 left-0 bg-black/25 ${large ? "w-3" : "w-1.5"}`} />
        <span
          className={`font-mono uppercase tracking-[0.2em] text-white/70 ${large ? "text-[10px]" : "text-[6px]"}`}
        >
          FCC handbook
        </span>
        <div>
          {large && (
            <div className="mb-3 inline-flex size-10 items-center justify-center rounded-lg bg-white/15 text-white">
              <Layers className="h-5 w-5" />
            </div>
          )}
          <div
            className={`font-sans font-semibold leading-tight text-white ${large ? "text-2xl" : "text-[9px]"}`}
          >
            The Microsoft 365 Playbook
          </div>
          {large && (
            <div className="mt-2 text-sm text-white/70">For UK IT &amp; operations leaders</div>
          )}
          <div className={`rounded bg-white/70 ${large ? "mt-4 h-1 w-10" : "mt-1.5 h-0.5 w-6"}`} />
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const fieldClass =
  "w-full rounded-xl border border-hairline bg-muted/40 px-4 py-3 text-base text-ink outline-none transition-colors focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20";

function GuideForm() {
  const submit = useServerFn(submitContactEnquiry);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const role = String(data.get("role") || "");
    setStatus("sending");
    setError("");
    try {
      const result = await submit({
        data: {
          kind: "message",
          name: String(data.get("name") || ""),
          email: String(data.get("email") || ""),
          company: String(data.get("company") || ""),
          topic: `Guide download — ${GUIDE_TITLE}`,
          message: [`Downloaded: ${GUIDE_TITLE}`, `Job role: ${role}`].join("\n"),
        },
      });
      if (!result.emailed) {
        throw new Error(`Your request could not be emailed to ${CONTACT_EMAIL}.`);
      }
      setStatus("sent");
      if (GUIDE_URL) window.open(GUIDE_URL, "_blank", "noopener");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "sent") {
    return (
      <div className="py-6 text-center">
        <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-brand-wash text-brand">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-sans text-2xl font-semibold tracking-tight text-ink">
          {GUIDE_URL ? "Thank you! Your handbook is ready." : "Thank you! Your request is in."}
        </h2>
        <p className="mt-3 text-ink-soft leading-relaxed">
          {GUIDE_URL
            ? "Your download should start in a new tab."
            : "Our team will email your copy of the handbook to the address you entered shortly."}
        </p>
        {GUIDE_URL && (
          <a
            href={GUIDE_URL}
            target="_blank"
            rel="noopener"
            className="btn-expert mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-medium text-white shadow-soft"
          >
            <Download className="h-4 w-4" /> Click here to download
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="flex items-center gap-4">
        <BookMockup className="w-16 shrink-0 -rotate-3" />
        <div>
          <h2 className="font-sans text-2xl font-semibold tracking-tight text-ink">Get your free copy</h2>
          <p className="mt-1 text-sm text-ink-soft">No cost, no obligation.</p>
        </div>
      </div>
      <Field label="Full name *">
        <input name="name" required maxLength={120} autoComplete="name" className={fieldClass} placeholder="Jane Smith" />
      </Field>
      <Field label="Work email *">
        <input name="email" type="email" required maxLength={160} autoComplete="email" className={fieldClass} placeholder="jane@company.co.uk" />
      </Field>
      <Field label="Company name *">
        <input name="company" required maxLength={160} autoComplete="organization" className={fieldClass} placeholder="Company Ltd" />
      </Field>
      <Field label="Job role *">
        <select name="role" required defaultValue="" className={fieldClass}>
          <option value="" disabled>
            Select your role...
          </option>
          {ROLES.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </select>
      </Field>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="btn-expert mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-medium text-white shadow-soft disabled:opacity-60"
      >
        <Download className="h-4 w-4" />
        {status === "sending" ? "Sending…" : "Download Handbook Now"}
      </button>
      <p className="text-xs leading-relaxed text-ink-soft">
        By submitting this form, you agree to receive communications from FCC about Microsoft
        solutions. You can unsubscribe at any time.
      </p>
    </form>
  );
}

function TrustStrip() {
  return (
    <section className="border-b border-hairline bg-white py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
          Delivering across the Microsoft cloud
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {PRODUCT_LOGOS.map((logo) => (
            <img
              key={logo.alt}
              src={logo.src}
              alt={logo.alt}
              loading="lazy"
              className="h-8 w-auto object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Inside() {
  return (
    <section className="bg-brand-wash py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-4 flex justify-center">
            <BookMockup size="lg" className="w-52 sm:w-60 rotate-[-4deg]" />
          </div>
          <div className="lg:col-span-8">
            <span className="section-kicker text-brand">What's inside</span>
            <h2 className="mt-4 font-sans text-3xl md:text-4xl font-semibold tracking-tight text-ink">
              What's inside the <span className="italic text-brand">handbook</span>?
            </h2>
            <p className="mt-4 text-lg text-ink-soft max-w-2xl leading-relaxed">
              We distilled lessons from real Microsoft 365 deployments into actionable strategies
              for modernising how your organisation works.
            </p>
            <div className="mt-10 grid md:grid-cols-3 gap-5">
              {INSIDE.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-2xl bg-white border border-ink/10 p-6">
                  <div className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-wash text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-sans text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm text-ink-soft leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
            <a
              href="#get-guide"
              className="btn-expert mt-10 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-medium text-white shadow-soft"
            >
              <Download className="h-4 w-4" /> Get your free copy
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-t border-hairline">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <img src={futureLogo.url} alt="Future" width={120} height={30} className="h-7 w-auto" />
        <nav className="flex flex-wrap gap-6 text-sm text-ink-soft">
          <Link to="/" className="hover:text-ink transition-colors">Home</Link>
          <Link to="/about" className="hover:text-ink transition-colors">About</Link>
          <Link to="/contact" className="hover:text-ink transition-colors">Contact</Link>
        </nav>
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-6 text-xs text-ink-soft space-y-1">
          <p>© {new Date().getFullYear()} Future Communications Company UK. All rights reserved.</p>
          <p>This handbook is provided for informational purposes only and does not constitute professional advice.</p>
        </div>
      </div>
    </footer>
  );
}
