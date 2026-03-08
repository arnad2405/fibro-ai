export function Footer() {
  return (
    <footer className="py-4 px-6 border-t border-white/[0.06] bg-slate-900 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs text-muted-foreground text-center" data-testid="text-footer-disclaimer">
          For educational purposes only. Not tax or legal advice.
        </p>
      </div>
    </footer>
  );
}
