import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

import FormHeader from './components/FormHeader';
import FormNavigation from './components/FormNavigation';
import Step1LoanType from './components/steps/Step1LoanType';
import Step2PersonalInfo from './components/steps/Step2PersonalInfo';
import Step3Identity from './components/steps/Step3Identity';
import Step4Address from './components/steps/Step4Address';
import Step5Employment from './components/steps/Step5Employment';
import Step6LoanDetails from './components/steps/Step6LoanDetails';
import Step7Documents from './components/steps/Step7Documents';
import Step8Review from './components/steps/Step8Review';
import Step9PreApproval from './components/steps/Step9PreApproval';

import { generateSessionId, generatePreApproval } from './lib/utils';
import { validateStep } from './lib/validation';
import { saveApplication } from'./lib/supabase';
import { DEFAULT_APPLICATION, STEPS } from './lib/types';

import type { ApplicationData, LoanType, UploadedDocument } from './lib/types';

const STATE_KEY = 'loan_app_state';

export default function App() {
  const [app, setApp] = useState<ApplicationData>(() => ({
    ...DEFAULT_APPLICATION,
    sessionId: generateSessionId(),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeData, setResumeData] = useState<ApplicationData | null>(null);

  const autoSaveTimer = useRef<number | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STATE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as ApplicationData;
        if (parsed && parsed.currentStep > 1) {
          setResumeData(parsed);
          setShowResumeModal(true);
          return;
        }
      } catch {
        localStorage.removeItem(STATE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (showResumeModal) return;
    localStorage.setItem(STATE_KEY, JSON.stringify(app));
  }, [app, showResumeModal]);

  useEffect(() => {
    autoSaveTimer.current = window.setInterval(async () => {
      if (app.status === 'draft' && !showResumeModal) {
        setIsSaving(true);
        try {
          await saveApplication(app);
          setSavedAt(new Date().toLocaleTimeString());
        } catch {}
        setIsSaving(false);
      }
    }, 15000);

    return () => {
      if (autoSaveTimer.current !== null) {
        window.clearInterval(autoSaveTimer.current);
      }
    };
  }, [app, showResumeModal]);

  const applyUpdate = useCallback((section: string, field: string, value: any) => {
    setApp((prev) => {
      if (section) {
        return {
          ...prev,
          [section]: {
            ...(prev as any)[section],
            [field]: value,
          },
        };
      }
      return { ...prev, [field]: value };
    });
  }, []);

  const handleNext = () => {
    const result = validateStep(app.currentStep, app);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setApp((prev) => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, STEPS.length),
    }));
  };

  const handlePrevious = () => {
    setErrors({});
    setApp((prev) => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 1),
    }));
  };

  const handleSubmit = async () => {
    const result = validateStep(8, app);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setIsSubmitting(true);

    const preApproval = generatePreApproval(app);
    const updatedApp: ApplicationData = {
      ...app,
      status: preApproval.eligible ? 'pre_approved' : 'submitted',
      currentStep: 9,
      preApproval,
    };

    setApp(updatedApp);
    try {
      await saveApplication(updatedApp);
    } catch {}
    setIsSubmitting(false);
  };

  const handleDocUpload = (doc: UploadedDocument) => {
    setApp((prev) => ({
      ...prev,
      documents: {
        files: [...prev.documents.files.filter((d) => d.category !== doc.category), doc],
      },
    }));
  };

  const handleDocRemove = (id: string) => {
    setApp((prev) => ({
      ...prev,
      documents: {
        files: prev.documents.files.filter((d) => d.id !== id),
      },
    }));
  };

  const isStepValid = useMemo(() => validateStep(app.currentStep, app).valid, [app]);

  const resumeApplication = () => {
    if (resumeData) {
      setApp(resumeData);
    }
    setResumeData(null);
    setShowResumeModal(false);
  };

  const startNewApplication = () => {
    localStorage.removeItem(STATE_KEY);
    setApp({ ...DEFAULT_APPLICATION, sessionId: generateSessionId() });
    setResumeData(null);
    setShowResumeModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <FormHeader currentStep={app.currentStep} loanType={app.loanType} savedAt={savedAt} isSaving={isSaving} />

      <main className="flex-1 py-8 px-4">
        <div className="max-w-3xl mx-auto">
          {showResumeModal && resumeData ? (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
                <h2 className="text-2xl font-semibold text-slate-900">Resume Saved Application</h2>
                <p className="mt-3 text-slate-600">A previously saved application was detected. Continue from where you left off or start a fresh application.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <button type="button" onClick={resumeApplication} className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">Resume Application</button>
                  <button type="button" onClick={startNewApplication} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">Start New Application</button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {app.currentStep === 1 && (
                <Step1LoanType value={app.loanType} onChange={(t: LoanType) => applyUpdate('', 'loanType', t)} error={errors.loanType} />
              )}

              {app.currentStep === 2 && (
                <Step2PersonalInfo data={app.personalInfo} onChange={(f, v) => applyUpdate('personalInfo', f, v)} errors={errors} />
              )}

              {app.currentStep === 3 && (
                <Step3Identity data={app.identityVerification} onChange={(f, v) => applyUpdate('identityVerification', f, v)} errors={errors} />
              )}

              {app.currentStep === 4 && (
                <Step4Address data={app.addressDetails} onChange={(f, v) => applyUpdate('addressDetails', f, v)} errors={errors} />
              )}

              {app.currentStep === 5 && (
                <Step5Employment data={app.employmentIncome} loanType={app.loanType} onChange={(f, v) => applyUpdate('employmentIncome', f, v)} errors={errors} />
              )}

              {app.currentStep === 6 && (
                <Step6LoanDetails data={app.loanDetails} loanType={app.loanType} monthlyIncome={app.employmentIncome.monthlyIncome} onChange={(f, v) => applyUpdate('loanDetails', f, v)} errors={errors} />
              )}

              {app.currentStep === 7 && (
                <Step7Documents documents={app.documents.files} loanType={app.loanType} onUpload={handleDocUpload} onRemove={handleDocRemove} errors={errors} />
              )}

              {app.currentStep === 8 && (
                <Step8Review data={app} onSignature={(sig) => applyUpdate('', 'eSignature', sig)} error={errors.eSignature} />
              )}

              {app.currentStep === 9 && (
                <Step9PreApproval preApproval={app.preApproval} loanType={app.loanType} loanAmount={app.loanDetails.loanAmount} tenure={app.loanDetails.tenure} />
              )}
            </>
          )}
        </div>
      </main>

      {!showResumeModal && (
        <FormNavigation currentStep={app.currentStep} totalSteps={STEPS.length} onPrevious={handlePrevious} onNext={app.currentStep === 9 ? () => window.location.reload() : handleNext} onSubmit={handleSubmit} isValid={isStepValid} isSubmitting={isSubmitting} />
      )}
    </div>
  );
}
