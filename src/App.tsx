import React from 'react';
import { AnalysisForm } from './components/AnalysisForm';
import { AnalysisResult } from './components/AnalysisResult';
import { ResumeRebuilder } from './components/ResumeRebuilder';
import { UserBackground, CompanyInfo, AnalysisResponse, ComparisonResult } from './types';
import { analyzeJobOpportunity, compareJobOpportunities, rebuildResume } from './services/gemini';
import { Compass, Sparkles, Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translations } from './lib/translations';

export default function App() {
  const [analyses, setAnalyses] = React.useState<AnalysisResponse[]>([]);
  const [comparison, setComparison] = React.useState<ComparisonResult | undefined>(undefined);
  const [rebuiltResume, setRebuiltResume] = React.useState<string | null>(null);
  const [activeAnalysisForRebuild, setActiveAnalysisForRebuild] = React.useState<AnalysisResponse | null>(null);
  const [userBackground, setUserBackground] = React.useState<UserBackground | null>(null);
  const [view, setView] = React.useState<'form' | 'result' | 'rebuild'>('form');
  
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [language, setLanguage] = React.useState<'en' | 'ko'>('en');
  
  const t = translations[language];

  const [loadingMessage, setLoadingMessage] = React.useState(t.analyzing);

  React.useEffect(() => {
    if (userBackground) {
      setUserBackground(prev => prev ? { ...prev, language } : null);
    }
  }, [language]);

  React.useEffect(() => {
    if (isLoading) {
      const messages = language === 'en' ? [
        'Analyzing your background...',
        'Parsing job descriptions...',
        'Identifying hidden expectations...',
        'Calculating fit scores...',
        'Generating application strategies...',
        'Optimizing resume bullets...',
        'Comparing opportunities...',
        'Rebuilding your resume...',
        'Finalizing decision...'
      ] : [
        '배경 분석 중...',
        '직무 기술서 파싱 중...',
        '숨겨진 기대치 식별 중...',
        '적합도 점수 계산 중...',
        '지원 전략 생성 중...',
        '이력서 항목 최적화 중...',
        '기회 비교 중...',
        '이력서 재구성 중...',
        '최종 결정 중...'
      ];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % messages.length;
        setLoadingMessage(messages[i]);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoading, language]);

  const handleAnalyze = async (background: UserBackground, companies: CompanyInfo[]) => {
    setIsLoading(true);
    setError(null);
    setUserBackground(background);
    try {
      const results: AnalysisResponse[] = [];
      
      // Analyze all job opportunities in parallel for better performance
      const analysisPromises = companies.map(company => 
        analyzeJobOpportunity({ ...background, language }, company)
      );
      
      const resultsData = await Promise.all(analysisPromises);
      setAnalyses(resultsData);

      // If multiple jobs, perform comparison
      if (resultsData.length > 1) {
        const compResult = await compareJobOpportunities({ ...background, language }, resultsData);
        setComparison(compResult);
      } else {
        setComparison(undefined);
      }

      setView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError(language === 'en' ? 'Failed to analyze the opportunity. Please try again.' : '분석에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRebuildResume = async (analysis: AnalysisResponse) => {
    if (!userBackground) return;
    
    setIsLoading(true);
    setLoadingMessage(t.rebuildingResume);
    try {
      const result = await rebuildResume(userBackground, analysis);
      setRebuiltResume(result.rebuilt_resume);
      setActiveAnalysisForRebuild(analysis);
      setView('rebuild');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError(language === 'en' ? 'Failed to rebuild resume. Please try again.' : '이력서 재구성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAnalyses([]);
    setComparison(undefined);
    setRebuiltResume(null);
    setActiveAnalysisForRebuild(null);
    setView('form');
    setError(null);
  };

  const handleBackToAnalysis = () => {
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navigation / Header */}
      <header className="h-16 bg-white border-b border-border-theme flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-2 text-accent font-extrabold text-xl">
          <Compass size={24} strokeWidth={2.5} />
          {t.title}
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${language === 'en' ? 'bg-white shadow-sm text-accent' : 'text-text-muted hover:text-text-main'}`}
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('ko')}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${language === 'ko' ? 'bg-white shadow-sm text-accent' : 'text-text-muted hover:text-text-main'}`}
            >
              KO
            </button>
          </div>

          <div className="hidden md:flex gap-6 text-[13px] text-text-muted">
            <span>{t.aiStatus}: <strong className="text-success-theme font-bold">● {t.operational}</strong></span>
            <span>{t.model}: <strong className="text-text-main font-bold">Gemini 1.5 Flash/Pro</strong></span>
          </div>
        </div>
      </header>

      <main className="py-12">
        <AnimatePresence mode="wait">
          {view === 'form' ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4 px-4">
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                  {t.subtitle.split('.')[0]}. <span className="text-blue-600">{t.subtitle.split('.')[1]}</span>
                </h1>
                <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                  {t.description}
                </p>
              </div>

              {error && (
                <div className="max-w-4xl mx-auto px-6">
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
                    {error}
                  </div>
                </div>
              )}

              <AnalysisForm onAnalyze={handleAnalyze} isLoading={isLoading} language={language} />
              
              {isLoading && (
                <div className="flex flex-col items-center justify-center gap-4 py-8">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-slate-500 font-medium animate-pulse">{loadingMessage}</p>
                </div>
              )}
            </motion.div>
          ) : view === 'result' ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
            >
              <AnalysisResult 
                results={analyses} 
                comparison={comparison} 
                onReset={handleReset} 
                onRebuild={handleRebuildResume}
                language={language} 
              />
              {isLoading && (
                <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-slate-900 font-bold animate-pulse">{loadingMessage}</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="rebuild"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {activeAnalysisForRebuild && rebuiltResume && userBackground && (
                <ResumeRebuilder
                  analysis={activeAnalysisForRebuild}
                  background={userBackground}
                  rebuiltResume={rebuiltResume}
                  onBack={handleBackToAnalysis}
                  language={language}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-50">
            <Compass size={16} />
            <span className="text-sm font-bold uppercase tracking-widest">{t.title}</span>
          </div>
          <p className="text-slate-400 text-xs">
            {language === 'en' ? 'Built with Gemini 3.1 Pro for advanced career reasoning.' : '고급 커리어 추론을 위해 Gemini 3.1 Pro로 제작되었습니다.'}
          </p>
        </div>
      </footer>
    </div>
  );
}
