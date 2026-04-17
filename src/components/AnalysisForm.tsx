import React from 'react';
import { UserBackground, CompanyInfo } from '../types';
import { cn } from '../lib/utils';
import { Plus, Trash2, Briefcase, User, FileText, Send, Upload, CheckCircle2 } from 'lucide-react';
import { translations } from '../lib/translations';
import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface AnalysisFormProps {
  onAnalyze: (background: UserBackground, companies: CompanyInfo[]) => void;
  isLoading: boolean;
  language: 'en' | 'ko';
}

export function AnalysisForm({ onAnalyze, isLoading, language }: AnalysisFormProps) {
  const t = translations[language];
  
  const [background, setBackground] = React.useState<UserBackground>(() => {
    const saved = localStorage.getItem('career_copilot_background');
    if (saved) {
      try {
        return { ...JSON.parse(saved), language };
      } catch (e) {
        console.error('Failed to parse saved background', e);
      }
    }
    return {
      major: '',
      experience: '',
      skills: '',
      target_roles: '',
      constraints: '',
      resumeText: '',
      language: language,
    };
  });

  const [companies, setCompanies] = React.useState<CompanyInfo[]>(() => {
    const saved = localStorage.getItem('career_copilot_companies');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved companies', e);
      }
    }
    return [{ company_name: '', role: '', jd_text: '' }];
  });

  const [fileName, setFileName] = React.useState<string | null>(null);
  const [isParsing, setIsParsing] = React.useState(false);
  const [inputMethod, setInputMethod] = React.useState<'manual' | 'upload' | 'paste'>('manual');

  // Persist state to localStorage
  React.useEffect(() => {
    localStorage.setItem('career_copilot_background', JSON.stringify(background));
  }, [background]);

  React.useEffect(() => {
    localStorage.setItem('career_copilot_companies', JSON.stringify(companies));
  }, [companies]);

  // Update background language when prop changes
  React.useEffect(() => {
    setBackground(prev => ({ ...prev, language }));
  }, [language]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsParsing(true);

    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        setBackground({ ...background, resumeText: fullText });
      } else {
        const text = await file.text();
        setBackground({ ...background, resumeText: text });
      }
    } catch (err) {
      console.error('Error parsing file:', err);
    } finally {
      setIsParsing(false);
    }
  };

  const addCompany = () => {
    setCompanies([...companies, { company_name: '', role: '', jd_text: '' }]);
  };

  const removeCompany = (index: number) => {
    if (companies.length > 1) {
      setCompanies(companies.filter((_, i) => i !== index));
    }
  };

  const updateCompany = (index: number, field: keyof CompanyInfo, value: string) => {
    const newCompanies = [...companies];
    newCompanies[index] = { ...newCompanies[index], [field]: value };
    setCompanies(newCompanies);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(background, companies);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Background Section */}
        <div className="lg:col-span-5 bg-white border border-border-theme rounded-xl overflow-hidden shadow-sm flex flex-col h-fit lg:sticky lg:top-24">
          <div className="px-4 py-3 border-b border-border-theme font-semibold text-sm bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User size={16} className="text-accent" />
              {t.yourBackground}
            </div>
          </div>
          
          <div className="p-4 border-b border-border-theme bg-white">
            <div className="flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setInputMethod('manual')}
                className={cn(
                  "flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all uppercase tracking-wider",
                  inputMethod === 'manual' ? "bg-white shadow-sm text-accent" : "text-text-muted hover:text-text-main"
                )}
              >
                {t.manualEntry}
              </button>
              <button
                type="button"
                onClick={() => setInputMethod('upload')}
                className={cn(
                  "flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all uppercase tracking-wider",
                  inputMethod === 'upload' ? "bg-white shadow-sm text-accent" : "text-text-muted hover:text-text-main"
                )}
              >
                {t.uploadResume}
              </button>
              <button
                type="button"
                onClick={() => setInputMethod('paste')}
                className={cn(
                  "flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all uppercase tracking-wider",
                  inputMethod === 'paste' ? "bg-white shadow-sm text-accent" : "text-text-muted hover:text-text-main"
                )}
              >
                {t.pasteResume}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {inputMethod === 'manual' && (
              <>
                <div>
                  <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.major}</label>
                  <input
                    type="text"
                    value={background.major}
                    onChange={(e) => setBackground({ ...background, major: e.target.value })}
                    className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder={t.majorPlaceholder}
                    required={inputMethod === 'manual'}
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.experience}</label>
                  <textarea
                    value={background.experience}
                    onChange={(e) => setBackground({ ...background, experience: e.target.value })}
                    className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all h-24 resize-none"
                    placeholder={t.experiencePlaceholder}
                    required={inputMethod === 'manual'}
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.skills}</label>
                  <input
                    type="text"
                    value={background.skills}
                    onChange={(e) => setBackground({ ...background, skills: e.target.value })}
                    className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder={t.skillsPlaceholder}
                    required={inputMethod === 'manual'}
                  />
                </div>
              </>
            )}

            {inputMethod === 'upload' && (
              <div className="py-4">
                <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.resume}</label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".pdf,.txt,.md"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="resume-upload"
                  />
                  <label
                    htmlFor="resume-upload"
                    className={cn(
                      "flex flex-col items-center justify-center gap-3 w-full h-[200px] border-2 border-dashed rounded-xl cursor-pointer transition-all",
                      fileName ? "border-success-theme bg-emerald-50 text-success-theme" : "border-slate-200 hover:border-accent text-text-muted hover:text-accent"
                    )}
                  >
                    {isParsing ? (
                      <div className="flex flex-col items-center gap-2 animate-pulse">
                        <div className="w-8 h-8 border-4 border-current border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm font-bold">Parsing...</span>
                      </div>
                    ) : fileName ? (
                      <>
                        <CheckCircle2 size={32} />
                        <span className="text-sm font-bold">{fileName}</span>
                        <span className="text-[10px] uppercase opacity-60">Click to replace</span>
                      </>
                    ) : (
                      <>
                        <Upload size={32} />
                        <span className="text-sm font-bold">{t.resumePlaceholder}</span>
                        <span className="text-[10px] uppercase opacity-60">PDF, TXT, MD</span>
                      </>
                    )}
                  </label>
                </div>
              </div>
            )}

            {inputMethod === 'paste' && (
              <div className="flex flex-col">
                <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.pasteResume}</label>
                <textarea
                  value={background.resumeText}
                  onChange={(e) => setBackground({ ...background, resumeText: e.target.value })}
                  className="w-full px-4 py-3 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all min-h-[200px] resize-none"
                  placeholder={t.pasteResumePlaceholder}
                  required={inputMethod === 'paste'}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border-theme">
              <div>
                <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.targetRoles}</label>
                <input
                  type="text"
                  value={background.target_roles}
                  onChange={(e) => setBackground({ ...background, target_roles: e.target.value })}
                  className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                  placeholder={t.targetRolesPlaceholder}
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.constraints}</label>
                <input
                  type="text"
                  value={background.constraints}
                  onChange={(e) => setBackground({ ...background, constraints: e.target.value })}
                  className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                  placeholder={t.constraintsPlaceholder}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Job Opportunities Section */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
              <Briefcase size={20} className="text-accent" />
              {t.jobOpportunity}
              <span className="text-xs font-medium text-text-muted ml-2">({companies.length})</span>
            </h2>
            <button
              type="button"
              onClick={addCompany}
              className="flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-lg text-xs font-bold hover:bg-accent/20 transition-all uppercase tracking-wider"
            >
              <Plus size={14} />
              {t.addAnotherJob}
            </button>
          </div>

          <div className="space-y-6">
            {companies.map((company, index) => (
              <div key={index} className="bg-white border border-border-theme rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="px-4 py-3 border-b border-border-theme font-semibold text-xs bg-slate-50 flex items-center justify-between">
                  <span className="uppercase tracking-widest text-text-muted">Job #{index + 1}</span>
                  {companies.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCompany(index)}
                      className="text-rose-500 hover:text-rose-600 p-1 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.companyName}</label>
                      <input
                        type="text"
                        value={company.company_name}
                        onChange={(e) => updateCompany(index, 'company_name', e.target.value)}
                        className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                        placeholder={t.companyPlaceholder}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.roleTitle}</label>
                      <input
                        type="text"
                        value={company.role}
                        onChange={(e) => updateCompany(index, 'role', e.target.value)}
                        className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                        placeholder={t.rolePlaceholder}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-text-muted tracking-wider font-medium mb-1.5">{t.jobDescription}</label>
                    <textarea
                      value={company.jd_text}
                      onChange={(e) => updateCompany(index, 'jd_text', e.target.value)}
                      className="w-full px-4 py-2 text-sm rounded-lg border border-border-theme focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all h-[150px] resize-none"
                      placeholder={t.jdPlaceholder}
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8">
        <button
          type="submit"
          disabled={isLoading || isParsing}
          className={cn(
            "flex items-center justify-center gap-2 px-12 py-5 bg-text-main text-white rounded-xl font-bold shadow-xl hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase text-sm tracking-widest min-w-[240px]",
            isLoading && "animate-pulse"
          )}
        >
          {isLoading ? (
            t.analyzing
          ) : (
            <>
              <Send size={18} />
              {companies.length > 1 ? t.compareJobs : t.runAnalysis}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
