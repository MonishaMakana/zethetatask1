import { useMemo } from 'react';
import { FormField, FormSelect } from '../FormField';
import type { LoanDetails, LoanType } from '../../lib/types';
import { LOAN_TYPE_CONFIG } from '../../lib/types';
import { calculateEMI, formatCurrency } from '../../lib/utils';

interface Props {
  data: LoanDetails;
  loanType: LoanType | '';
  monthlyIncome: string;
  onChange: (field: string, value: string) => void;
  errors: Record<string, string>;
}

export default function Step6LoanDetails({ data, loanType, monthlyIncome, onChange, errors }: Props) {
  const config = loanType ? LOAN_TYPE_CONFIG[loanType] : null;

  const emiPreview = useMemo(() => {
    const amount = parseFloat(data.loanAmount) || 0;
    const tenure = parseInt(data.tenure) || 0;
    const rate = parseFloat(data.interestRate) || config?.defaultRate || 10.5;
    if (amount > 0 && tenure > 0) return calculateEMI(amount, rate, tenure);
    return 0;
  }, [data.loanAmount, data.tenure, data.interestRate, config]);

  const tenureOptions = loanType === 'home'
    ? Array.from({ length: 30 }, (_, i) => ({ value: String((i + 1) * 12), label: `${i + 1} year${i > 0 ? 's' : ''} (${(i + 1) * 12} months)` }))
    : [12, 24, 36, 48, 60].map((m) => ({ value: String(m), label: `${m} months` }));

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Loan Details</h2>
        <p className="text-slate-500 mt-1">Specify your loan requirements</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Loan Amount" name="loanAmount" value={data.loanAmount} onChange={onChange} error={errors.loanAmount} type="number"
          placeholder={config ? `${config.minAmount} - ${config.maxAmount}` : 'Enter amount'} required
          hint={config ? `Range: ${formatCurrency(config.minAmount)} - ${formatCurrency(config.maxAmount)}` : undefined} />
        <FormSelect label="Loan Tenure" name="tenure" value={data.tenure} onChange={onChange} error={errors.tenure} required options={tenureOptions} />
        <FormField label="Interest Rate (% p.a.)" name="interestRate" value={data.interestRate || String(config?.defaultRate || '')} onChange={onChange} type="number"
          placeholder="Auto-filled based on loan type" hint={config ? `Default rate: ${config.defaultRate}%` : undefined} />
        <FormSelect label="Loan Purpose" name="purpose" value={data.purpose} onChange={onChange} error={errors.purpose} required
          options={(config?.purposes || []).map((p) => ({ value: p, label: p }))} />
      </div>

      {loanType === 'home' && (
        <div className="fade-in p-4 bg-emerald-50 rounded-xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-semibold text-emerald-800">Property Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect label="Property Type" name="propertyType" value={data.propertyType} onChange={onChange} error={errors.propertyType} required
              options={[{ value: 'apartment', label: 'Apartment/Flat' }, { value: 'villa', label: 'Villa/Independent House' }, { value: 'plot', label: 'Plot' }, { value: 'commercial', label: 'Commercial Property' }]} />
            <FormField label="Property Value" name="propertyValue" value={data.propertyValue} onChange={onChange} error={errors.propertyValue} type="number" placeholder="Current market value" required />
            <div className="sm:col-span-2">
              <FormField label="Property Address" name="propertyAddress" value={data.propertyAddress} onChange={onChange} placeholder="Full property address" />
            </div>
          </div>
        </div>
      )}

      {loanType === 'business' && (
        <div className="fade-in p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-4">
          <h3 className="text-sm font-semibold text-blue-800">Collateral Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect label="Collateral Available" name="collateral" value={data.collateral} onChange={onChange} error={errors.collateral} required
              options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No (Unsecured Loan)' }]} />
            {data.collateral === 'yes' && (
              <FormField label="Collateral Value" name="collateralValue" value={data.collateralValue} onChange={onChange} error={errors.collateralValue} type="number" placeholder="Approximate value" required />
            )}
          </div>
        </div>
      )}

      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Add Co-Applicant</h3>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={data.coApplicant} onChange={(e) => onChange('coApplicant', e.target.checked ? 'true' : 'false')} className="sr-only peer" />
            <div className="w-10 h-5 bg-slate-200 peer-focus:ring-2 peer-focus:ring-blue-100 rounded-full peer peer-checked:bg-blue-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
          </label>
        </div>
        {data.coApplicant && (
          <div className="fade-in grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Co-Applicant Name" name="coApplicantName" value={data.coApplicantName} onChange={onChange} error={errors.coApplicantName} placeholder="Full name" required />
            <FormField label="Co-Applicant Income (/month)" name="coApplicantIncome" value={data.coApplicantIncome} onChange={onChange} error={errors.coApplicantIncome} type="number" placeholder="Monthly income" required />
          </div>
        )}
      </div>

      {emiPreview > 0 && (
        <div className="fade-in p-5 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Estimated Monthly EMI</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(emiPreview)}</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-blue-200">Total Amount</p>
              <p className="font-semibold">{formatCurrency(emiPreview * (parseInt(data.tenure) || 0))}</p>
              <p className="text-blue-200 mt-1">Interest Cost</p>
              <p className="font-semibold">{formatCurrency(emiPreview * (parseInt(data.tenure) || 0) - (parseFloat(data.loanAmount) || 0))}</p>
            </div>
          </div>
          {monthlyIncome && (
            <div className="mt-3 pt-3 border-t border-blue-500">
              <div className="flex justify-between text-sm">
                <span className="text-blue-200">EMI-to-Income Ratio</span>
                <span className={`font-semibold ${(emiPreview / parseFloat(monthlyIncome)) * 100 > 40 ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {((emiPreview / parseFloat(monthlyIncome)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
