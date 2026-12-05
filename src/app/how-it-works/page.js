// import { Navbar } from "@/components/navbar";
// import { Sparkles, TerminalSquare, LayoutTemplate, MousePointerClick } from "lucide-react";

// export default function HowItWorks() {
//   return (
//     <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-[#030303] relative overflow-hidden">
//       <Navbar />
//       {/* Background Gradients */}
//       <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none mix-blend-screen animate-pulse duration-[10000ms]"></div>
//       <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 dark:bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse duration-[12000ms]"></div>
//       <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
//       <div className="absolute inset-0 bg-zinc-50/50 dark:bg-[#030303]/50 pointer-events-none" style={{ maskImage: 'radial-gradient(ellipse at center, transparent 20%, black 80%)' }}></div>
      
//       <main className="flex-1 container max-w-4xl mx-auto px-4 py-16 lg:py-24 relative z-10">
//         <div className="space-y-4 mb-16 text-center">
//           <div className="inline-flex items-center rounded-full border border-zinc-200/50 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 shadow-sm">
//              <Sparkles className="w-4 h-4 mr-2 text-indigo-500 dark:text-indigo-400" />
//              Documentation
//           </div>
//           <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-zinc-900 dark:text-white">
//             How Brahmastra Works
//           </h1>
//           <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto text-lg">
//             Everything you need to know to generate stunning UI components instantly using our AI system.
//           </p>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
//           <div className="bg-white/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 backdrop-blur-xl p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
//              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-6 border border-indigo-500/20">
//                 <TerminalSquare className="w-6 h-6 text-indigo-500" />
//              </div>
//              <h3 className="text-xl font-bold mb-3 text-zinc-900 dark:text-zinc-50 tracking-tight">1. Multi-Agent AI</h3>
//              <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
//                When you enter a prompt, the system routes your request to specialized AI agents powered by Gemini. These agents concurrently generate 10 distinct design permutations focusing on layout, utility classes, and React structure.
//              </p>
//           </div>
//           <div className="bg-white/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 backdrop-blur-xl p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
//              <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-6 border border-cyan-500/20">
//                 <LayoutTemplate className="w-6 h-6 text-cyan-500" />
//              </div>
//              <h3 className="text-xl font-bold mb-3 text-zinc-900 dark:text-zinc-50 tracking-tight">2. Tailwind v4 Architecture</h3>
//              <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
//                All components are generated using Tailwind CSS directly inline. You receive both raw HTML (for instant previewing) and JSX React Code so you can drop the components right into your Next.js/React applications seamlessly.
//              </p>
//           </div>
//         </div>

//         <div className="bg-white/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 backdrop-blur-xl p-8 lg:p-12 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-10">
//            <div className="flex items-center gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
//               <MousePointerClick className="w-7 h-7 text-indigo-500" />
//               <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Best Prompting Strategies</h2>
//            </div>
           
//            <div className="space-y-8">
//              <div className="space-y-2">
//                 <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Be Specific About the Component</h4>
//                 <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">Instead of saying <span className="text-zinc-400 dark:text-zinc-500">"make a navbar"</span>, try: <br/><i className="text-zinc-900 dark:text-zinc-300 font-medium">"Create a sleek SaaS sticky navbar with a glassmorphism effect, a dark theme logo, and 'Login' alongside 'Sign Up' action buttons."</i></p>
//              </div>
//              <div className="space-y-2">
//                 <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Mention Design Aesthetics</h4>
//                 <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">You can guide the agents by specifying keywords such as <b className="text-zinc-900 dark:text-zinc-300 font-semibold">minimalist, brutalist, high-contrast, neomorphic, or vibrant gradients</b>.</p>
//              </div>
//              <div className="space-y-2">
//                 <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Include Functional Requirements</h4>
//                 <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">If you need forms or interactive states, specify them: <br/><i className="text-zinc-900 dark:text-zinc-300 font-medium">"Build a login form with floating labels, hover effects on the submit button, and a refined focus ring."</i></p>
//              </div>
//            </div>

//            <div className="mt-8 p-6 bg-zinc-100/50 dark:bg-[#030303]/80 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
//              <p className="text-sm md:text-base font-mono leading-relaxed text-zinc-600 dark:text-zinc-400">
//                <span className="font-bold uppercase tracking-widest text-xs text-zinc-500 block mb-2">Example Prompt</span>
//                <span className="text-indigo-600 dark:text-indigo-400">"A beautiful pricing section featuring 3 dark-themed cards. The middle card should be highlighted with a glowing purple 1px border. Add a badge saying 'Most Popular'."</span>
//              </p>
//            </div>
//         </div>
//       </main>
//     </div>
//   );
// }

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { TerminalSquare, LayoutTemplate, MousePointerClick, ArrowRight } from "lucide-react";

const TIPS = [
  {
    title: "Name the component and its content",
    body: "Instead of \u201cmake a navbar\u201d, try:",
    example: "\u201cA sticky SaaS navbar with a logo, four links, and Login and Sign up buttons.\u201d",
  },
  {
    title: "Mention the feel you want",
    body: "Words like minimalist, brutalist, high-contrast or playful steer the result. Each prompt is already designed in five styles, so use these to refine the mood.",
  },
  {
    title: "List the interactions",
    body: "If you need forms or interactive states, say so:",
    example: "\u201cA login form with floating labels, a hover state on the submit button and a clear focus ring.\u201d",
  },
];

export default function HowItWorks() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-5 pb-16 pt-14 md:px-8 lg:pt-24">
          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            How Brahmastra works
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary/80">
            You describe a component. Brahmastra designs it five times in different visual styles and returns code you can use.
          </p>
        </section>

        <section className="border-t">
          <div className="mx-auto grid max-w-4xl gap-px px-5 py-16 md:grid-cols-2 md:gap-12 md:px-8">
            <article>
              <TerminalSquare className="h-6 w-6" aria-hidden="true" />
              <h2 className="mt-5 font-display text-2xl font-semibold">One prompt, five designs</h2>
              <p className="mt-3 leading-relaxed text-primary/80">
                Your request is sent to an AI model once per style: glassmorphism, bento grid, minimalist, dark luxury and 3D interactive. Designs are generated one at a time, so a full set can take a minute or two.
              </p>
            </article>
            <article className="mt-10 md:mt-0">
              <LayoutTemplate className="h-6 w-6" aria-hidden="true" />
              <h2 className="mt-5 font-display text-2xl font-semibold">Code you can use</h2>
              <p className="mt-3 leading-relaxed text-primary/80">
                Every design is built with Tailwind CSS classes. You get HTML for the live preview and JSX to drop into a React or Next.js project, plus any extra CSS or JavaScript the design needs.
              </p>
            </article>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto max-w-4xl px-5 py-16 md:px-8 lg:py-20">
            <div className="flex items-center gap-3">
              <MousePointerClick className="h-6 w-6" aria-hidden="true" />
              <h2 className="font-display text-3xl font-semibold tracking-tight">Writing a good prompt</h2>
            </div>

            <ol className="mt-10 divide-y divide-primary-foreground/20 border-y border-primary-foreground/20">
              {TIPS.map((t, i) => (
                <li key={t.title} className="grid gap-4 py-7 sm:grid-cols-[3rem_1fr]">
                  <span className="font-display text-2xl text-primary-foreground/50 tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{t.title}</h3>
                    <p className="mt-2 leading-relaxed text-primary-foreground/80">{t.body}</p>
                    {t.example && (
                      <p className="mt-3 border-l-2 border-primary-foreground/40 pl-4 italic text-primary-foreground">{t.example}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10 rounded-xl border border-primary-foreground/25 p-6">
              <p className="text-sm font-semibold">Full example</p>
              <p className="mt-2 font-mono text-sm leading-relaxed text-primary-foreground/85">
                &ldquo;A pricing section with three dark cards. Highlight the middle card with a 1px purple border and add a &lsquo;Most popular&rsquo; badge.&rdquo;
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16 md:px-8 lg:py-24">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Ready to try it?</h2>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Start designing <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}