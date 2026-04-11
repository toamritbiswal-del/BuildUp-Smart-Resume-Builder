import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getResumeById, updateResume, uploadResumeImages } from '../../api/resumeApi';
import { getTemplates } from '../../api/templateApi';
import { useAuth } from '../../context/AuthContext';
import {
  User, Mail, Phone, MapPin, Globe,
  Briefcase, GraduationCap, Code2, FolderOpen, Award, Languages, Heart,
  Plus, Trash2, Eye, Save, ChevronLeft, Palette, Lock, Sparkles
} from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import AIAssistantModal from '../../components/AIAssistantModal/AIAssistantModal';
import Template1 from '../../components/ResumeTemplates/Template1';
import Template2 from '../../components/ResumeTemplates/Template2';
import Template3 from '../../components/ResumeTemplates/Template3';

const TABS = [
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

  useEffect(() => {
    loadResume();
    loadTemplates();
  }, [id]);

  const loadResume = async () => {
    try {
      const res = await getResumeById(id);
      setResume(res.data);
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
      const res = await updateResume(id, updatedData);
      setResume(res.data);
      toast.success('Saved', { duration: 1500, icon: '✓' });
    } catch (err) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  }, [id]);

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
    try {
      const stringified = JSON.stringify(resume);
      if (stringified.includes(rec.originalText)) {
        const updatedStr = stringified.replace(rec.originalText, rec.suggestedText);
        setResume(JSON.parse(updatedStr));
        toast.success('Successfully applied! Please review your form.');
      } else {
        toast.error('Could not auto-apply. Please manually copy the suggestion to the correct field.', { duration: 4000 });
      }
    } catch (e) {
      toast.error('Could not auto-apply. Please manually copy the suggestion.');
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
              onClick={() => setShowAIAssistant(true)}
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
                </button>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}>
            {activeTab === 'profile' && (
              <div className="space-y-4">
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
                  <label className="label">Summary</label>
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
                  { key: 'description', label: 'Description', type: 'textarea' },
                ]}
                emptyItem={{ role: '', company: '', location: '', startDate: '', endDate: '', description: '' }}
                addLabel="Add Experience"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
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
                  { key: 'description', label: 'Description', type: 'textarea' },
                  { key: 'gitHubUrl', label: 'GitHub URL' },
                ]}
                emptyItem={{ name: '', description: '', gitHubUrl: '' }}
                addLabel="Add Project"
                updateListItem={updateListItem}
                addListItem={addListItem}
                removeListItem={removeListItem}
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
        <div className="hidden lg:block lg:w-1/2 bg-sand/20 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 130px)' }}>
          <div className="p-8 flex justify-center">
            <div className="w-full max-w-[210mm] bg-white shadow-elevated rounded-lg overflow-hidden" id="resume-preview">
              <TemplateComponent resume={resume} />
            </div>
          </div>
        </div>
      </div>

      <AIAssistantModal 
        isOpen={showAIAssistant} 
        onClose={() => setShowAIAssistant(false)} 
        currentResume={resume} 
        onResumeParsed={handleResumeParsed} 
        applyRecommendation={applyRecommendation} 
      />
    </div>
  );
}

/* Reusable List Section Component */
function ListSection({ items, section, fields, emptyItem, addLabel, updateListItem, addListItem, removeListItem, compact }) {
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
                <label className="text-xs font-medium text-warm-gray mb-1 block">{f.label}</label>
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
