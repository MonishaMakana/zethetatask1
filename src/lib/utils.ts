import type { ApplicationData, LoanType, PreApprovalSummary } from './types';

export function generateSessionId(): string {
  return 'session_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function generateReferenceId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'LA-';
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function calculateEMI(principal: number, rate: number, tenureMonths: number): number {
  if (rate === 0) return principal / tenureMonths;
  const monthlyRate = rate / 12 / 100;
  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi);
}

export function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `\u20B9${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(2)} L`;
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function isValidPAN(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
}

export function isValidAadhaar(aadhaar: string): boolean {
  const cleaned = aadhaar.replace(/\s/g, '');
  return /^\d{12}$/.test(cleaned);
}

export function isValidPincode(pincode: string): boolean {
  return /^\d{6}$/.test(pincode);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^(\+91[-\s]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));
}

export function isValidDOB(dob: string): boolean {
  if (!dob) return false;
  const date = new Date(dob);
  const today = new Date();
  const age = today.getFullYear() - date.getFullYear();
  return age >= 18 && age <= 70;
}

export async function compressImage(file: File, maxWidth = 1200, quality = 0.7): Promise<{ blob: Blob; preview: string }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Compression failed'));
          const preview = canvas.toDataURL('image/jpeg', quality);
          resolve({ blob, preview });
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function generatePreApproval(app: ApplicationData): PreApprovalSummary {
  const monthlyIncome = parseFloat(app.employmentIncome.monthlyIncome) || 0;
  const additionalIncome = parseFloat(app.employmentIncome.additionalIncome) || 0;
  const existingEmi = parseFloat(app.employmentIncome.existingEmi) || 0;
  const requestedAmount = parseFloat(app.loanDetails.loanAmount) || 0;
  const requestedTenure = parseInt(app.loanDetails.tenure) || 12;

  const totalIncome = monthlyIncome + additionalIncome;
  const maxEmiCapacity = totalIncome * 0.4 - existingEmi;
  const eligible = maxEmiCapacity > 0 && app.identityVerification.panVerified && app.identityVerification.aadhaarVerified;

  const loanConfig = app.loanType
    ? { personal: 10.5, home: 8.5, business: 12.0 }[app.loanType as LoanType]
    : 10.5;

  const approvedRate = eligible ? loanConfig + (existingEmi > 0 ? 0.5 : 0) : loanConfig;
  const maxAmount = eligible ? Math.min(maxEmiCapacity * requestedTenure * 0.8, requestedAmount * 1.2) : 0;

  const emi = eligible ? calculateEMI(Math.min(maxAmount, requestedAmount), approvedRate, requestedTenure) : 0;

  const conditions: string[] = [];
  if (!app.identityVerification.panVerified) conditions.push('PAN verification pending');
  if (!app.identityVerification.aadhaarVerified) conditions.push('Aadhaar verification pending');
  if (existingEmi > 0) conditions.push('Existing EMI obligations noted');
  if (requestedAmount > maxAmount && eligible) conditions.push('Requested amount exceeds eligible limit');
  if (app.documents.files.length < 3) conditions.push('Minimum 3 documents required');
  if (app.loanType === 'home') conditions.push('Property valuation required before disbursement');
  if (app.loanType === 'business') conditions.push('Business financials subject to verification');

  return {
    eligible,
    maxAmount: Math.round(maxAmount),
    approvedRate,
    emi,
    tenure: requestedTenure,
    conditions,
    referenceId: generateReferenceId(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  };
}

export function toDbRow(app: ApplicationData) {
  return {
    session_id: app.sessionId,
    current_step: app.currentStep,
    loan_type: app.loanType || null,
    personal_info: app.personalInfo,
    identity_verification: app.identityVerification,
    address_details: app.addressDetails,
    employment_income: app.employmentIncome,
    loan_details: app.loanDetails,
    documents: app.documents,
    e_signature: app.eSignature || null,
    status: app.status,
    pre_approval: app.preApproval,
  };
}
