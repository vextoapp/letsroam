import { Link } from "@tanstack/react-router";
import { APP_VERSION } from "@/lib/version";
import { Compass } from "lucide-react";
import logo from "@/assets/roam-logo.png";
import { DEMO_TRIP_ID } from "@/lib/demo";

export function SiteHeader({ showMyTrips = false }: { showMyTrips?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <img src={logo} alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
          <span className="trip-heading text-2xl">Roam</span>
        </Link>
        <div className="ml-auto hidden items-center gap-5 text-sm text-muted-foreground md:flex">
          <Link to="/how-it-works" className="hover:text-foreground">How it works</Link>
          <a href="/#features" className="hover:text-foreground">Features</a>
          <Link to="/faq" className="hover:text-foreground">FAQ</Link>
          {showMyTrips && <a href="/#my-trips" className="hover:text-foreground">My trips</a>}
        </div>
        <Link to="/new" className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground md:ml-0">
          <Compass className="h-4 w-4" /> Plan a trip
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 sm:grid-cols-5">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
            <span className="trip-heading text-2xl">Roam</span>
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Group trips, planned in a minute. A <a href="https://vexto.app" target="_blank" rel="noopener" className="underline hover:text-foreground">Vexto</a> app.</p>
        </div>
        <FooterCol title="Product">
          <Link to="/new">Plan a trip</Link>
          <Link to="/t/$tripId" params={{ tripId: DEMO_TRIP_ID }}>Sample trip</Link>
          <Link to="/install">Install app</Link>
          <Link to="/settings">Settings · AI key</Link>
        </FooterCol>
        <FooterCol title="Help">
          <Link to="/how-it-works">How it works</Link>
          <Link to="/faq">FAQ</Link>
        </FooterCol>
        <FooterCol title="Vexto Apps">
          <a href="https://vexto.app" target="_blank" rel="noopener">More apps</a>
          <a href="https://tallypal.vexto.app" target="_blank" rel="noopener">TallyPal · split bills</a>
          <a href="https://basil.vexto.app" target="_blank" rel="noopener">Basil · recipes</a>
        </FooterCol>
        <FooterCol title="Legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </FooterCol>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Roam · Made by <a href="https://vexto.app" target="_blank" rel="noopener" className="underline hover:text-foreground">Vexto Apps</a> · privacy-first micro apps · v{APP_VERSION}</span>
          <span>Plans are made with AI, so double-check bookings and conditions.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">{title}</h3>
      <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground [&>a:hover]:text-foreground">{children}</div>
    </div>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12">
        <h1 className="trip-heading text-5xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Last updated {updated}</p>
        <div className="mt-8 space-y-6 text-muted-foreground [&_h2]:trip-heading [&_h2]:text-2xl [&_h2]:text-foreground">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
