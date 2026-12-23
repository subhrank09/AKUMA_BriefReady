import { ChevronRight, CheckCircle2, Clock } from "lucide-react";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const STEPS = [
  { id: "request", label: "Client Request" },
  { id: "analysis", label: "Analysis" },
  { id: "review", label: "Review & Edit" },
  { id: "share", label: "Final & Share" },
];

export default function ProgressStepper({ currentStep = 1 }) {
  return (
    <div className="stepper" aria-label="Workflow progress">
      {STEPS.map((step, index) => {
        const position = index + 1;
        const isActive = position === currentStep;
        const isCompleted = position < currentStep;
        return (
          <div
            key={step.id}
            className={cls(
              "stepper__step",
              isActive && "stepper__step--active",
              isCompleted && "stepper__step--completed"
            )}
          >
            {index < STEPS.length - 1 && (
              <div className="stepper__track" />
            )}
            <div className="stepper__marker" aria-hidden="true">
              {isCompleted ? (
                <CheckCircle2 size={16} strokeWidth={2.5} />
              ) : (
                position
              )}
            </div>
            <span className="stepper__label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export { STEPS };
