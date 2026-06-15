import { Home, User, Building2, ArrowRight } from 'lucide-react';
import type { LoanType } from '../../lib/types';
import { LOAN_TYPE_CONFIG } from '../../lib/types';

interface Props {
  value: LoanType | '';
  onChange: (type: LoanType) => void;
  error?: string;
}

const icons = { personal: User, home: Home, business: Building2 };
const gradients = {
  personal: 'from-amber-500 to-orange-500',
  home: 'from-emerald-500 to-teal-500',
  business: 'from-blue-500 to-indigo-500',
};

export default function Step1LoanType({ value, onChange, error }: Props) {
  return (
    <div className="step-enter space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900">What type of loan do you need?</h2>
        <p className="text-slate-500 mt-2">Select a category to get started with your application</p>
      </div>

      <div className="grid gap-4 max-w-lg mx-auto">
        {(Object.entries(LOAN_TYPE_CONFIG) as [LoanType, typeof LOAN_TYPE_CONFIG[LoanType]][]).map(
          ([type, config]) => {
            const Icon = icons[type];
            const isSelected = value === type;
            return (
              <button
                key={type}
                onClick={() => onChange(type)}
                className={`group relative flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-300 text-left ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradients[type]} flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${
                    isSelected ? 'scale-110' : 'group-hover:scale-105'
                  }`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900">{config.label}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(config.minAmount)} - {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(config.maxAmount)} &middot; From {config.defaultRate}% p.a.
                  </p>
                </div>
                <ArrowRight
                  className={`w-5 h-5 transition-all duration-300 ${
                    isSelected ? 'text-blue-500 translate-x-0.5' : 'text-slate-300 group-hover:text-slate-400'
                  }`}
                />
                {isSelected && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </button>
            );
          }
        )}
      </div>

      {error && <p className="text-center text-sm text-red-500 mt-4">{error}</p>}

      <div className="flex items-center justify-center gap-6 pt-4 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          256-bit Encrypted
        </span>
        <span>No impact on credit score</span>
        <span>Instant pre-approval</span>
      </div>
    </div>
  );
}
