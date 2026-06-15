import { useState } from 'react';
import { Shield, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { FormField } from '../FormField';
import type { IdentityVerification } from '../../lib/types';
import { isValidPAN, isValidAadhaar } from '../../lib/utils';

interface Props {
  data: IdentityVerification;
  onChange: (field: string, value: string) => void;
  errors: Record<string, string>;
}

function VerificationButton({ label, isValid, isVerifying, isVerified, onVerify }: {
  label: string; isValid: boolean; isVerifying: boolean; isVerified: boolean; onVerify: () => void;
}) {
  return (
    <button onClick={onVerify} disabled={!isValid || isVerifying || isVerified}
      className={`mt-1.5 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
        isVerified ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
          : isValid && !isVerifying ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
      }`}
    >
      {isVerifying ? <><Loader2 className="w-4 h-4 animate-spin" />Verifying...</>
        : isVerified ? <><CheckCircle2 className="w-4 h-4" />Verified</>
        : <><Shield className="w-4 h-4" />{label}</>}
    </button>
  );
}

export default function Step3Identity({ data, onChange, errors }: Props) {
  const [panVerifying, setPanVerifying] = useState(false);
  const [aadhaarVerifying, setAadhaarVerifying] = useState(false);
  const [panError, setPanError] = useState('');
  const [aadhaarError, setAadhaarError] = useState('');

  const handlePanVerify = async () => {
    setPanVerifying(true); setPanError('');
    await new Promise((r) => setTimeout(r, 2000));
    if (Math.random() > 0.1) {
      onChange('panVerified', 'true');
    } else {
      setPanError('Verification failed. Please check your PAN number.');
    }
    setPanVerifying(false);
  };

  const handleAadhaarVerify = async () => {
    setAadhaarVerifying(true); setAadhaarError('');
    await new Promise((r) => setTimeout(r, 2500));
    if (Math.random() > 0.05) {
      onChange('aadhaarVerified', 'true');
    } else {
      setAadhaarError('Verification failed. Please check your Aadhaar number.');
    }
    setAadhaarVerifying(false);
  };

  const panValid = isValidPAN(data.panNumber);
  const aadhaarValid = isValidAadhaar(data.aadhaarNumber);

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Identity Verification</h2>
        <p className="text-slate-500 mt-1">Verify your PAN and Aadhaar to proceed</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
            <span className="text-white text-xs font-bold">PAN</span>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">PAN Card Verification</h3>
            <p className="text-xs text-slate-500">Enter your 10-character PAN number</p>
          </div>
          {data.panVerified && <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />}
        </div>
        <FormField label="PAN Number" name="panNumber" value={data.panNumber.toUpperCase()}
          onChange={(n, v) => { onChange(n, v.toUpperCase()); if (data.panVerified) onChange('panVerified', ''); }}
          error={errors.panNumber || panError} placeholder="ABCDE1234F" maxLength={10} required />
        {errors.panVerified && !data.panVerified && !panVerifying && <p className="text-xs text-red-500">{errors.panVerified}</p>}
        <VerificationButton label="Verify PAN" isValid={panValid} isVerifying={panVerifying} isVerified={data.panVerified} onVerify={handlePanVerify} />
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">UID</span>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Aadhaar Verification</h3>
            <p className="text-xs text-slate-500">Enter your 12-digit Aadhaar number</p>
          </div>
          {data.aadhaarVerified && <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />}
        </div>
        <FormField label="Aadhaar Number" name="aadhaarNumber" value={data.aadhaarNumber}
          onChange={(n, v) => { const digits = v.replace(/\D/g, '').slice(0, 12); onChange(n, digits); if (data.aadhaarVerified) onChange('aadhaarVerified', ''); }}
          error={errors.aadhaarNumber || aadhaarError} placeholder="1234 5678 9012" maxLength={12} required
          hint={data.aadhaarNumber ? `${data.aadhaarNumber.length}/12 digits` : undefined} />
        {errors.aadhaarVerified && !data.aadhaarVerified && !aadhaarVerifying && <p className="text-xs text-red-500">{errors.aadhaarVerified}</p>}
        <VerificationButton label="Verify Aadhaar" isValid={aadhaarValid} isVerifying={aadhaarVerifying} isVerified={data.aadhaarVerified} onVerify={handleAadhaarVerify} />
      </div>

      <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl text-xs text-amber-700">
        <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <p>Your identity data is encrypted and used solely for verification. It is never shared with third parties.</p>
      </div>
    </div>
  );
}
