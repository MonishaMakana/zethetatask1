import { CheckCircle2, XCircle, Clock, Download, Mail } from 'lucide-react';
import type { PreApprovalSummary, LoanType } from '../../lib/types';
import { formatCurrency, calculateEMI } from '../../lib/utils';

interface Props {
  preApproval: PreApprovalSummary;
  loanType: LoanType | '';
  loanAmount: string;
  tenure: string;
}

export default function Step9PreApproval({ preApproval, loanAmount, tenure }: Props) {
  const { eligible, maxAmount, approvedRate, emi, tenure: approvedTenure, conditions, referenceId, validUntil } = preApproval;
  const requestedAmount = parseFloat(loanAmount) || 0;
  const requestedTenure = parseInt(tenure) || 12;

  return (
    <div className="step-enter space-y-6">
      <div className="text-center mb-8">
        {eligible ? (
          <div className="fade-in">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Congratulations!</h2>
            <p className="text-lg text-emerald-600 font-medium mt-2">Your loan is pre-approved</p>
          </div>
        ) : (
          <div className="fade-in">
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Under Review</h2>
            <p className="text-lg text-amber-600 font-medium mt-2">Your application needs further review</p>
          </div>
        )}
      </div>

      {eligible && (
        <div className="fade-in bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
          <h3 className="text-sm font-medium text-emerald-100 uppercase tracking-wider">Pre-Approval Details</h3>
          <div className="mt-4 grid grid-cols-2 gap-6">
            <div><p className="text-emerald-200 text-sm">Approved Amount</p><p className="text-2xl font-bold">{formatCurrency(maxAmount)}</p></div>
            <div><p className="text-emerald-200 text-sm">Interest Rate</p><p className="text-2xl font-bold">{approvedRate}% p.a.</p></div>
            <div><p className="text-emerald-200 text-sm">Monthly EMI</p><p className="text-2xl font-bold">{formatCurrency(emi)}</p></div>
            <div><p className="text-emerald-200 text-sm">Tenure</p><p className="text-2xl font-bold">{approvedTenure} months</p></div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">Reference ID</span>
          <span className="text-sm font-mono font-semibold text-slate-900">{referenceId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">Application Status</span>
          <span className={`text-sm font-semibold ${eligible ? 'text-emerald-600' : 'text-amber-600'}`}>{eligible ? 'Pre-Approved' : 'Under Review'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">Valid Until</span>
          <span className="text-sm font-medium text-slate-700">{validUntil}</span>
        </div>
      </div>

      {conditions.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-amber-800 mb-3">Conditions & Requirements</h3>
          <ul className="space-y-2">
            {conditions.map((condition, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />{condition}
              </li>
            ))}
          </ul>
        </div>
      )}

      {eligible && requestedAmount > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Repayment Schedule Preview</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 text-slate-500 font-medium">Year</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Principal</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Interest</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {generateRepaymentTable(Math.min(maxAmount, requestedAmount), approvedRate, requestedTenure).map((row) => (
                  <tr key={row.year} className="border-b border-slate-50">
                    <td className="py-2 text-slate-700">Year {row.year}</td>
                    <td className="py-2 text-right text-slate-700">{formatCurrency(row.principal)}</td>
                    <td className="py-2 text-right text-slate-500">{formatCurrency(row.interest)}</td>
                    <td className="py-2 text-right text-slate-700 font-medium">{formatCurrency(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
        <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors w-full sm:w-auto justify-center">
          <Download className="w-4 h-4" /> Download Offer Letter
        </button>
        <button className="flex items-center gap-2 px-6 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors w-full sm:w-auto justify-center">
          <Mail className="w-4 h-4" /> Email Offer Letter
        </button>
      </div>
    </div>
  );
}

function generateRepaymentTable(principal: number, rate: number, tenureMonths: number) {
  const monthlyRate = rate / 12 / 100;
  const emi = calculateEMI(principal, rate, tenureMonths);
  let balance = principal;
  const years = Math.min(Math.ceil(tenureMonths / 12), 5);
  const rows = [];
  for (let year = 1; year <= years; year++) {
    let yearPrincipal = 0; let yearInterest = 0;
    const monthsThisYear = Math.min(12, tenureMonths - (year - 1) * 12);
    for (let m = 0; m < monthsThisYear; m++) {
      const interest = balance * monthlyRate;
      const principalPart = emi - interest;
      yearPrincipal += principalPart; yearInterest += interest;
      balance -= principalPart; if (balance < 0) balance = 0;
    }
    rows.push({ year, principal: Math.round(yearPrincipal), interest: Math.round(yearInterest), balance: Math.round(Math.max(0, balance)) });
  }
  return rows;
}
