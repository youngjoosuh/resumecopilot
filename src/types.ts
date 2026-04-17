export interface UserBackground {
  major: string;
  experience: string;
  skills: string;
  target_roles: string;
  constraints: string;
  resumeText?: string;
  language: 'en' | 'ko';
}

export interface CompanyInfo {
  company_name: string;
  role: string;
  jd_text: string;
}

export interface AnalysisResponse {
  rejection_reasons: string[];
  improvement_actions: string[];
  ideal_candidate_profile: string;
  hidden_expectations: string[];
  company: string;
  role: string;
  decision: 'APPLY' | 'SKIP' | 'REVISIT';
  fit_score: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  key_reasons: string[];
  strengths: string[];
  gaps: string[];
  risks: string[];
  strategy: string;
  resume_bullets: string[];
  next_action: string;
  resume_gap_analysis: string[];
  resume_improvements: string[];
  role_insights: string[];
  actionable_next_steps: string[];
  hiring_probability: number; // 0-100
}

export interface ComparisonResult {
  recommendation: string;
  rankings: {
    company_name: string;
    rank: number;
    reason: string;
  }[];
  comparison_summary: string;
}
