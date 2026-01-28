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
        d="M6 8C6 5.79086 7.79086 4 10 4H22C24.2091 4 26 5.79086 26 8C26 10.2091 24.2091 12 22 12H14V14H20C22.2091 14 24 15.7909 24 18C24 20.2091 22.2091 22 20 22H14V26C14 28.2091 12.2091 30 10 30C7.79086 30 6 28.2091 6 26V8Z" 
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
