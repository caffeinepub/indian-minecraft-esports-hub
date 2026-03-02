export default function Footer() {
  const year = new Date().getFullYear();
  const appId = encodeURIComponent(window.location.hostname || 'imeh-minecraft-tracker');

  return (
    <footer className="bg-ink-950 border-t border-orange-500/20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/imeh-logo-orange.dim_256x256.png"
              alt="IMEH"
              className="w-7 h-7 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/generated/app-logo.dim_256x256.png';
              }}
            />
            <span className="font-display text-sm font-bold text-white">IMEH</span>
            <span className="text-white/30 text-sm">|</span>
            <span className="text-white/50 text-sm">Minecraft Stats Tracker</span>
          </div>

          {/* Copyright */}
          <div className="text-white/40 text-xs text-center">
            © {year} IMEH. All rights reserved.
          </div>

          {/* Attribution */}
          <div className="text-white/40 text-xs flex items-center gap-1">
            Built with{' '}
            <span className="text-orange-500">♥</span>
            {' '}using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-400 hover:text-orange-300 transition-colors"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
