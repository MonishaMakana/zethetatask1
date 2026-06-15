import { FormField, FormSelect } from '../FormField';
import type { PersonalInfo } from '../../lib/types';

interface Props {
  data: PersonalInfo;
  onChange: (field: string, value: string) => void;
  errors: Record<string, string>;
}

export default function Step2PersonalInfo({ data, onChange, errors }: Props) {
  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Personal Information</h2>
        <p className="text-slate-500 mt-1">Please provide your basic details</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="First Name" name="firstName" value={data.firstName} onChange={onChange} error={errors.firstName} placeholder="Enter first name" required />
        <FormField label="Last Name" name="lastName" value={data.lastName} onChange={onChange} error={errors.lastName} placeholder="Enter last name" required />
        <FormField label="Date of Birth" name="dateOfBirth" value={data.dateOfBirth} onChange={onChange} error={errors.dateOfBirth} type="date" required />
        <FormField label="Email Address" name="email" value={data.email} onChange={onChange} error={errors.email} type="email" placeholder="you@example.com" required />
        <FormField label="Mobile Number" name="phone" value={data.phone} onChange={onChange} error={errors.phone} type="tel" placeholder="+91 9876543210" maxLength={13} required />
        <FormSelect label="Gender" name="gender" value={data.gender} onChange={onChange} error={errors.gender} required options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]} />
        <FormSelect label="Marital Status" name="maritalStatus" value={data.maritalStatus} onChange={onChange} error={errors.maritalStatus} required options={[{ value: 'single', label: 'Single' }, { value: 'married', label: 'Married' }, { value: 'divorced', label: 'Divorced' }, { value: 'widowed', label: 'Widowed' }]} />
      </div>
    </div>
  );
}
