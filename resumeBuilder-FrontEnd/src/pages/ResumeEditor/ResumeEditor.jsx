import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getResumeById, updateResume, uploadResumeImages } from '../../api/resumeApi';
import { getTemplates } from '../../api/templateApi';
import { useAuth } from '../../context/AuthContext';
import {
  User, Mail, Phone, MapPin, Globe,
  Briefcase, GraduationCap, Code2, FolderOpen, Award, Languages, Heart,
  Plus, Trash2, Eye, Save, ChevronLeft, Palette, Lock, Sparkles,
  Gauge, FileSearch, ArrowRight, Target, Upload
} from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import AIAssistantModal from '../../components/AIAssistantModal/AIAssistantModal';
import AIRewriteModal from '../../components/AIRewriteModal/AIRewriteModal';
import ATSScoreRing from '../../components/ATSScoreRing/ATSScoreRing';
import ATSInsightsPanel from '../../components/ATSInsightsPanel/ATSInsightsPanel';
import { evaluateResumeATS } from '../../utils/atsScoringEngine';
import Template1 from '../../components/ResumeTemplates/Template1';
import Template2 from '../../components/ResumeTemplates/Template2';
import Template3 from '../../components/ResumeTemplates/Template3';

const TABS = [
  { key: 'ats', label: 'ATS Coach', icon: Gauge },
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'contact', label: 'Contact', icon: Mail },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'skills', label: 'Skills', icon: Code2 },
  { key: 'projects', label: 'Projects', icon: FolderOpen },
  { key: 'certifications', label: 'Certifications', icon: Award },
  { key: 'languages', label: 'Languages', icon: Languages },
  { key: 'interests', label: 'Interests', icon: Heart },
  { key: 'template', label: 'Template', icon: Palette },
];

const TEMPLATE_MAP = { template1: Template1, template2: Template2, template3: Template3 };

export default function ResumeEditor() {
  const { id } = useParams();
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [templateInfo, setTemplateInfo] = useState(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState('upload');
  const [showAtsPreview, setShowAtsPreview] = useState(false);
  const [baselineScore, setBaselineScore] = useState(null);
  const [rewriteTarget, setRewriteTarget] = useState(null); // { fieldLabel, originalText, onApprove }

  const atsReport = useMemo(() => evaluateResumeATS(resume), [resume]);
  const issueCount = useMemo(
    () => atsReport.insights.filter((i) => i.severity === 'critical' || i.severity === 'warning').length,
    [atsReport.insights]
  );
  const scoreDelta = baselineScore !== null ? atsReport.combinedScore - baselineScore : 0;

  useEffect(() => {
    loadResume();
    loadTemplates();
  }, [id]);

  const loadResume = async () => {
    try {
      const res = await getResumeById(id);
      setResume(res.data);
      const initialReport = evaluateResumeATS(res.data);
      setBaselineScore((prev) => (prev === null ? initialReport.combinedScore : prev));
    } catch (err) {
      toast.error('Failed to load resume');
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const res = await getTemplates();
      setTemplateInfo(res.data);
    } catch (err) {
      console.error('Failed to load templates');
    }
  };

  const saveResume = useCallback(async (updatedData) => {
    setSaving(true);
    try {
      const snapshot = evaluateResumeATS(updatedData);
      const payload = {
        ...updatedData,
        atsSnapshot: {
          overallScore: snapshot.overallScore,
          jdMatchScore: snapshot.jdMatchScore,
          matchedKeywords: snapshot.keywordAnalysis.matched.length,
          totalKeywords: snapshot.keywordAnalysis.jdKeywords.length,
          grade: snapshot.grade.label,
          updatedAt: new Date().toISOString(),
        },
      };
      const res = await updateResume(id, payload);
      setResume(res.data);
      toast.success('Saved', { duration: 1500, icon: '✓' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }, [id]);

  const updateRootField = (field, value) => {
    setResume((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkillKeyword = (keyword) => {
    const clean = String(keyword || '').trim();
    if (!clean) return;
    setResume((prev) => {
      const currentSkills = prev.skills || [];
      const exists = currentSkills.some((s) => s?.name?.trim().toLowerCase() === clean.toLowerCase());
      if (exists) {
        toast('Skill already added', { icon: 'ℹ️' });
        return prev;
      }
      toast.success(`Added "${clean}" to Skills`);
      return {
        ...prev,
        skills: [...currentSkills, { name: clean, level: 'Intermediate' }],
      };
    });
  };

  const updateField = (section, field, value) => {
    const updated = { ...resume };
    if (field) {
      updated[section] = { ...updated[section], [field]: value };
    } else {
      updated[section] = value;
    }
    setResume(updated);
  };

  const updateListItem = (section, index, field, value) => {
    const updated = { ...resume };
    const list = [...(updated[section] || [])];
    list[index] = { ...list[index], [field]: value };
    updated[section] = list;
    setResume(updated);
  };

  const addListItem = (section, emptyItem) => {
    const updated = { ...resume };
    updated[section] = [...(updated[section] || []), emptyItem];
    setResume(updated);
  };

  const removeListItem = (section, index) => {
    const updated = { ...resume };
    updated[section] = updated[section].filter((_, i) => i !== index);
    setResume(updated);
  };

  const handleSave = () => saveResume(resume);

  const handleResumeParsed = (parsedData) => {
    setResume(prev => ({
      ...prev,
      profileInfo: parsedData.profileInfo || prev.profileInfo,
      contactInfo: parsedData.contactInfo || prev.contactInfo,
      education: parsedData.education || prev.education,
      workExperience: parsedData.workExperience || prev.workExperience,
      skills: parsedData.skills || prev.skills,
      projects: parsedData.projects || prev.projects,
      certifications: parsedData.certifications || prev.certifications,
      languages: parsedData.languages || prev.languages,
      interests: parsedData.interests || prev.interests,
    }));
  };

  const applyRecommendation = (rec) => {
    if (!rec?.originalText || typeof rec.originalText !== 'string' || typeof rec.suggestedText !== 'string') {
      toast.error('Invalid suggestion payload.');
      return;
    }

    const PROTECTED_KEYS = new Set(['_id', 'id', 'userId', 'template', 'thumbnailLink', 'profilePreviewUrl', 'createdAt', 'updatedAt']);
    let replaced = false;

    const replaceFirstInValue = (val) => {
      if (replaced || val === null || val === undefined) return val;
      if (typeof val === 'string') {
        if (val.includes(rec.originalText)) {
          replaced = true;
          return val.replace(rec.originalText, () => rec.suggestedText);
        }
        return val;
      }
      if (Array.isArray(val)) {
        return val.map((item) => replaceFirstInValue(item));
      }
      if (typeof val === 'object') {
        const next = {};
        for (const [key, entry] of Object.entries(val)) {
          next[key] = PROTECTED_KEYS.has(key) ? entry : replaceFirstInValue(entry);
        }
        return next;
      }
      return val;
    };

    const updated = replaceFirstInValue(resume);
    if (replaced) {
      setResume(updated);
      toast.success('Successfully applied! Please review your form.');
    } else {
      toast.error('Could not auto-apply. Please manually copy the suggestion to the correct field.', { duration: 4000 });
    }
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append(type, file);
    try {
      const res = await uploadResumeImages(id, formData);
      toast.success('Image uploaded');
      loadResume();
    } catch (err) {
      toast.error('Failed to upload image');
    }
  };

  const selectedTemplate = resume?.template?.theme || 'template1';
  const TemplateComponent = TEMPLATE_MAP[selectedTemplate] || Template1;
  const isTemplateActive = (t) => templateInfo?.activeTemplates?.includes(t);

  if (loading) return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <LoadingSpinner size="lg" className="py-32" />
    </div>
  );

  if (!resume) return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-warm-gray">Resume not found</p>
        <Link to="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-beige/30">
      <Navbar />

      {/* Top bar */}
      <div className="bg-white border-b border-sand/60 sticky top-16 z-40">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="p-2 rounded-lg hover:bg-beige transition-colors">
              <ChevronLeft size={18} className="text-brown" />
            </Link>
            <h2 className="font-serif text-lg font-semibold text-espresso truncate max-w-[200px] sm:max-w-none">
              {resume.title}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setAiInitialTab('upload'); setShowAIAssistant(true); }}
              className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-1.5 border-brown text-brown hover:bg-beige"
            >
              <Sparkles size={14} />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>
            <Link to={`/resume/${id}/preview`} className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-1.5">
              <Eye size={14} /> <span className="hidden sm:inline">Preview</span>
            </Link>
            <button onClick={handleSave} disabled={saving} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1.5">
              <Save size={14} />
              {saving ? 'Saving…' : <span className="hidden sm:inline">Save</span>}
            </button>
          </div>
        </div>

        {/* Sticky Live ATS Score Bar */}
        <div className="bg-beige/50 border-t border-sand/50">
          <div className="max-w-[1600px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('ats')}
                className="flex items-center gap-2 hover:opacity-85 transition-opacity text-left"
              >
                <ATSScoreRing
                  score={atsReport.overallScore}
                  size={34}
                  strokeWidth={3.5}
                  label={`ATS ${atsReport.overallScore}/100`}
                  sublabel={atsReport.grade.label}
                />
              </button>

              {atsReport.hasJD && atsReport.jdMatchScore !== null ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('ats')}
                  className="pl-4 border-l border-sand flex items-center gap-2 hover:opacity-85 transition-opacity text-left"
                >
                  <ATSScoreRing
                    score={atsReport.jdMatchScore}
                    size={34}
                    strokeWidth={3.5}
                    label={`JD Match ${atsReport.jdMatchScore}%`}
                    sublabel={`${atsReport.keywordAnalysis.matched.length}/${atsReport.keywordAnalysis.jdKeywords.length} terms`}
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('ats')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-dashed border-brown text-brown hover:bg-beige transition-colors"
                >
                  <Target size={13} /> Add JD for Match Score
                </button>
              )}

              {scoreDelta !== 0 && (
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    scoreDelta > 0
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts live
                </span>
              )}
            </div>

            {atsReport.insights[0] && (
              <button
                type="button"
                onClick={() => setActiveTab('ats')}
                className="hidden md:inline-flex items-center gap-2 text-xs text-brown-dark hover:text-brown bg-white px-3 py-1.5 rounded-full border border-sand/70 transition-colors max-w-md truncate"
              >
                <span className="truncate">
                  <strong>Top tip:</strong> {atsReport.insights[0].title}
                  {atsReport.insights[0].estimatedPoints > 0 ? ` (+${atsReport.insights[0].estimatedPoints} pts)` : ''}
                </span>
                <ArrowRight size={12} className="flex-shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex">
        {/* Left Panel - Editor */}
        <div className="w-full lg:w-1/2 border-r border-sand/40">
          {/* Tabs */}
          <div className="bg-white border-b border-sand/40 overflow-x-auto">
            <div className="flex px-4 min-w-max">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'border-brown text-brown'
                      : 'border-transparent text-warm-gray hover:text-brown-dark'
                  }`}
                >
                  <tab.icon size={14} />
                  {tab.label}
                  {tab.key === 'ats' && issueCount > 0 && (
                    <span className="ml-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {issueCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 240px)' }}>
            {activeTab === 'ats' && (
              <ATSInsightsPanel
                resume={resume}
                atsReport={atsReport}
                onUpdateRootField={updateRootField}
                onAddSkillKeyword={handleAddSkillKeyword}
                onNavigateTab={setActiveTab}
                onOpenDeepAI={() => { setAiInitialTab('analyze'); setShowAIAssistant(true); }}
                onToggleAtsPreview={() => setShowAtsPreview((prev) => !prev)}
                showAtsPreview={showAtsPreview}
              />
            )}

            {activeTab === 'profile' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-beige/60 border border-sand/70">
                  <div>
                    <p className="text-xs font-semibold text-espresso">Have a previous resume?</p>
                    <p className="text-[11px] text-warm-gray">Upload a PDF to auto-fill all fields in seconds.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setAiInitialTab('upload'); setShowAIAssistant(true); }}
                    className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5 flex-shrink-0"
                  >
                    <Upload size={13} /> Upload PDF
                  </button>
                </div>
                <div>
                  <label className="label">Full Name</label>
                  <input className="input-field" value={resume.profileInfo?.fullName || ''} onChange={(e) => updateField('profileInfo', 'fullName', e.target.value)} placeholder="John Doe" />
                </div>
                <div>
                  <label className="label">Designation</label>
                  <input className="input-field" value={resume.profileInfo?.designation || ''} onChange={(e) => updateField('profileInfo', 'designation', e.target.value)} placeholder="Software Engineer" />
                </div>
                <div>
                  <label className="label">Profile Image</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'profileImage')} className="input-field text-sm" />
                  {resume.profileInfo?.profilePreviewUrl && (
                    <img src={resume.profileInfo.profilePreviewUrl} alt="" className="w-20 h-20 rounded-xl object-cover mt-2 border border-sand" />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="label !mb-0">Summary</label>
                    <button
                      type="button"
                      onClick={() => {
                        const text = resume.profileInfo?.summary || '';
                        if (!text.trim()) {
                          toast.error('Write a draft summary first so AI can trim & improve it.');
                          return;
                        }
                        setRewriteTarget({
                          fieldLabel: 'Professional Summary',
                          originalText: text,
                          onApprove: (nextText) => {
                            updateField('profileInfo', 'summary', nextText);
                            toast.success('Approved summary applied!');
                          },
                        });
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-beige border border-sand text-brown hover:bg-sand/70 transition-colors"
                    >
                      <Sparkles size={11} /> Trim & Rewrite with AI
                    </button>
                  </div>
                  <textarea className="input-field min-h-[120px] resize-y" value={resume.profileInfo?.summary || ''} onChange={(e) => updateField('profileInfo', 'summary', e.target.value)} placeholder="Brief professional summary..." />
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-4">
                {[
                  { field: 'email', label: 'Email', icon: Mail, placeholder: 'you@example.com' },
                  { field: 'phone', label: 'Phone', icon: Phone, placeholder: '+91 9876543210' },
                  { field: 'address', label: 'Address', icon: MapPin, placeholder: 'City, Country' },
                  { field: 'linkedin', label: 'LinkedIn', icon: FaLinkedin, placeholder: 'linkedin.com/in/username' },
                  { field: 'github', label: 'GitHub', icon: FaGithub, placeholder: 'github.com/username' },
                  { field: 'portfolioWebsite', label: 'Portfolio', icon: Globe, placeholder: 'yourwebsite.com' },
                ].map(({ field, label, icon: Icon, placeholder }) => (
                  <div key={field}>
                    <label className="label flex items-center gap-1.5"><Icon size={14} />{label}</label>
                    <input className="input-field" value={resume.contactInfo?.[field] || ''} onChange={(e) => updateField('contactInfo', field, e.target.value)} placeholder={placeholder} />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experience' && (
              <ListSection
                items={resume.workExperience || []}
                section="workExperience"
                fields={[
                  { key: 'role', label: 'Job Title' },
                  { key: 'company', label: 'Company' },
                  { key: 'location', label: 'Location' },
                  { key: 'startDate', label: 'Start Date', type: 'month' },
                  { key: 'endDate', label: 'End Date', type: 'month' },
                  { key: 'description', label: 'Description', type: 'textarea', aiRewrite: true },
                ]}
                emptyItem={{ role: '', company: '', location: '', startDate: '', endDate: '', description: '' }}
                addLabel="Add Experience"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
                onRewriteField={(index, key, fieldLabel, originalText) => {
                  if (!originalText?.trim()) {
                    toast.error('Write a draft description first so AI can trim & improve it.');
                    return;
                  }
                  setRewriteTarget({
                    fieldLabel: `Experience #${index + 1} · ${fieldLabel}`,
                    originalText,
                    onApprove: (nextText) => {
                      updateListItem('workExperience', index, key, nextText);
                      toast.success('Approved experience rewrite applied!');
                    },
                  });
                }}
              />
            )}

            {activeTab === 'education' && (
              <ListSection
                items={resume.education || []}
                section="education"
                fields={[
                  { key: 'degree', label: 'Degree' },
                  { key: 'institution', label: 'Institution' },
                  { key: 'location', label: 'Location' },
                  { key: 'startDate', label: 'Start Date', type: 'month' },
                  { key: 'endDate', label: 'End Date', type: 'month' },
                ]}
                emptyItem={{ degree: '', institution: '', location: '', startDate: '', endDate: '' }}
                addLabel="Add Education"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
              />
            )}

            {activeTab === 'skills' && (
              <ListSection
                items={resume.skills || []}
                section="skills"
                fields={[
                  { key: 'name', label: 'Skill' },
                  { key: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] },
                ]}
                emptyItem={{ name: '', level: 'Intermediate' }}
                addLabel="Add Skill"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
                compact
              />
            )}

            {activeTab === 'projects' && (
              <ListSection
                items={resume.projects || []}
                section="projects"
                fields={[
                  { key: 'name', label: 'Project Name' },
                  { key: 'description', label: 'Description', type: 'textarea', aiRewrite: true },
                  { key: 'gitHubUrl', label: 'GitHub URL' },
                ]}
                emptyItem={{ name: '', description: '', gitHubUrl: '' }}
                addLabel="Add Project"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
                onRewriteField={(index, key, fieldLabel, originalText) => {
                  if (!originalText?.trim()) {
                    toast.error('Write a draft description first so AI can trim & improve it.');
                    return;
                  }
                  setRewriteTarget({
                    fieldLabel: `Project #${index + 1} · ${fieldLabel}`,
                    originalText,
                    onApprove: (nextText) => {
                      updateListItem('projects', index, key, nextText);
                      toast.success('Approved project rewrite applied!');
                    },
                  });
                }}
              />
            )}

            {activeTab === 'certifications' && (
              <ListSection
                items={resume.certifications || []}
                section="certifications"
                fields={[
                  { key: 'name', label: 'Certification' },
                  { key: 'issuer', label: 'Issuer' },
                  { key: 'issueDate', label: 'Date', type: 'month' },
                ]}
                emptyItem={{ name: '', issuer: '', issueDate: '' }}
                addLabel="Add Certification"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
              />
            )}

            {activeTab === 'languages' && (
              <ListSection
                items={resume.languages || []}
                section="languages"
                fields={[
                  { key: 'name', label: 'Language' },
                  { key: 'proficiency', label: 'Proficiency', type: 'select', options: ['Basic', 'Conversational', 'Fluent', 'Native'] },
                ]}
                emptyItem={{ name: '', proficiency: 'Fluent' }}
                addLabel="Add Language"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
                compact
              />
            )}

            {activeTab === 'interests' && (
              <ListSection
                items={resume.interests || []}
                section="interests"
                fields={[
                  { key: 'name', label: 'Interest' },
                ]}
                emptyItem={{ name: '' }}
                addLabel="Add Interest"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
                compact
              />
            )}

            {activeTab === 'template' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-espresso mb-4">Choose a Template</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {['template1', 'template2', 'template3'].map((t) => {
                      const labels = { template1: 'Classic Professional', template2: 'Modern Two-Column', template3: 'Creative Minimal' };
                      const active = isTemplateActive(t);
                      const selected = selectedTemplate === t;
                      return (
                        <button
                          key={t}
                          onClick={() => {
                            if (active) {
                              updateField('template', 'theme', t);
                            } else {
                              toast.error('Upgrade to Premium to use this template');
                            }
                          }}
                          className={`relative card p-4 text-center ${selected ? 'ring-2 ring-brown' : ''} ${!active ? 'opacity-60' : ''}`}
                        >
                          <div className="h-32 bg-gradient-to-br from-beige to-sand rounded-lg mb-3 flex items-center justify-center text-3xl font-serif text-tan">
                            {t.replace('template', '#')}
                          </div>
                          <p className="text-sm font-medium text-espresso">{labels[t]}</p>
                          <p className="text-xs text-warm-gray mt-0.5">{t === 'template1' ? 'Free' : 'Premium'}</p>
                          {!active && (
                            <div className="absolute inset-0 bg-white/60 rounded-xl flex items-center justify-center">
                              <Lock size={20} className="text-brown" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-semibold text-espresso mb-4">Color Palette</h3>
                  <div className="flex gap-3 flex-wrap">
                    {['#8B6F47', '#5C4033', '#2D5016', '#1E3A5F', '#6B2D5B', '#333333'].map((color) => (
                      <button
                        key={color}
                        onClick={() => updateField('template', 'colorPalette', [color])}
                        className={`w-10 h-10 rounded-xl border-2 transition-transform hover:scale-110 ${
                          resume.template?.colorPalette?.[0] === color ? 'border-espresso scale-110' : 'border-sand'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Thumbnail</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'thumbnail')} className="input-field text-sm" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="hidden lg:block lg:w-1/2 bg-sand/20 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-sand/40 px-6 py-2 flex items-center justify-between">
            <span className="text-xs font-medium text-brown-dark">
              {showAtsPreview ? 'Plain-Text ATS Parser View' : 'Visual Resume Preview'}
            </span>
            <button
              type="button"
              onClick={() => setShowAtsPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brown hover:text-brown-dark px-2.5 py-1 rounded-md border border-sand bg-beige/40 hover:bg-beige transition-colors"
            >
              {showAtsPreview ? <Eye size={12} /> : <FileSearch size={12} />}
              {showAtsPreview ? 'Visual View' : 'What the ATS Sees'}
            </button>
          </div>
          <div className="p-8 flex justify-center">
            {showAtsPreview ? (
              <div className="w-full max-w-[210mm] bg-white shadow-elevated rounded-lg p-8 border border-sand/60">
                <p className="text-xs text-warm-gray mb-4">
                  This is the linear text order automated ATS parsers (Workday, Greenhouse, Taleo) extract from your resume.
                </p>
                <pre className="whitespace-pre-wrap font-mono text-xs text-espresso leading-relaxed">
                  {atsReport.plainTextPreview || 'Start filling in your details to preview how an ATS reads your resume.'}
                </pre>
              </div>
            ) : (
              <div className="w-full max-w-[210mm] bg-white shadow-elevated rounded-lg overflow-hidden" id="resume-preview">
                <TemplateComponent resume={resume} />
              </div>
            )}
          </div>
        </div>
      </div>

      <AIAssistantModal 
        isOpen={showAIAssistant} 
        onClose={() => setShowAIAssistant(false)} 
        currentResume={resume} 
        onResumeParsed={handleResumeParsed} 
        applyRecommendation={applyRecommendation}
        initialTab={aiInitialTab}
      />

      <AIRewriteModal
        isOpen={!!rewriteTarget}
        onClose={() => setRewriteTarget(null)}
        fieldLabel={rewriteTarget?.fieldLabel}
        originalText={rewriteTarget?.originalText}
        careerTrack={resume?.careerTrack}
        targetRole={resume?.targetRole}
        jobDescription={resume?.jobDescription}
        onApprove={(nextText) => rewriteTarget?.onApprove(nextText)}
      />
    </div>
  );
}

/* Reusable List Section Component */
function ListSection({ items, section, fields, emptyItem, addLabel, updateListItem, addListItem, removeListItem, compact, onRewriteField }) {
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="card p-4 relative group">
          <button
            onClick={() => removeListItem(section, index)}
            className="absolute top-3 right-3 p-1 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 size={14} className="text-red-400" />
          </button>
          <div className={compact ? 'flex gap-3 items-end' : 'space-y-3'}>
            {fields.map((f) => (
              <div key={f.key} className={compact ? 'flex-1' : ''}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="text-xs font-medium text-warm-gray block">{f.label}</label>
                  {f.aiRewrite && onRewriteField && (
                    <button
                      type="button"
                      onClick={() => onRewriteField(index, f.key, f.label, item[f.key] || '')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-beige border border-sand text-brown hover:bg-sand/70 transition-colors"
                    >
                      <Sparkles size={10} /> Trim & Rewrite with AI
                    </button>
                  )}
                </div>
                {f.type === 'textarea' ? (
                  <textarea
                    className="input-field min-h-[80px] resize-y text-sm"
                    value={item[f.key] || ''}
                    onChange={(e) => updateListItem(section, index, f.key, e.target.value)}
                  />
                ) : f.type === 'select' ? (
                  <select
                    className="input-field text-sm"
                    value={item[f.key] || ''}
                    onChange={(e) => updateListItem(section, index, f.key, e.target.value)}
                  >
                    {f.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    type={f.type || 'text'}
                    className="input-field text-sm"
                    value={item[f.key] || ''}
                    onChange={(e) => updateListItem(section, index, f.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={() => addListItem(section, emptyItem)}
        className="btn-secondary !py-2 text-sm w-full flex items-center justify-center gap-1.5"
      >
        <Plus size={14} />
        {addLabel}
      </button>
    </div>
  );
}
