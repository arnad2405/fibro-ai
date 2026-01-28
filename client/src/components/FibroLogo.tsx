interface FibroLogoProps {
  className?: string;
  showIcon?: boolean;
}

function FibroIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 32 32" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path 
        d="M8 6C8 4.89543 8.89543 4 10 4H16C17.1046 4 18 4.89543 18 6V8H24C25.1046 8 26 8.89543 26 10V12C26 13.1046 25.1046 14 24 14H18V16C18 17.1046 17.1046 18 16 18H10C8.89543 18 8 17.1046 8 16V6Z" 
        fill="currentColor"
      />
      <path 
        d="M8 22C8 20.8954 8.89543 20 10 20H12C13.1046 20 14 20.8954 14 22V26C14 27.1046 13.1046 28 12 28H10C8.89543 28 8 27.1046 8 26V22Z" 
        fill="currentColor"
      />
    </svg>
  );
}

export function FibroLogo({ className = "", showIcon = true }: FibroLogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showIcon && (
        <FibroIcon className="w-7 h-7 text-teal-400" />
      )}
      <span 
        className="text-xl font-semibold text-foreground" 
        style={{ fontFamily: 'Poppins, system-ui, sans-serif' }}
      >
        Fibro<span className="text-teal-400">.ai</span>
      </span>
    </div>
  );
}

export function FibroLogoLink({ className = "", showIcon = true }: FibroLogoProps) {
  return (
    <a 
      href="/" 
      className={`flex items-center gap-2 ${className}`}
      data-testid="link-logo"
    >
      {showIcon && (
        <FibroIcon className="w-7 h-7 text-teal-400" />
      )}
      <span 
        className="text-xl font-semibold text-foreground" 
        style={{ fontFamily: 'Poppins, system-ui, sans-serif' }}
      >
        Fibro<span className="text-teal-400">.ai</span>
      </span>
    </a>
  );
}
