import { ChevronLeft, ChevronRight, Send } from 'lucide-react';

interface Props {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isValid: boolean;
  isSubmitting: boolean;
}

export default function FormNavigation({
  currentStep, totalSteps, onPrevious, onNext, onSubmit, isValid, isSubmitting,
}: Props) {
  const isFirst = currentStep === 1;
  const isLast = currentStep === totalSteps;
  const isReview = currentStep === totalSteps - 1;

  return (
    <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <button
          onClick={onPrevious} disabled={isFirst}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isFirst ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-50 active:scale-[0.98]'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                i + 1 === currentStep ? 'bg-blue-500 w-4' : i + 1 < currentStep ? 'bg-blue-300' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {isReview ? (
          <button
            onClick={onSubmit} disabled={!isValid || isSubmitting}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isValid && !isSubmitting
                ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-lg shadow-blue-200'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'Submitting...' : 'Submit Application'}
          </button>
        ) : isLast ? (
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
          >
            Start New Application
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-lg shadow-blue-200 transition-all"
          >
            Continue
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
