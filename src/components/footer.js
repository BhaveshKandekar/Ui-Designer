import Link from "next/link"

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="font-display text-xl font-semibold">Brahmastra</p>
          <p className="mt-1 max-w-sm text-sm text-primary-foreground/70">
            Describe a component. Get five designs, ready to paste into your project.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 text-sm text-primary-foreground/80">
          <Link href="/" className="hover:text-primary-foreground">Generator</Link>
          <Link href="/how-it-works" className="hover:text-primary-foreground">How it works</Link>
          <Link href="/#faq" className="hover:text-primary-foreground">FAQ</Link>
        </nav>
      </div>
    </footer>
  )
}
