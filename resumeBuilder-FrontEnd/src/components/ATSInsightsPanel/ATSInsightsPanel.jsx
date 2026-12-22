import { useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Info, Sparkles, ArrowRight, Plus,
  Target, Lightbulb, ChevronDown, ChevronUp, FileSearch, BookOpen, X
} from 'lucide-react';
import ATSScoreRing from '../ATSScoreRing/ATSScoreRing';
import { CAREER_TRACKS, SAMPLE_JDS } from '../../utils/atsScoringEngine';

const SEVERITY_META = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-red-50/80 border-red-200',
    badge: 'bg-red-100 text-red-700',
    label: 'High Impact',
    iconColor: 'text-red-600',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-50/80 border-amber-200',
    badge: 'bg-amber-100 text-amber-800',
    label: 'Needs Fix',
    iconColor: 'text-amber-600',
  },
  tip: {
    icon: Info,
    bg: 'bg-beige/60 border-sand',
    badge: 'bg-sand/70 text-brown-dark',
    label: 'Quick Win',
    iconColor: 'text-brown',
  },
  good: {
    icon: CheckCircle2,
    bg: 'bg-emerald-50/70 border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-700',
    label: 'Strong',
    iconColor: 'text-emerald-600',
  },
};

export default function ATSInsightsPanel({
  resume,
  atsReport,
  onUpdateRootField,
  onAddSkillKeyword,
  onNavigateTab,
  onOpenDeepAI,
  onToggleAtsPreview,
  showAtsPreview,
}) {
  const [jdExpanded, setJdExpanded] = useState(!atsReport.hasJD);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [dismissedSkills, setDismissedSkills] = useState([]);
  const [expandedLearnSkill, setExpandedLearnSkill] = useState(null);

  const visibleSkillRecs = (atsReport.skillRecommendations || []).filter(
    (rec) => !dismissedSkills.includes(rec.rawTerm)
  );

  const filteredInsights =
    severityFilter === 'all'
      ? atsReport.insights
      : atsReport.insights.filter((i) => i.severity === severityFilter);

  const handleLoadSample = (sample) => {
    onUpdateRootField('careerTrack', sample.track);
    onUpdateRootField('targetRole', sample.role);
    onUpdateRootField('targetCompany', sample.company);
    onUpdateRootField('jobDescription', sample.jd);
    setJdExpanded(true);
  };

  return (
    <div className="space-y-6">
      {/* Score Summary Card */}
      <div className="card p-5 bg-gradient-to-br from-white to-beige/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <ATSScoreRing
              score={atsReport.overallScore}
              size={64}
              strokeWidth={6}
              label="Overall ATS"
              sublabel="Real-time readiness"
            />
            {atsReport.hasJD && atsReport.jdMatchScore !== null && (
              <div className="pl-5 border-l border-sand/60">
                <ATSScoreRing
                  score={atsReport.jdMatchScore}
                  size={64}
                  strokeWidth={6}
                  label="JD Match"
                  sublabel={`${atsReport.keywordAnalysis.matched.length}/${atsReport.keywordAnalysis.jdKeywords.length} keywords`}
                />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onOpenDeepAI}
              className="btn-primary !py-2 !px-3.5 text-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles size={13} /> Deep AI Analysis
            </button>
            <button
              type="button"
              onClick={onToggleAtsPreview}
              className="btn-secondary !py-1.5 !px-3 text-xs flex items-center justify-center gap-1.5"
            >
              <FileSearch size={13} /> {showAtsPreview ? 'Show Visual Resume' : 'What the ATS Sees'}
            </button>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 pt-4 border-t border-sand/40">
          {atsReport.categories.map((cat) => (
            <div key={cat.key}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-brown-dark font-medium">{cat.label}</span>
                <span className="text-warm-gray font-medium">
                  {cat.score}/{cat.max} ({cat.pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-beige overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    cat.pct >= 80 ? 'bg-emerald-600' : cat.pct >= 55 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.max(4, cat.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-warm-gray mt-4">
          Engine: Weighted BM25-inspired ATS model (contact hygiene, career-track structure, quantified impact, readability, skills, and TF/bigram JD matching).
        </p>
      </div>

      {/* Career Track Selector */}
      <div className="card p-4">
        <label className="label mb-2">Career Track (Adjusts ATS Weighting)</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {CAREER_TRACKS.map((track) => {
            const active = (resume.careerTrack || 'new_joiner') === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onUpdateRootField('careerTrack', track.id)}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  active
                    ? 'border-brown bg-beige text-espresso shadow-sm'
                    : 'border-sand/60 bg-white text-warm-gray hover:border-tan'
                }`}
              >
                <div className="text-xs font-semibold text-espresso">{track.shortLabel}</div>
                <div className="text-[11px] text-warm-gray leading-snug mt-0.5">{track.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Target Job Description */}
      <div className="card p-4">
        <button
          type="button"
          onClick={() => setJdExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Target size={16} className="text-brown" />
            <div>
              <h4 className="text-sm font-semibold text-espresso">
                {atsReport.hasJD
                  ? `Target JD: ${resume.targetRole || 'Attached Job Description'}`
                  : 'Add Target Job Description (Optional)'}
              </h4>
              <p className="text-[11px] text-warm-gray">
                {atsReport.hasJD
                  ? 'Editing the JD updates your match score and missing skills instantly.'
                  : 'Unlock real-time keyword matching and role-tailored ATS scoring.'}
              </p>
            </div>
          </div>
          {jdExpanded ? <ChevronUp size={16} className="text-warm-gray" /> : <ChevronDown size={16} className="text-warm-gray" />}
        </button>

        {jdExpanded && (
          <div className="mt-4 pt-3 border-t border-sand/40 space-y-3">
            <div className="bg-beige/70 border border-sand rounded-lg p-3 flex gap-2.5 text-xs text-brown-dark">
              <Lightbulb size={15} className="text-accent flex-shrink-0 mt-0.5" />
              <p>
                <strong>How adding a JD helps:</strong> Company ATS systems rank resumes against the exact keywords, tools, and title in each job posting. Adding the JD lets BuildUp highlight missing hard skills, score your title alignment, and show what fixing each gap will do.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-warm-gray mb-1 block">Target Role</label>
                <input
                  type="text"
                  className="input-field !py-2 text-sm"
                  placeholder="e.g. Junior Software Engineer"
                  value={resume.targetRole || ''}
                  onChange={(e) => onUpdateRootField('targetRole', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-warm-gray mb-1 block">Company (optional)</label>
                <input
                  type="text"
                  className="input-field !py-2 text-sm"
                  placeholder="e.g. Acme Corp"
                  value={resume.targetCompany || ''}
                  onChange={(e) => onUpdateRootField('targetCompany', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-warm-gray mb-1 block">Job Description</label>
              <textarea
                className="input-field min-h-[120px] text-sm resize-y"
                placeholder="Paste the target job description here..."
                value={resume.jobDescription || ''}
                onChange={(e) => onUpdateRootField('jobDescription', e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-warm-gray">Try a sample JD:</span>
              {SAMPLE_JDS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-sand bg-white hover:bg-beige text-brown transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Skills to Add or Learn (Interactive Recommendations) */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="font-serif text-base font-semibold text-espresso flex items-center gap-2">
              <BookOpen size={16} className="text-brown" />
              Skills to Add or Learn ({visibleSkillRecs.length})
            </h4>
            <p className="text-xs text-warm-gray mt-0.5">
              Already know a skill below and forgot to mention it? Click to add it straight to your resume. Don&apos;t know it yet? Open the learning tip to close the gap honestly.
            </p>
          </div>
          {atsReport.hasJD && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-beige text-brown-dark border border-sand">
              JD Match: {atsReport.keywordAnalysis.matchRate}% ({atsReport.keywordAnalysis.matched.length}/{atsReport.keywordAnalysis.jdKeywords.length})
            </span>
          )}
        </div>

        {visibleSkillRecs.length === 0 ? (
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
            <span>Great job! You&apos;ve covered all currently suggested skills.</span>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {visibleSkillRecs.map((rec) => {
              const isLearnOpen = expandedLearnSkill === rec.rawTerm;
              return (
                <div
                  key={rec.rawTerm}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    rec.source === 'jd'
                      ? 'bg-red-50/40 border-red-200/80'
                      : 'bg-beige/30 border-sand/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-espresso">{rec.skill}</span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            rec.source === 'jd'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-sand/70 text-brown-dark'
                          }`}
                        >
                          {rec.source === 'jd' ? 'From Target JD' : 'Role Skill'}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-sand text-emerald-700">
                          +{rec.estimatedPoints} pts
                        </span>
                      </div>
                      <p className="text-xs text-brown-dark mt-1">{rec.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedSkills((prev) => [...prev, rec.rawTerm])}
                      className="p-1 rounded hover:bg-white/80 text-warm-gray hover:text-espresso transition-colors"
                      title="Skip for now"
                    >
                      <X size={13} />
                    </button>
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-sand/50 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onAddSkillKeyword(rec.skill)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brown hover:bg-brown-dark px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Plus size={12} />
                      Already have this? Click here to add
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedLearnSkill(isLearnOpen ? null : rec.rawTerm)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brown hover:text-brown-dark transition-colors"
                    >
                      <Lightbulb size={12} />
                      {isLearnOpen ? 'Hide learn tip' : 'How to learn it'}
                    </button>
                  </div>

                  {isLearnOpen && (
                    <div className="mt-2 p-2.5 rounded-lg bg-white border border-sand text-xs text-brown-dark">
                      <strong className="text-espresso">Suggested action to learn it:</strong> {rec.learnTip}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {atsReport.hasJD && atsReport.keywordAnalysis.matched.length > 0 && (
          <div className="pt-3 border-t border-sand/40">
            <p className="text-xs font-medium text-emerald-700 mb-2">Already matched from JD:</p>
            <div className="flex flex-wrap gap-1.5">
              {atsReport.keywordAnalysis.matched.map((kw) => (
                <span
                  key={kw.term}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  <CheckCircle2 size={11} />
                  {kw.term}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Explainable Insights List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-serif text-base font-semibold text-espresso">
            Actionable Insights ({filteredInsights.length})
          </h4>
          <div className="flex gap-1.5">
            {['all', 'critical', 'warning', 'tip'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setSeverityFilter(filter)}
                className={`text-[11px] px-2.5 py-1 rounded-full capitalize border transition-colors ${
                  severityFilter === filter
                    ? 'bg-brown text-white border-brown'
                    : 'bg-white text-warm-gray border-sand hover:text-brown'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {filteredInsights.map((insight) => {
          const meta = SEVERITY_META[insight.severity] || SEVERITY_META.tip;
          const Icon = meta.icon;
          return (
            <div key={insight.id} className={`rounded-xl border p-4 ${meta.bg}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Icon size={16} className={`${meta.iconColor} flex-shrink-0 mt-0.5`} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-espresso">{insight.title}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${meta.badge}`}>
                        {meta.label}
                      </span>
                      {insight.estimatedPoints > 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-sand text-brown-dark font-semibold">
                          +{insight.estimatedPoints} pts
                        </span>
                      )}
                    </div>
                    <div className="mt-2 space-y-1.5 text-xs text-brown-dark">
                      <p>
                        <strong className="text-espresso">Why this matters:</strong> {insight.why}
                      </p>
                      <p>
                        <strong className="text-espresso">What fixing it does:</strong> {insight.impact}
                      </p>
                      <p>
                        <strong className="text-espresso">Improvement:</strong> {insight.suggestion}
                      </p>
                    </div>
                  </div>
                </div>
                {insight.section && insight.section !== 'ats' && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(insight.section)}
                    className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-medium text-brown hover:text-brown-dark bg-white px-2.5 py-1.5 rounded-lg border border-sand hover:border-brown transition-colors"
                  >
                    Fix <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
