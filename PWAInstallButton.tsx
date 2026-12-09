import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Laptop, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isEmbedded, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
      : 'inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClasses}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        {isIOS ? 'Install on iPhone / iPad' : 'Install App'}
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-install-dialog-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {isIOS ? 'Install PRISM on iPhone / iPad' : isAndroid ? 'Install PRISM on Android' : 'Install PRISM on Your Laptop / Computer'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Run PRISM in its own desktop or home-screen window with offline access to saved Career Reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Smartphone className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  Safari on iOS / iPadOS
                </div>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  <li>
                    Tap the <strong className="font-semibold text-slate-900">Share</strong> button in Safari&apos;s toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="font-semibold text-slate-900">Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong className="font-semibold text-slate-900">Add</strong> to save PRISM as a standalone app.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {isEmbedded && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4 space-y-3">
                    <p className="text-xs leading-relaxed text-slate-700">
                      Browsers disable one-click app installation inside embedded previews. Open PRISM in its own browser tab first:
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={currentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Open in Browser Tab
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                      >
                        {copiedUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            Copied URL
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy URL
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {isAndroid ? (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Smartphone className="h-4 w-4 text-blue-600" />Android · Chrome</div>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700">
                      <li>Open the published PRISM link in Chrome, not inside a chat app.</li>
                      <li>Tap the three-dot menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                      <li>Confirm <strong>Install</strong> or <strong>Add</strong>. Launch PRISM from its home-screen icon.</li>
                    </ol>
                    <p className="text-xs text-slate-600">This installs PRISM as a standalone home-screen app. Runs directly with zero API keys required.</p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                        <Laptop className="h-4 w-4 text-blue-600" aria-hidden="true" />
                        Chrome or Microsoft Edge (Windows / macOS / Linux)
                      </div>
                      <ol className="list-decimal pl-5 space-y-1 text-xs leading-relaxed text-slate-700">
                        <li>
                          Click the <strong className="font-semibold text-slate-900">Install PRISM</strong> icon in the right side of the address bar (or open the browser menu &rarr; <strong className="font-semibold text-slate-900">Cast, save, and share</strong> / <strong className="font-semibold text-slate-900">Apps</strong> &rarr; <strong className="font-semibold text-slate-900">Install page as app</strong>).
                        </li>
                        <li>
                          Click <strong className="font-semibold text-slate-900">Install</strong> to launch PRISM in its own desktop window from your Desktop, Start menu, or Applications folder.
                        </li>
                      </ol>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-900">
                        Safari on macOS
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700">
                        Choose <strong className="font-semibold text-slate-900">File &rarr; Add to Dock</strong> in the macOS menu bar.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg border border-slate-200 bg-slate-100 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
