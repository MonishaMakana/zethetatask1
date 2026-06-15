import { FormField, FormSelect } from '../FormField';
import type { EmploymentIncome, LoanType } from '../../lib/types';

interface Props {
  data: EmploymentIncome;
  loanType: LoanType | '';
  onChange: (field: string, value: string) => void;
  errors: Record<string, string>;
}

export default function Step5Employment({ data, loanType, onChange, errors }: Props) {
  const isBusiness = loanType === 'business' || data.employmentType === 'self-employed-business';

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Employment & Income</h2>
        <p className="text-slate-500 mt-1">Help us assess your repayment capacity</p>
      </div>

      <FormSelect label="Employment Type" name="employmentType" value={data.employmentType} onChange={onChange} error={errors.employmentType} required
        options={[{ value: 'salaried', label: 'Salaried' }, { value: 'self-employed-professional', label: 'Self-Employed Professional' }, { value: 'self-employed-business', label: 'Self-Employed Business' }, { value: 'freelancer', label: 'Freelancer' }]} />

      {!isBusiness && (
        <div className="fade-in space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Employer Name" name="employerName" value={data.employerName} onChange={onChange} error={errors.employerName} placeholder="Company name" required />
            <FormField label="Job Title" name="jobTitle" value={data.jobTitle} onChange={onChange} error={errors.jobTitle} placeholder="Your designation" required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect label="Years Employed" name="yearsEmployed" value={data.yearsEmployed} onChange={onChange} error={errors.yearsEmployed} required
              options={[{ value: '<1', label: 'Less than 1 year' }, { value: '1-3', label: '1 - 3 years' }, { value: '3-5', label: '3 - 5 years' }, { value: '5-10', label: '5 - 10 years' }, { value: '10+', label: '10+ years' }]} />
            <FormField label="Monthly Income" name="monthlyIncome" value={data.monthlyIncome} onChange={onChange} error={errors.monthlyIncome} type="number" placeholder="e.g., 75000" required />
          </div>
        </div>
      )}

      {isBusiness && (
        <div className="fade-in space-y-4">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <h3 className="text-sm font-semibold text-blue-800 mb-3">Business Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Business Name" name="businessName" value={data.businessName} onChange={onChange} error={errors.businessName} placeholder="Registered business name" required />
              <FormSelect label="Business Type" name="businessType" value={data.businessType} onChange={onChange} error={errors.businessType} required
                options={[{ value: 'proprietorship', label: 'Proprietorship' }, { value: 'partnership', label: 'Partnership' }, { value: 'llp', label: 'LLP' }, { value: 'private_ltd', label: 'Private Limited' }, { value: 'public_ltd', label: 'Public Limited' }]} />
              <FormSelect label="Years in Business" name="yearsInBusiness" value={data.yearsInBusiness} onChange={onChange} error={errors.yearsInBusiness} required
                options={[{ value: '<2', label: 'Less than 2 years' }, { value: '2-5', label: '2 - 5 years' }, { value: '5-10', label: '5 - 10 years' }, { value: '10+', label: '10+ years' }]} />
              <FormField label="Monthly Income" name="monthlyIncome" value={data.monthlyIncome} onChange={onChange} error={errors.monthlyIncome} type="number" placeholder="e.g., 150000" required />
              <FormField label="Annual Turnover" name="annualTurnover" value={data.annualTurnover} onChange={onChange} error={errors.annualTurnover} type="number" placeholder="e.g., 5000000" required />
              <FormField label="GST Number" name="gstNumber" value={data.gstNumber} onChange={onChange} placeholder="22AAAAA0000A1Z5" maxLength={15} />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Additional Income (/month)" name="additionalIncome" value={data.additionalIncome} onChange={onChange} type="number" placeholder="Rental, freelance, etc." hint="Include rental income, freelance earnings, etc." />
        {loanType === 'home' && (
          <FormField label="Existing Monthly EMI" name="existingEmi" value={data.existingEmi} onChange={onChange} error={errors.existingEmi} type="number" placeholder="0 if none" required />
        )}
      </div>
    </div>
  );
}
