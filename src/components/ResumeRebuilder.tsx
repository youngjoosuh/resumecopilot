import React from 'react';
import { AnalysisResponse, UserBackground } from '../types';
import { translations } from '../lib/translations';
import { cn } from '../lib/utils';
import { 
  ChevronLeft, 
  Download, 
  Copy, 
  Check, 
  FileText, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface ResumeRebuilderProps {
  analysis: AnalysisResponse;
  background: UserBackground;
  rebuiltResume: string;
  onBack: () => void;
  language: 'en' | 'ko';
}

export function ResumeRebuilder({ analysis, background, rebuiltResume, onBack, language }: ResumeRebuilderProps) {
  const t = translations[language];
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rebuiltResume);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([rebuiltResume], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Optimized_Resume_${analysis.company}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text-main transition-colors group"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          {t.backToAnalysis}
        </button>
        <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest">
          <Sparkles size={14} className="text-accent" />
          {t.rebuiltResume}
        </div>
      </div>

      <div className="text-center space-y-4">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {t.resumeRebuilderTitle}
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-sm">
          {t.resumeRebuilderDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Original Background Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <FileText size={16} className="text-text-muted" />
            <h2 className="text-[11px] font-bold text-text-muted uppercase tracking-widest">{t.originalResume}</h2>
          </div>
          <div className="bg-white border border-border-theme rounded-xl p-6 shadow-sm h-[600px] overflow-y-auto space-y-6">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-text-muted uppercase">{t.major}</h3>
              <p className="text-sm text-text-main">{background.major}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-text-muted uppercase">{t.experience}</h3>
              <p className="text-sm text-text-main whitespace-pre-wrap">{background.experience}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-text-muted uppercase">{t.skills}</h3>
              <p className="text-sm text-text-main">{background.skills}</p>
            </div>
            {background.resumeText && (
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-text-muted uppercase">{t.resume}</h3>
                <p className="text-[11px] text-text-muted leading-relaxed whitespace-pre-wrap">
                  {background.resumeText}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rebuilt Resume */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-accent" />
              <h2 className="text-[11px] font-bold text-accent uppercase tracking-widest">{t.optimizedResume}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-text-muted hover:text-text-main rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
              >
                {copied ? <Check size={12} className="text-success-theme" /> : <Copy size={12} />}
                {copied ? t.copied : t.copy}
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-text-main text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-slate-800 transition-all shadow-sm"
              >
                <Download size={12} />
                {t.downloadResume}
              </button>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl h-[600px] overflow-y-auto relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
            <div className="relative z-10 text-slate-200 text-sm leading-relaxed font-mono whitespace-pre-wrap">
              {rebuiltResume}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
