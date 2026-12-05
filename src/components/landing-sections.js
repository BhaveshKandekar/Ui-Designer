import Link from "next/link"
import { Plus, Code2, Eye, Download, Layers } from "lucide-react"

/* The hero visual: a mock of the generator output, with the one accent glow. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="hero-glow absolute -inset-6 rounded-[2rem] bg-accent/40 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary text-primary-foreground shadow-xl">
        <div className="flex items-center gap-2 border-b border-primary-foreground/15 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary-foreground/30" />
          <span className="ml-3 text-xs text-primary-foreground/60">pricing-section.jsx</span>
        </div>
        <div className="grid sm:grid-cols-[1.1fr_1fr]">
          <pre className="overflow-hidden p-5 font-mono text-[11px] leading-relaxed text-primary-foreground/75" aria-hidden="true">{`<section className="grid">
  <Tier name="Starter"
        price="$0" />
  <Tier name="Studio"
        price="$24"
        featured />
  <Tier name="Team"
        price="$68" />
</section>`}</pre>
          <div className="border-t border-primary-foreground/15 bg-background p-5 text-primary sm:border-l sm:border-t-0" aria-hidden="true">
            <p className="text-xs text-primary/60">Preview</p>
            <div className="mt-3 space-y-2">
              <div className="rounded-lg border border-primary/15 p-3">
                <p className="text-xs">Starter</p>
                <p className="font-display text-xl font-semibold">$0</p>
              </div>
              <div className="rounded-lg bg-primary p-3 text-primary-foreground">
                <p className="text-xs">Studio</p>
                <p className="font-display text-xl font-semibold">$24</p>
              </div>
              <div className="rounded-lg border border-primary/15 p-3">
                <p className="text-xs">Team</p>
                <p className="font-display text-xl font-semibold">$68</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const STYLES = [
  { name: "Glassmorphism", text: "Layered translucent surfaces with soft depth, for dashboards and hero sections." },
  { name: "Bento grid", text: "Asymmetric blocks with one clear focal point, for feature overviews." },
  { name: "Minimalist", text: "Type and whitespace do the work. Calm, precise, easy to scan." },
  { name: "Dark luxury", text: "Deep tones, restrained contrast and one confident accent." },
  { name: "3D interactive", text: "Perspective and hover motion built from plain CSS, no extra libraries." },
]

export function StylesSection() {
  return (
    <section className="border-t">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1fr_1.4fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Five directions for every request
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-primary/75">
            Each prompt is designed five times, once per visual style. The functionality stays
            the same, so you compare design, not features.
          </p>
        </div>
        <ul className="divide-y border-y">
          {STYLES.map((s, i) => (
            <li key={s.name} className="group flex gap-6 py-6 transition-colors hover:bg-primary/[0.03] sm:px-3">
              <span className="font-display text-2xl text-primary/40 tabular-nums">{i + 1}</span>
              <div>
                <h3 className="font-display text-xl font-semibold">{s.name}</h3>
                <p className="mt-1 max-w-lg text-sm leading-relaxed text-primary/75">{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const OUTPUTS = [
  { icon: Eye, title: "Live preview", text: "See each design rendered in an isolated frame before you decide." },
  { icon: Code2, title: "React and HTML", text: "Get JSX and plain HTML with Tailwind classes, plus CSS and JS when needed." },
  { icon: Layers, title: "Editable in place", text: "Change any line in the built-in editor and the preview updates." },
  { icon: Download, title: "One-click export", text: "Download a self-contained HTML file you can open anywhere." },
]

export function OutputsSection() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-28">
        <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight md:text-4xl">
          From prompt to usable code
        </h2>
        <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {OUTPUTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="border-t border-primary-foreground/25 pt-5">
              <Icon className="h-5 w-5" aria-hidden="true" />
              <dt className="mt-4 font-semibold">{title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const FAQS = [
  { q: "What can I generate?", a: "Any single UI component or section: pricing tables, navbars, login forms, dashboards, product cards and more. Describe it in plain language and mention the content and behavior you need." },
  { q: "How long does generation take?", a: "Five designs are created one after another, so a full set can take a minute or two. Results for a repeated prompt are served from memory while the server stays running." },
  { q: "What do I get back?", a: "For each design: React JSX, standalone HTML that works with the Tailwind CDN, and any extra CSS or JavaScript. You can edit the code and export the HTML." },
  { q: "Can I use the code in my project?", a: "Yes. The JSX is standalone and uses Tailwind classes, so it fits a React or Next.js project with Tailwind. Review generated code before shipping it, as you would with any code you did not write." },
  { q: "Why did my request fail?", a: "Most failures come from the AI service being rate-limited or returning malformed output. Wait a moment and try again, or shorten the prompt." },
]

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-16 border-t">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1fr_1.4fr] lg:py-28">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Questions, answered
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-primary/75">
            Need a hand writing a prompt? Read{" "}
            <Link href="/how-it-works" className="font-medium text-primary underline underline-offset-4">
              how it works
            </Link>
            .
          </p>
        </div>
        <div className="divide-y border-y">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-6 font-medium">
                {q}
                <Plus className="faq-icon h-5 w-5 shrink-0 transition-transform duration-200" aria-hidden="true" />
              </summary>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary/75">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}