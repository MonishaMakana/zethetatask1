import { useRef, useState, useEffect } from 'react';
import { PenTool, Eraser, AlertCircle } from 'lucide-react';
import type { ApplicationData } from '../../lib/types';
import { LOAN_TYPE_CONFIG } from '../../lib/types';
import { formatCurrency } from '../../lib/utils';
import { getDocumentLabel } from '../../lib/validation';

interface Props {
  data: ApplicationData;
  onSignature: (signature: string) => void;
  error: string;
}

export default function Step8Review({ data, onSignature, error }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2; canvas.height = rect.height * 2;
    ctx.scale(2, 2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 2; ctx.strokeStyle = '#1e293b';
  }, []);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!; const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); const ctx = canvasRef.current?.getContext('2d'); if (!ctx) return;
    const { x, y } = getCoords(e); ctx.beginPath(); ctx.moveTo(x, y); setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d'); if (!ctx) return;
    const { x, y } = getCoords(e); ctx.lineTo(x, y); ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return; setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) { onSignature(canvas.toDataURL()); setHasSigned(true); }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d');
    if (ctx && canvas) { ctx.clearRect(0, 0, canvas.width, canvas.height); onSignature(''); setHasSigned(false); }
  };

  const config = data.loanType ? LOAN_TYPE_CONFIG[data.loanType as keyof typeof LOAN_TYPE_CONFIG] : null;

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Review & Sign</h2>
        <p className="text-slate-500 mt-1">Please review your application before signing</p>
      </div>

      <div className="space-y-3">
        <SummarySection title="Loan Type">
          <p className="font-semibold text-blue-600">{config?.label || 'Not selected'}</p>
          {data.loanDetails.loanAmount && (
            <p className="text-sm text-slate-600 mt-1">Amount: {formatCurrency(parseFloat(data.loanDetails.loanAmount))} &middot; Tenure: {data.loanDetails.tenure} months</p>
          )}
        </SummarySection>
        <SummarySection title="Personal Information">
          <p className="text-sm text-slate-700">{data.personalInfo.firstName} {data.personalInfo.lastName}</p>
          <p className="text-sm text-slate-500">{data.personalInfo.email} &middot; {data.personalInfo.phone}</p>
          <p className="text-sm text-slate-500">DOB: {data.personalInfo.dateOfBirth}</p>
        </SummarySection>
        <SummarySection title="Identity">
          <div className="flex items-center gap-4 text-sm">
            <span className={data.identityVerification.panVerified ? 'text-emerald-600' : 'text-slate-500'}>
              PAN: {data.identityVerification.panNumber} {data.identityVerification.panVerified ? '(Verified)' : ''}
            </span>
            <span className={data.identityVerification.aadhaarVerified ? 'text-emerald-600' : 'text-slate-500'}>
              Aadhaar: ****{data.identityVerification.aadhaarNumber.slice(-4)} {data.identityVerification.aadhaarVerified ? '(Verified)' : ''}
            </span>
          </div>
        </SummarySection>
        <SummarySection title="Address">
          <p className="text-sm text-slate-700">{data.addressDetails.addressLine1}</p>
          {data.addressDetails.addressLine2 && <p className="text-sm text-slate-500">{data.addressDetails.addressLine2}</p>}
          <p className="text-sm text-slate-500">{data.addressDetails.city}, {data.addressDetails.state} - {data.addressDetails.pincode}</p>
        </SummarySection>
        <SummarySection title="Employment & Income">
          <p className="text-sm text-slate-700">
            {data.employmentIncome.employmentType === 'self-employed-business' ? data.employmentIncome.businessName : data.employmentIncome.employerName}
          </p>
          <p className="text-sm text-slate-500">Monthly Income: {formatCurrency(parseFloat(data.employmentIncome.monthlyIncome) || 0)}</p>
        </SummarySection>
        <SummarySection title="Documents">
          <div className="flex flex-wrap gap-2">
            {data.documents.files.map((doc) => (
              <span key={doc.id} className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg">{getDocumentLabel(doc.category)}</span>
            ))}
            {data.documents.files.length === 0 && <span className="text-xs text-slate-400">No documents uploaded</span>}
          </div>
        </SummarySection>
      </div>

      <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PenTool className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-900">E-Signature</h3>
          </div>
          <button onClick={clearSignature} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
            <Eraser className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
        <div className="relative">
          <canvas ref={canvasRef} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
            className="w-full h-32 rounded-xl border-2 border-dashed border-slate-200 cursor-crosshair touch-none" />
          {!hasSigned && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-slate-300 text-sm">Draw your signature here</p>
            </div>
          )}
        </div>
        <p className="text-xs text-slate-400">By signing, you agree that all information provided is accurate and authorize verification.</p>
        {error && (
          <div className="flex items-center gap-1 text-sm text-red-500"><AlertCircle className="w-4 h-4" />{error}</div>
        )}
      </div>
    </div>
  );
}

function SummarySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{title}</h4>
      {children}
    </div>
  );
}
