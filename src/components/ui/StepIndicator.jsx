import { clsx } from 'clsx';

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="flex items-center w-full justify-between mb-8 relative">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-surface-hover -z-10 rounded"></div>
      
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        
        return (
          <div key={index} className="flex flex-col items-center gap-2">
            <div className={clsx(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors",
              isCompleted ? "bg-sage border-sage text-white" : 
              isActive ? "bg-surface border-sage text-sage" : 
              "bg-surface border-slate text-slate"
            )}>
              {isCompleted ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                index + 1
              )}
            </div>
            <span className={clsx(
              "text-xs font-medium",
              (isCompleted || isActive) ? "text-ink" : "text-slate"
            )}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
