import { useState, useRef, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { FormField, FormSelect } from '../FormField';
import type { AddressDetails } from '../../lib/types';
import { INDIAN_STATES } from '../../lib/types';

interface Props {
  data: AddressDetails;
  onChange: (field: string, value: string) => void;
  errors: Record<string, string>;
}

interface AutocompleteSuggestion {
  description: string; city: string; state: string; pincode: string;
}

export default function Step4Address({ data, onChange, errors }: Props) {
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [autocompleteText, setAutocompleteText] = useState(data.addressLine1);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) setShowSuggestions(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const simulateAutocomplete = (query: string) => {
    setAutocompleteText(query); onChange('addressLine1', query);
    if (query.length < 3) { setSuggestions([]); setShowSuggestions(false); return; }
    const mockSuggestions: AutocompleteSuggestion[] = [
      { description: `${query} Main Road, Koramangala`, city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
      { description: `${query} Colony, HSR Layout`, city: 'Bengaluru', state: 'Karnataka', pincode: '560102' },
      { description: `${query} Nagar, Andheri West`, city: 'Mumbai', state: 'Maharashtra', pincode: '400058' },
      { description: `${query} Vihar, Sector 62`, city: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
      { description: `${query} Street, T. Nagar`, city: 'Chennai', state: 'Tamil Nadu', pincode: '600017' },
    ];
    setSuggestions(mockSuggestions); setShowSuggestions(true);
  };

  const selectSuggestion = (s: AutocompleteSuggestion) => {
    onChange('addressLine1', s.description); onChange('city', s.city);
    onChange('state', s.state); onChange('pincode', s.pincode);
    setAutocompleteText(s.description); setShowSuggestions(false);
  };

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Address Details</h2>
        <p className="text-slate-500 mt-1">Your current residential address</p>
      </div>

      <div ref={inputRef} className="relative">
        <div className="space-y-1.5">
          <label className="flex items-center gap-1 text-sm font-medium text-slate-700">
            Address Line 1 <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={autocompleteText} onChange={(e) => simulateAutocomplete(e.target.value)}
              placeholder="Start typing your address..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all duration-200 outline-none ${
                errors.addressLine1 ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                  : 'border-slate-200 bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
              }`}
            />
          </div>
          {errors.addressLine1 && <p className="text-xs text-red-500">{errors.addressLine1}</p>}
        </div>
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-20 top-full mt-1 w-full bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-2 text-xs text-slate-400 font-medium border-b border-slate-100">Suggestions</div>
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => selectSuggestion(s)}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 hover:text-blue-700 transition-colors border-b border-slate-50 last:border-0">
                <span className="font-medium">{s.description}</span>
                <span className="text-xs text-slate-400 ml-2">{s.city}, {s.state}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Address Line 2" name="addressLine2" value={data.addressLine2} onChange={onChange} placeholder="Apartment, suite, etc." />
        <FormField label="City" name="city" value={data.city} onChange={onChange} error={errors.city} placeholder="Enter city" required />
        <FormSelect label="State" name="state" value={data.state} onChange={onChange} error={errors.state} required options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
        <FormField label="PIN Code" name="pincode" value={data.pincode} onChange={(n, v) => { const digits = v.replace(/\D/g, '').slice(0, 6); onChange(n, digits); }} error={errors.pincode} placeholder="6-digit PIN code" maxLength={6} required />
        <FormSelect label="Residence Type" name="residenceType" value={data.residenceType} onChange={onChange} error={errors.residenceType} required options={[{ value: 'owned', label: 'Owned' }, { value: 'rented', label: 'Rented' }, { value: 'company_provided', label: 'Company Provided' }, { value: 'family_owned', label: 'Family Owned' }]} />
        <FormSelect label="Years at Address" name="yearsAtAddress" value={data.yearsAtAddress} onChange={onChange} error={errors.yearsAtAddress} required options={[{ value: '<1', label: 'Less than 1 year' }, { value: '1-3', label: '1 - 3 years' }, { value: '3-5', label: '3 - 5 years' }, { value: '5-10', label: '5 - 10 years' }, { value: '10+', label: 'More than 10 years' }]} />
      </div>
    </div>
  );
}
