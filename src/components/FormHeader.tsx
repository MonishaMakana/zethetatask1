import { Check, Lock, Clock } from 'lucide-react';
import { STEPS, type LoanType } from '../lib/types';

interface Props {
  currentStep: number;
  loanType: LoanType | '';
  savedAt: string | null;
  isSaving: boolean;
}

export default function FormHeader({ currentStep, savedAt, isSaving }: Props) {
  const totalSteps = STEPS.length;

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">LE</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">LoanEasy</h1>
              <p className="text-xs text-slate-500">Smart Loan Application</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-slate-500">
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Secure</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {isSaving ? (
                <span className="text-blue-500">Saving...</span>
              ) : savedAt ? (
                <span className="hidden sm:inline">Saved {savedAt}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-600">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-xs font-medium text-blue-600">
              {Math.round((currentStep / totalSteps) * 100)}% Complete
            </span>
          </div>
          <div className="flex gap-1">
            {STEPS.map((step) => {
              const isComplete = step.id < currentStep;
              const isCurrent = step.id === currentStep;
              return (
                <div
                  key={step.id}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                    isComplete ? 'bg-blue-500' : isCurrent ? 'bg-blue-500' : 'bg-slate-200'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-between pb-4 -mt-1">
          {STEPS.map((step) => {
            const isComplete = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            return (
              <div key={step.id} className="flex flex-col items-center" style={{ width: `${100 / STEPS.length}%` }}>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    isComplete ? 'bg-blue-500 text-white'
                      : isCurrent ? 'bg-blue-500 text-white ring-4 ring-blue-100'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isComplete ? <Check className="w-3.5 h-3.5" /> : step.id}
                </div>
                <span
                  className={`mt-1 text-[10px] text-center leading-tight ${
                    isCurrent ? 'text-blue-600 font-medium' : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
