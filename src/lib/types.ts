export type LoanType = 'personal' | 'home' | 'business';

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  gender: string;
  maritalStatus: string;
}

export interface IdentityVerification {
  panNumber: string;
  panVerified: boolean;
  aadhaarNumber: string;
  aadhaarVerified: boolean;
}

export interface AddressDetails {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  residenceType: string;
  yearsAtAddress: string;
}

export interface EmploymentIncome {
  employmentType: string;
  employerName: string;
  jobTitle: string;
  yearsEmployed: string;
  monthlyIncome: string;
  additionalIncome: string;
  businessName: string;
  businessType: string;
  yearsInBusiness: string;
  annualTurnover: string;
  gstNumber: string;
  existingEmi: string;
  outstandingLoans: string;
}

export interface LoanDetails {
  loanAmount: string;
  tenure: string;
  interestRate: string;
  purpose: string;
  collateral: string;
  collateralValue: string;
  propertyType: string;
  propertyValue: string;
  propertyAddress: string;
  coApplicant: boolean;
  coApplicantName: string;
  coApplicantIncome: string;
}

export interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  compressedSize: number;
  preview: string;
  category: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface Documents {
  files: UploadedDocument[];
}

export interface PreApprovalSummary {
  eligible: boolean;
  maxAmount: number;
  approvedRate: number;
  emi: number;
  tenure: number;
  conditions: string[];
  referenceId: string;
  validUntil: string;
}

export interface ApplicationData {
  id?: string;
  sessionId: string;
  currentStep: number;
  loanType: LoanType | '';
  personalInfo: PersonalInfo;
  identityVerification: IdentityVerification;
  addressDetails: AddressDetails;
  employmentIncome: EmploymentIncome;
  loanDetails: LoanDetails;
  documents: Documents;
  eSignature: string;
  status: 'draft' | 'submitted' | 'pre_approved' | 'rejected';
  preApproval: PreApprovalSummary;
}

export interface StepConfig {
  id: number;
  title: string;
  subtitle: string;
  loanTypes: LoanType[] | 'all';
  icon: string;
}

export const STEPS: StepConfig[] = [
  { id: 1, title: 'Loan Type', subtitle: 'Select your loan category', loanTypes: 'all', icon: 'Layers' },
  { id: 2, title: 'Personal Info', subtitle: 'Basic personal details', loanTypes: 'all', icon: 'User' },
  { id: 3, title: 'Identity', subtitle: 'PAN & Aadhaar verification', loanTypes: 'all', icon: 'Shield' },
  { id: 4, title: 'Address', subtitle: 'Residential address details', loanTypes: 'all', icon: 'MapPin' },
  { id: 5, title: 'Employment', subtitle: 'Income & employment info', loanTypes: 'all', icon: 'Briefcase' },
  { id: 6, title: 'Loan Details', subtitle: 'Amount & tenure selection', loanTypes: 'all', icon: 'Calculator' },
  { id: 7, title: 'Documents', subtitle: 'Upload required documents', loanTypes: 'all', icon: 'FileText' },
  { id: 8, title: 'Review & Sign', subtitle: 'Review & e-signature', loanTypes: 'all', icon: 'PenTool' },
  { id: 9, title: 'Pre-Approval', subtitle: 'Application decision', loanTypes: 'all', icon: 'CheckCircle' },
];

export const LOAN_TYPE_CONFIG: Record<LoanType, {
  label: string;
  minAmount: number;
  maxAmount: number;
  defaultRate: number;
  purposes: string[];
}> = {
  personal: {
    label: 'Personal Loan',
    minAmount: 25000,
    maxAmount: 2500000,
    defaultRate: 10.5,
    purposes: ['Medical Emergency', 'Wedding', 'Travel', 'Home Renovation', 'Debt Consolidation', 'Education', 'Other'],
  },
  home: {
    label: 'Home Loan',
    minAmount: 500000,
    maxAmount: 50000000,
    defaultRate: 8.5,
    purposes: ['Purchase New Home', 'Purchase Resale Home', 'Construction', 'Home Extension', 'Plot Purchase', 'Balance Transfer'],
  },
  business: {
    label: 'Business Loan',
    minAmount: 100000,
    maxAmount: 10000000,
    defaultRate: 12.0,
    purposes: ['Working Capital', 'Machinery Purchase', 'Business Expansion', 'Inventory Financing', 'Startup Funding', 'Lease Financing'],
  },
};

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const DEFAULT_APPLICATION: ApplicationData = {
  sessionId: '',
  currentStep: 1,
  loanType: '',
  personalInfo: {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phone: '',
    gender: '',
    maritalStatus: '',
  },
  identityVerification: {
    panNumber: '',
    panVerified: false,
    aadhaarNumber: '',
    aadhaarVerified: false,
  },
  addressDetails: {
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    residenceType: '',
    yearsAtAddress: '',
  },
  employmentIncome: {
    employmentType: '',
    employerName: '',
    jobTitle: '',
    yearsEmployed: '',
    monthlyIncome: '',
    additionalIncome: '',
    businessName: '',
    businessType: '',
    yearsInBusiness: '',
    annualTurnover: '',
    gstNumber: '',
    existingEmi: '',
    outstandingLoans: '',
  },
  loanDetails: {
    loanAmount: '',
    tenure: '',
    interestRate: '',
    purpose: '',
    collateral: '',
    collateralValue: '',
    propertyType: '',
    propertyValue: '',
    propertyAddress: '',
    coApplicant: false,
    coApplicantName: '',
    coApplicantIncome: '',
  },
  documents: { files: [] },
  eSignature: '',
  status: 'draft',
  preApproval: {
    eligible: false,
    maxAmount: 0,
    approvedRate: 0,
    emi: 0,
    tenure: 0,
    conditions: [],
    referenceId: '',
    validUntil: '',
  },
};