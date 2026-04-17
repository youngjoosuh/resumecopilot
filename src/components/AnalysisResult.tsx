import React from 'react';
import { AnalysisResponse, ComparisonResult } from '../types';
import { cn } from '../lib/utils';
import { 
  CheckCircle2, 
  ArrowRight, 
  ChevronLeft,
  Zap,
  Lightbulb,
  Search,
  Target,
  TrendingUp,
  ShieldAlert,
  FileText,
  FileSearch,
  BarChart3,
  Trophy,
  Info,
  Copy,
  Check,
  Wand2
} from 'lucide-react';
import { translations } from '../lib/translations';

interface AnalysisResultProps {
  results: AnalysisResponse[];
  comparison?: ComparisonResult;
  onReset: () => void;
  onRebuild: (analysis: AnalysisResponse) => void;
  language: 'en' | 'ko';
}

const CopyButton = ({ text, label }: { text: string, label: string }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted hover:text-accent transition-colors bg-slate-100 hover:bg-slate-200 rounded"
    >
      {copied ? <Check size={12} className="text-success-theme" /> : <Copy size={12} />}
      {copied ? 'Copied!' : label}
    </button>
  );
};

export function AnalysisResult({ results, comparison, onReset, onRebuild, language }: AnalysisResultProps) {
  const t = translations[language];
  const [activeIndex, setActiveIndex] = React.useState(0);
  const data = results[activeIndex];

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'APPLY': return 'bg-success-theme';
      case 'SKIP': return 'bg-danger-theme';
      case 'REVISIT': return 'bg-warning-theme';
      default: return 'bg-slate-600';
    }
  };

  const getProbabilityColor = (prob: number) => {
    if (prob >= 70) return 'text-success-theme';
    if (prob >= 40) return 'text-warning-theme';
    return 'text-danger-theme';
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 space-y-8 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text-main transition-colors group w-fit"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          {t.backToInput}
        </button>
        
        {results.length > 1 && (
          <div className="flex p-1 bg-slate-100 rounded-xl">
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={cn(
                  "px-4 py-2 text-xs font-bold rounded-lg transition-all uppercase tracking-wider",
                  activeIndex === i ? "bg-white shadow-sm text-accent" : "text-text-muted hover:text-text-main"
                )}
              >
                {r.company}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest">
          <CopyButton 
            text={`
Company: ${data.company}
Role: ${data.role}
Decision: ${data.decision}
Fit Score: ${data.fit_score}%
Hiring Probability: ${data.hiring_probability}%

[Key Reasons]
${data.key_reasons.join('\n')}

[Strengths]
${data.strengths.join('\n')}

[Gaps]
${data.gaps.join('\n')}

[Risks]
${data.risks.join('\n')}

[Strategy]
${data.strategy}

[Actionable Next Steps]
${data.actionable_next_steps.join('\n')}
            `.trim()} 
            label={t.copy + " All"} 
          />
          <CheckCircle2 size={14} className="text-success-theme" />
          {t.analysisComplete}
        </div>
      </div>

      {/* Comparison Section (if multiple jobs) */}
      {comparison && results.length > 1 && (
        <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 animate-in fade-in zoom-in-95 duration-500">
          <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 size={20} className="text-accent" />
              <h2 className="text-sm font-bold text-white uppercase tracking-[0.2em]">{t.compareResults}</h2>
            </div>
            <Trophy size={20} className="text-amber-400" />
          </div>
          <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.comparisonRecommendation}</span>
                <p className="text-lg font-bold text-white leading-tight">{comparison.recommendation}</p>
              </div>
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.jobRanking}</span>
                <div className="space-y-3">
                  {comparison.rankings.map((rank, i) => (
                    <div key={i} className="flex items-start gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                      <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-black text-white shrink-0">
                        {rank.rank}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-white">{rank.company_name}</p>
                        <p className="text-xs text-slate-400 leading-relaxed">{rank.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-8 bg-slate-800/30 rounded-2xl p-6 border border-slate-700/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Info size={16} className="text-accent" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.comparisonSummary}</span>
                </div>
                <CopyButton text={comparison.comparison_summary} label={t.copy} />
              </div>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {comparison.comparison_summary}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Column 1: Verdict & Score */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-border-theme rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-border-theme font-semibold text-sm bg-slate-50">
              {t.decisionMatrix}
            </div>
            <div className="p-6 flex flex-col items-center text-center space-y-6">
              <div className={cn(
                "px-4 py-1.5 rounded-full text-xs font-black tracking-widest text-white uppercase",
                getDecisionColor(data.decision)
              )}>
                {data.decision}
              </div>

              <div className="flex flex-col items-center">
                <div className="score-circle">
                  {data.fit_score}
                </div>
                <p className="text-[13px] text-text-muted mt-2">{t.matchConfidence}</p>
              </div>

              <div className="w-full pt-4 border-t border-slate-100 flex flex-col items-center">
                <div className={cn("text-3xl font-black", getProbabilityColor(data.hiring_probability))}>
                  {data.hiring_probability}%
                </div>
                <p className="text-[11px] font-bold text-text-muted uppercase tracking-widest mt-1">{t.hiringProbability}</p>
              </div>

              <div className="w-full space-y-4 text-left pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{t.priority}</span>
                  <div className={cn("font-bold text-[15px]", data.priority === 'HIGH' ? 'text-danger-theme' : 'text-text-main')}>
                    {data.priority}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{t.keyReasons}</span>
                  <ul className="space-y-2">
                    {data.key_reasons.map((reason, i) => (
                      <li key={i} className="text-xs text-text-main flex gap-2">
                        <ArrowRight size={12} className="text-accent shrink-0 mt-0.5" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Deep Analysis */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-border-theme rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-border-theme font-semibold text-sm bg-slate-50 flex items-center gap-2">
              <Search size={16} className="text-accent" />
              {t.deepAnalysis}
            </div>
            <div className="p-6 space-y-8">
              <section className="space-y-3">
                <h3 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp size={14} className="text-success-theme" />
                  {t.strengths}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {data.strengths.map((s, i) => (
                    <div key={i} className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg text-sm text-slate-700">
                      {s}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <Target size={14} className="text-amber-500" />
                  {t.experienceGaps}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {data.gaps.map((g, i) => (
                    <div key={i} className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg text-sm text-slate-700">
                      {g}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <ShieldAlert size={14} className="text-rose-500" />
                  {t.risks}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {data.risks.map((r, i) => (
                    <div key={i} className="p-3 bg-rose-50/50 border border-rose-100 rounded-lg text-sm text-slate-700">
                      {r}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <FileSearch size={14} className="text-blue-500" />
                  {t.resumeGapAnalysis}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {data.resume_gap_analysis.map((gap, i) => (
                    <div key={i} className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg text-sm text-slate-700">
                      {gap}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <Target size={14} className="text-indigo-500" />
                  {t.roleLevelInsights}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {data.role_insights.map((insight, i) => (
                    <div key={i} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-sm text-slate-700">
                      {insight}
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-4 bg-slate-900 rounded-xl text-white space-y-2">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Lightbulb size={14} className="text-amber-400" />
                  {t.idealProfile}
                </h3>
                <p className="text-sm leading-relaxed text-slate-200 italic">
                  "{data.ideal_candidate_profile}"
                </p>
              </section>
            </div>
          </div>
        </div>

        {/* Column 3: Execution Strategy */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-border-theme rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-border-theme font-semibold text-sm bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-accent" />
                {t.executionStrategy}
              </div>
              <button
                onClick={() => onRebuild(data)}
                className="flex items-center gap-1.5 px-3 py-1 bg-accent text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Wand2 size={12} />
                {t.rebuildResume}
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="p-5 bg-accent/5 border border-accent/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-bold text-accent uppercase tracking-widest">{t.positioning}</h4>
                  <CopyButton text={data.strategy} label={t.copy} />
                </div>
                <p className="text-sm text-text-main leading-relaxed font-medium">
                  {data.strategy}
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <FileText size={14} />
                  {t.resumeImprovements}
                </h4>
                <div className="space-y-2">
                  {data.resume_improvements.map((improvement, i) => (
                    <div key={i} className="flex gap-3 p-3 border border-border-theme rounded-lg bg-white shadow-sm">
                      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-xs text-text-main leading-normal">{improvement}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-success-theme" />
                  {t.actionableNextSteps}
                </h4>
                <div className="space-y-2">
                  {data.actionable_next_steps.map((step, i) => (
                    <div key={i} className="flex gap-3 p-3 border border-border-theme rounded-lg bg-emerald-50/30">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[10px] font-bold shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-xs text-text-main leading-normal font-medium">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border-theme">
                <div className="flex items-center justify-between p-4 bg-success-theme/10 rounded-xl border border-success-theme/20">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-success-theme uppercase tracking-widest">{t.nextStep}</span>
                    <p className="text-sm font-bold text-text-main">{data.next_action}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-success-theme flex items-center justify-center text-white shadow-lg shadow-success-theme/20">
                    <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
