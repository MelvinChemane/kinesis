'use client';

import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepperProps {
  steps: string[];
  currentStep: number;
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, stepIdx) => {
         const isComplete = stepIdx < currentStep;
         const isCurrent = stepIdx === currentStep;

         return (
            <li key={step} className={cn('relative', stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : '')}>
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                {stepIdx !== steps.length - 1 && (
                  <div className="h-0.5 w-full bg-border" />
                )}
              </div>
              <a href="#" className={cn(
                'relative flex h-8 w-8 items-center justify-center rounded-full',
                isComplete && 'bg-primary hover:bg-blue-800',
                isCurrent && 'bg-primary-light text-primary ring-2 ring-primary ring-offset-2',
                !isComplete && !isCurrent && 'bg-border text-content-subtle'
              )}>
                {isComplete ? (
                  <Check className="h-5 w-5 text-white" aria-hidden="true" />
                ) : isCurrent ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full bg-gray-300" aria-hidden="true" />
                )}
              </a>
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-medium text-content-subtle whitespace-nowrap">
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
