interface FibroLogoProps {
  className?: string;
}

export function FibroLogo({ className = "" }: FibroLogoProps) {
  return (
    <span 
      className={`text-2xl font-semibold text-foreground ${className}`}
      style={{ fontFamily: 'Poppins, system-ui, sans-serif' }}
    >
      Fibro <span className="text-teal-400">AI</span>
    </span>
  );
}

export function FibroLogoLink({ className = "" }: FibroLogoProps) {
  return (
    <a 
      href="/" 
      className={className}
      data-testid="link-logo"
    >
      <span 
        className="text-2xl font-semibold text-foreground"
        style={{ fontFamily: 'Poppins, system-ui, sans-serif' }}
      >
        Fibro <span className="text-teal-400">AI</span>
      </span>
    </a>
  );
}
