import type { ApplicationData, LoanType } from './types';
import { isValidPAN, isValidAadhaar, isValidPincode, isValidEmail, isValidPhone, isValidDOB } from './utils';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateStep(step: number, data: ApplicationData): ValidationResult {
  const errors: Record<string, string> = {};

  switch (step) {
    case 1:
      if (!data.loanType) errors.loanType = 'Please select a loan type';
      break;

    case 2: {
      const p = data.personalInfo;
      if (!p.firstName.trim()) errors.firstName = 'First name is required';
      if (!p.lastName.trim()) errors.lastName = 'Last name is required';
      if (!p.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
      else if (!isValidDOB(p.dateOfBirth)) errors.dateOfBirth = 'Age must be between 18 and 70';
      if (!p.email) errors.email = 'Email is required';
      else if (!isValidEmail(p.email)) errors.email = 'Invalid email format';
      if (!p.phone) errors.phone = 'Phone number is required';
      else if (!isValidPhone(p.phone)) errors.phone = 'Invalid Indian mobile number';
      if (!p.gender) errors.gender = 'Please select gender';
      if (!p.maritalStatus) errors.maritalStatus = 'Please select marital status';
      break;
    }

    case 3: {
      const v = data.identityVerification;
      if (!v.panNumber) errors.panNumber = 'PAN number is required';
      else if (!isValidPAN(v.panNumber)) errors.panNumber = 'Invalid PAN format (e.g., ABCDE1234F)';
      if (!v.panVerified) errors.panVerified = 'PAN verification is required';
      if (!v.aadhaarNumber) errors.aadhaarNumber = 'Aadhaar number is required';
      else if (!isValidAadhaar(v.aadhaarNumber)) errors.aadhaarNumber = 'Invalid Aadhaar (12 digits)';
      if (!v.aadhaarVerified) errors.aadhaarVerified = 'Aadhaar verification is required';
      break;
    }

    case 4: {
      const a = data.addressDetails;
      if (!a.addressLine1.trim()) errors.addressLine1 = 'Address line 1 is required';
      if (!a.city.trim()) errors.city = 'City is required';
      if (!a.state) errors.state = 'State is required';
      if (!a.pincode) errors.pincode = 'PIN code is required';
      else if (!isValidPincode(a.pincode)) errors.pincode = 'Invalid 6-digit PIN code';
      if (!a.residenceType) errors.residenceType = 'Residence type is required';
      if (!a.yearsAtAddress) errors.yearsAtAddress = 'Years at address is required';
      break;
    }

    case 5: {
      const e = data.employmentIncome;
      if (!e.employmentType) errors.employmentType = 'Employment type is required';
      if (!e.monthlyIncome) errors.monthlyIncome = 'Monthly income is required';
      else if (parseFloat(e.monthlyIncome) <= 0) errors.monthlyIncome = 'Income must be greater than 0';

      if (data.loanType === 'business' || e.employmentType === 'self-employed-business') {
        if (!e.businessName.trim()) errors.businessName = 'Business name is required';
        if (!e.businessType) errors.businessType = 'Business type is required';
        if (!e.yearsInBusiness) errors.yearsInBusiness = 'Years in business is required';
        if (!e.annualTurnover) errors.annualTurnover = 'Annual turnover is required';
      } else {
        if (!e.employerName.trim()) errors.employerName = 'Employer name is required';
        if (!e.jobTitle.trim()) errors.jobTitle = 'Job title is required';
        if (!e.yearsEmployed) errors.yearsEmployed = 'Years employed is required';
      }

      if (data.loanType === 'home') {
        if (!e.existingEmi && e.existingEmi !== '0') errors.existingEmi = 'Existing EMI info is required';
      }
      break;
    }

    case 6: {
      const l = data.loanDetails;
      if (!l.loanAmount) errors.loanAmount = 'Loan amount is required';
      else if (parseFloat(l.loanAmount) <= 0) errors.loanAmount = 'Amount must be greater than 0';
      if (!l.tenure) errors.tenure = 'Tenure is required';
      if (!l.purpose) errors.purpose = 'Loan purpose is required';

      if (data.loanType === 'home') {
        if (!l.propertyType) errors.propertyType = 'Property type is required';
        if (!l.propertyValue) errors.propertyValue = 'Property value is required';
      }
      if (data.loanType === 'business') {
        if (!l.collateral) errors.collateral = 'Collateral details required';
        if (l.collateral === 'yes' && !l.collateralValue) errors.collateralValue = 'Collateral value required';
      }
      if (l.coApplicant) {
        if (!l.coApplicantName.trim()) errors.coApplicantName = 'Co-applicant name is required';
        if (!l.coApplicantIncome) errors.coApplicantIncome = 'Co-applicant income is required';
      }
      break;
    }

    case 7: {
      const requiredDocs = getRequiredDocuments(data.loanType as LoanType);
      const uploaded = data.documents.files.map(f => f.category);
      for (const req of requiredDocs) {
        if (!uploaded.includes(req)) {
          errors[req] = `${req.replace(/_/g, ' ')} document is required`;
        }
      }
      break;
    }

    case 8:
      if (!data.eSignature) errors.eSignature = 'E-signature is required to submit';
      break;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function getRequiredDocuments(loanType: LoanType): string[] {
  const common = ['identity_proof', 'address_proof', 'income_proof'];
  switch (loanType) {
    case 'personal':
      return [...common, 'bank_statement'];
    case 'home':
      return [...common, 'bank_statement', 'property_document', 'salary_slip'];
    case 'business':
      return [...common, 'bank_statement', 'business_registration', 'gst_returns'];
  }
}

export function getDocumentLabel(category: string): string {
  const labels: Record<string, string> = {
    identity_proof: 'Identity Proof (PAN/Aadhaar)',
    address_proof: 'Address Proof (Utility Bill/Passport)',
    income_proof: 'Income Proof (ITR/Form 16)',
    bank_statement: 'Bank Statement (6 months)',
    property_document: 'Property Document',
    salary_slip: 'Salary Slip (3 months)',
    business_registration: 'Business Registration Certificate',
    gst_returns: 'GST Returns (1 year)',
  };
  return labels[category] || category;
}
