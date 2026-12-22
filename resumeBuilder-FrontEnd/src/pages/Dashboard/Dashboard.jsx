import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserResumes, createResume, updateResume, deleteResume } from '../../api/resumeApi';
import { parsePdfResume } from '../../api/aiApi';
import { Plus, Trash2, Edit3, Clock, FileText, Target, Lightbulb, ChevronDown, ChevronUp, Upload, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import Modal from '../../components/Modal/Modal';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import ATSScoreRing from '../../components/ATSScoreRing/ATSScoreRing';
import { evaluateResumeATS, CAREER_TRACKS, SAMPLE_JDS } from '../../utils/atsScoringEngine';

export default function Dashboard() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [careerTrack, setCareerTrack] = useState('new_joiner');
  const [showJdSection, setShowJdSection] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [showPdfSection, setShowPdfSection] = useState(false);
  const [resumePdfFile, setResumePdfFile] = useState(null);
  const [createStatusText, setCreateStatusText] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const resetCreateForm = () => {
    setNewTitle('');
    setCareerTrack('new_joiner');
    setShowJdSection(false);
    setTargetRole('');
    setTargetCompany('');
    setJobDescription('');
    setShowPdfSection(false);
    setResumePdfFile(null);
    setCreateStatusText('');
  };

  const openCreateWithPdf = () => {
    resetCreateForm();
    setShowPdfSection(true);
    setCreateModal(true);
  };

  const handlePdfSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please select a PDF file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('PDF file must be 10MB or smaller');
      return;
    }
    setResumePdfFile(file);
    if (!newTitle.trim()) {
      const derivedTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
      if (derivedTitle) setNewTitle(derivedTitle);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await getUserResumes();
      setResumes(res.data);
    } catch (err) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      toast.error('Please enter a title');
      return;
    }
    setCreating(true);
    try {
      let parsedFields = null;
      if (resumePdfFile) {
        setCreateStatusText('Parsing previous resume…');
        const formData = new FormData();
        formData.append('file', resumePdfFile);
        const parseRes = await parsePdfResume(formData);
        parsedFields = parseRes.data;
      }

      setCreateStatusText('Creating resume…');
      const payload = {
        title: newTitle.trim(),
        careerTrack,
        targetRole: targetRole.trim() || undefined,
        targetCompany: targetCompany.trim() || undefined,
        jobDescription: jobDescription.trim() || undefined,
      };
      const res = await createResume(payload);
      const newResumeId = res.data._id;

      if (parsedFields) {
        setCreateStatusText('Auto-filling fields…');
        const merged = {
          ...res.data,
          profileInfo: parsedFields.profileInfo || res.data.profileInfo,
          contactInfo: parsedFields.contactInfo || res.data.contactInfo,
          education: parsedFields.education || res.data.education,
          workExperience: parsedFields.workExperience || res.data.workExperience,
          skills: parsedFields.skills || res.data.skills,
          projects: parsedFields.projects || res.data.projects,
          certifications: parsedFields.certifications || res.data.certifications,
          languages: parsedFields.languages || res.data.languages,
          interests: parsedFields.interests || res.data.interests,
        };
        const snapshot = evaluateResumeATS(merged);
        await updateResume(newResumeId, {
          ...merged,
          atsSnapshot: {
            overallScore: snapshot.overallScore,
            jdMatchScore: snapshot.jdMatchScore,
            matchedKeywords: snapshot.keywordAnalysis.matched.length,
            totalKeywords: snapshot.keywordAnalysis.jdKeywords.length,
            grade: snapshot.grade.label,
            updatedAt: new Date().toISOString(),
          },
        });
      }

      if (parsedFields && jobDescription.trim()) {
        toast.success('Resume imported & scored against your JD!');
      } else if (parsedFields) {
        toast.success('Previous resume imported! Review your fields.');
      } else if (jobDescription.trim()) {
        toast.success('Resume created with live JD matching!');
      } else {
        toast.success('Resume created!');
      }
      setCreateModal(false);
      resetCreateForm();
      navigate(`/resume/${newResumeId}/edit`);
    } catch (err) {
      const data = err.response?.data;
      const msg = typeof data === 'string'
        ? data
        : data?.message || (resumePdfFile ? 'Failed to parse PDF. Try another file or remove it to start blank.' : 'Failed to create resume');
      toast.error(msg);
    } finally {
      setCreating(false);
      setCreateStatusText('');
    }
  };

  const applySampleJd = (sample) => {
    if (!newTitle.trim()) setNewTitle(`${sample.role} Resume`);
    setCareerTrack(sample.track);
    setTargetRole(sample.role);
    setTargetCompany(sample.company);
    setJobDescription(sample.jd);
    setShowJdSection(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteResume(id);
      setResumes(resumes.filter((r) => r._id !== id));
      toast.success('Resume deleted');
      setDeleteModal(null);
    } catch (err) {
      toast.error('Failed to delete resume');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-espresso">My Resumes</h1>
            <p className="text-warm-gray mt-1">Create, edit, and manage your resumes</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={openCreateWithPdf} className="btn-secondary !py-2.5 !px-4 flex items-center gap-2 text-sm">
              <Upload size={16} />
              <span className="hidden sm:inline">Import PDF</span>
            </button>
            <button onClick={() => setCreateModal(true)} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              New Resume
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : resumes.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 bg-beige rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FileText size={36} className="text-tan" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-espresso mb-2">No resumes yet</h3>
            <p className="text-warm-gray mb-6 max-w-sm mx-auto">
              Create your first resume and start making an impression.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={openCreateWithPdf} className="btn-secondary inline-flex items-center gap-2">
                <Upload size={18} />
                Upload Previous Resume
              </button>
              <button onClick={() => setCreateModal(true)} className="btn-primary inline-flex items-center gap-2">
                <Plus size={18} />
                Create Your First Resume
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Create New Card */}
            <button
              onClick={() => setCreateModal(true)}
              className="card border-2 border-dashed border-sand hover:border-tan p-8 flex flex-col items-center justify-center gap-3 min-h-[260px] group"
            >
              <div className="w-14 h-14 bg-beige rounded-xl flex items-center justify-center group-hover:bg-sand transition-colors">
                <Plus size={24} className="text-brown" />
              </div>
              <span className="text-brown font-medium">New Resume</span>
            </button>

            {/* Resume Cards */}
            {resumes.map((resume) => {
              const ats = evaluateResumeATS(resume);
              const trackMeta = CAREER_TRACKS.find((t) => t.id === resume.careerTrack);
              return (
                <div key={resume._id} className="card overflow-hidden group">
                  {/* Thumbnail */}
                  <div className="h-40 bg-gradient-to-br from-beige to-sand/50 flex items-center justify-center relative">
                    {resume.thumbnailLink ? (
                      <img src={resume.thumbnailLink} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <FileText size={40} className="text-tan" />
                    )}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur rounded-full px-2 py-1 shadow-sm border border-sand/60">
                      <ATSScoreRing score={ats.overallScore} size={32} strokeWidth={3} />
                    </div>
                    {trackMeta && (
                      <span className="absolute top-3 left-3 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/90 text-brown-dark border border-sand/60">
                        {trackMeta.shortLabel}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/10 transition-colors" />
                  </div>
                  {/* Info */}
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-semibold text-espresso mb-1 truncate">{resume.title}</h3>
                    {resume.targetRole && (
                      <p className="text-xs text-brown flex items-center gap-1 mb-1 truncate">
                        <Target size={11} /> {resume.targetRole}
                        {resume.targetCompany ? ` · ${resume.targetCompany}` : ''}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs text-warm-gray mb-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} />
                        {formatDate(resume.updatedAt)}
                      </span>
                      <span className={`font-medium ${ats.overallScore >= 70 ? 'text-emerald-700' : ats.overallScore >= 50 ? 'text-amber-700' : 'text-red-600'}`}>
                        ATS {ats.overallScore}%
                      </span>
                    </div>
                    {ats.hasJD && ats.jdMatchScore !== null ? (
                      <div className="mb-4 px-2.5 py-1.5 rounded-lg bg-beige/60 border border-sand/50 flex items-center justify-between text-xs">
                        <span className="text-brown-dark font-medium">JD Match</span>
                        <span className={`font-semibold ${ats.jdMatchScore >= 70 ? 'text-emerald-700' : ats.jdMatchScore >= 50 ? 'text-amber-700' : 'text-red-600'}`}>
                          {ats.jdMatchScore}% ({ats.keywordAnalysis.matched.length}/{ats.keywordAnalysis.jdKeywords.length})
                        </span>
                      </div>
                    ) : (
                      <div className="mb-4 px-2.5 py-1.5 rounded-lg bg-off-white border border-dashed border-sand text-[11px] text-warm-gray">
                        Add a Job Description inside Editor for JD Match %
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/resume/${resume._id}/edit`}
                        className="flex-1 btn-primary !py-2 text-center text-sm flex items-center justify-center gap-1.5"
                      >
                        <Edit3 size={14} />
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteModal(resume._id)}
                        className="p-2 rounded-lg border border-sand hover:bg-red-50 hover:border-red-200 transition-colors"
                      >
                        <Trash2 size={16} className="text-warm-gray hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => { setCreateModal(false); resetCreateForm(); }}
        title="Create New Resume"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div>
            <label className="label">Resume Title</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input-field"
              placeholder="e.g. Software Engineer Resume"
              onKeyDown={(e) => e.key === 'Enter' && !showJdSection && handleCreate()}
              autoFocus
            />
          </div>

          <div>
            <label className="label">Who are you building this resume for?</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CAREER_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setCareerTrack(track.id)}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    careerTrack === track.id
                      ? 'border-brown bg-beige text-espresso'
                      : 'border-sand/70 bg-white text-warm-gray hover:border-tan'
                  }`}
                >
                  <div className="text-xs font-semibold text-espresso">{track.shortLabel}</div>
                  <div className="text-[11px] text-warm-gray leading-snug mt-0.5">{track.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Previous Resume PDF Upload */}
          <div className="rounded-xl border border-sand bg-beige/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowPdfSection((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-beige/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Upload size={16} className="text-brown" />
                <div>
                  <div className="text-sm font-semibold text-espresso">
                    Upload Previous Resume (PDF) <span className="text-xs font-normal text-warm-gray">(Optional)</span>
                  </div>
                  <div className="text-[11px] text-warm-gray">
                    {resumePdfFile ? resumePdfFile.name : 'Auto-fill your details using AI instead of typing from scratch'}
                  </div>
                </div>
              </div>
              {showPdfSection ? <ChevronUp size={16} className="text-warm-gray" /> : <ChevronDown size={16} className="text-warm-gray" />}
            </button>

            {showPdfSection && (
              <div className="px-4 pb-4 pt-3 border-t border-sand/50 bg-white/70">
                {resumePdfFile ? (
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={16} className="text-emerald-700 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-espresso truncate">{resumePdfFile.name}</p>
                        <p className="text-[11px] text-emerald-700">
                          {(resumePdfFile.size / 1024).toFixed(0)} KB · Ready to parse & auto-fill
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setResumePdfFile(null)}
                      className="p-1 rounded-md hover:bg-red-50 text-warm-gray hover:text-red-600 transition-colors"
                      title="Remove PDF"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <label className="block border-2 border-dashed border-sand hover:border-brown rounded-lg p-5 text-center cursor-pointer hover:bg-beige/40 transition-colors">
                    <Upload size={22} className="mx-auto text-brown mb-1.5" />
                    <span className="text-xs font-semibold text-espresso block">Click to choose a previous PDF resume</span>
                    <span className="text-[11px] text-warm-gray">Max 10 MB · Text-based PDFs work best</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={handlePdfSelect}
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Optional Job Description Accordion */}
          <div className="rounded-xl border border-sand bg-beige/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowJdSection((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-beige/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Target size={16} className="text-brown" />
                <div>
                  <div className="text-sm font-semibold text-espresso">
                    Add Target Job Description <span className="text-xs font-normal text-warm-gray">(Optional)</span>
                  </div>
                  <div className="text-[11px] text-warm-gray">
                    Get a real-time JD Match score & missing keyword alerts right as you write
                  </div>
                </div>
              </div>
              {showJdSection ? <ChevronUp size={16} className="text-warm-gray" /> : <ChevronDown size={16} className="text-warm-gray" />}
            </button>

            {showJdSection && (
              <div className="px-4 pb-4 pt-2 border-t border-sand/50 space-y-3 bg-white/70">
                <div className="rounded-lg bg-beige/70 border border-sand p-2.5 flex gap-2 text-xs text-brown-dark">
                  <Lightbulb size={14} className="text-accent flex-shrink-0 mt-0.5" />
                  <p>
                    <strong>Why this helps:</strong> ATS screeners rank candidates on exact keywords and title match from the job posting. Adding the JD tells you what is missing and how fixing each item boosts your shortlisting odds.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="input-field !py-2 text-sm"
                    placeholder="Target Role (e.g. Data Analyst)"
                  />
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    className="input-field !py-2 text-sm"
                    placeholder="Company (optional)"
                  />
                </div>

                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="input-field min-h-[110px] text-sm resize-y"
                  placeholder="Paste the job description here..."
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-warm-gray">Quick sample:</span>
                  {SAMPLE_JDS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => applySampleJd(sample)}
                      className="text-[11px] px-2.5 py-1 rounded-full border border-sand bg-white hover:bg-beige text-brown transition-colors"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={() => { setCreateModal(false); resetCreateForm(); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleCreate} disabled={creating} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
              {creating && <Loader2 size={15} className="animate-spin" />}
              {creating
                ? createStatusText || 'Creating…'
                : resumePdfFile
                  ? 'Import & Create'
                  : jobDescription.trim()
                    ? 'Create & Score'
                    : 'Create Basic Resume'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Resume">
        <p className="text-warm-gray mb-6">Are you sure? This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => handleDelete(deleteModal)}
            className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
