import { Check } from 'lucide-react'

const STEPS = ['Journey Details', 'Pet Info', 'Review Request']

interface StepIndicatorProps {
  currentStep: number // 1-based
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const pct = Math.round((currentStep / STEPS.length) * 100)

  return (
    <div className="w-full max-w-2xl mx-auto mb-10">
      {/* Top row */}
      <div className="flex justify-between items-end mb-3">
        <div>
          <p className="font-bold text-lg leading-tight" style={{ color: 'var(--color-text)' }}>
            New journey request
          </p>
          <p className="text-sm" style={{ color: 'var(--color-text-sub)' }}>
            Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1]}
          </p>
        </div>
        <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
          {pct}%
        </span>
      </div>

      {/* Progress track */}
      <div
        className="relative h-2 w-full rounded-full overflow-hidden mb-3"
        style={{ background: 'var(--color-surface-raised)' }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, background: 'var(--color-primary)' }}
        />
      </div>

      {/* Step labels with dot indicators */}
      <div className="flex justify-between">
        {STEPS.map((label, i) => {
          const stepNum = i + 1
          const done = stepNum < currentStep
          const active = stepNum === currentStep
          return (
            <div key={label} className="flex flex-col items-center gap-1">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all"
                style={{
                  background: done
                    ? 'var(--color-primary)'
                    : active
                    ? 'color-mix(in srgb, var(--color-primary) 15%, transparent)'
                    : 'var(--color-surface-raised)',
                  border: active ? '2px solid var(--color-primary)' : '2px solid transparent',
                  color: done ? 'var(--color-primary-foreground)' : active ? 'var(--color-primary)' : 'var(--color-text-muted)',
                }}
              >
                {done ? <Check size={12} strokeWidth={3} /> : stepNum}
              </div>
              <span
                className="text-[11px] font-medium text-center hidden sm:block"
                style={{
                  color: active ? 'var(--color-primary)' : done ? 'var(--color-text-sub)' : 'var(--color-text-muted)',
                }}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
