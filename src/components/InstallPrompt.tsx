import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Phone-friendly "install Roam" card. Android/Chrome uses the native prompt; iPhone gets instructions. */
export function InstallPrompt() {
  const [evt, setEvt] = useState<BIP | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone || localStorage.getItem("roam:install-dismissed")) return;
    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
    setIos(isIos);
    if (isIos) setHidden(false);
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIP);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);

  if (hidden) return null;
  const dismiss = () => {
    localStorage.setItem("roam:install-dismissed", "1");
    setHidden(true);
  };

  return (
    <div className="relative flex items-start gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4">
      <Download className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div className="flex-1 text-sm">
        <p className="font-semibold">Put Roam on your home screen</p>
        {ios ? (
          <p className="mt-1 text-muted-foreground">
            Tap <Share className="inline h-4 w-4" aria-label="Share" /> in Safari, then <b>Add to Home Screen</b>. Your trips then open like an app, even offline.
          </p>
        ) : (
          <>
            <p className="mt-1 text-muted-foreground">Opens like an app and keeps your trips working offline.</p>
            <button
              onClick={async () => {
                await evt?.prompt();
                dismiss();
              }}
              className="mt-2 rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground"
            >
              Install
            </button>
          </>
        )}
      </div>
      <button onClick={dismiss} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
