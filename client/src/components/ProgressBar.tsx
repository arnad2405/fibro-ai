import { Check } from "lucide-react";

interface ProgressBarProps {
  currentStep: number;
  steps: string[];
}

export function ProgressBar({ currentStep, steps }: ProgressBarProps) {
  return (
    <div className="w-full max-w-3xl mx-auto py-6 px-6" data-testid="progress-bar">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300
                      ${isCompleted ? "bg-teal-500 text-white shadow-md" : ""}
                      ${isCurrent ? "bg-teal-500 text-white shadow-lg ring-4 ring-teal-100 dark:ring-teal-900/50" : ""}
                      ${!isCompleted && !isCurrent ? "bg-muted text-muted-foreground border-2 border-border" : ""}
                    `}
                    data-testid={`progress-step-${index}`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" strokeWidth={3} /> : index + 1}
                  </div>
                  {isCurrent && (
                    <div className="absolute inset-0 rounded-full bg-teal-400/20 animate-ping" />
                  )}
                </div>
                <span className={`
                  text-xs font-medium hidden sm:block transition-colors
                  ${isCurrent ? "text-teal-600 dark:text-teal-400 font-semibold" : ""}
                  ${isCompleted ? "text-foreground" : ""}
                  ${!isCompleted && !isCurrent ? "text-muted-foreground" : ""}
                `}>
                  {step}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 mx-3 sm:mx-6 relative">
                  <div className="h-1 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full transition-all duration-500 ${
                        index < currentStep ? "w-full" : "w-0"
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
