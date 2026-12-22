import { useState, useEffect } from 'react';
import { Upload, Sparkles, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../Modal/Modal';
import { parsePdfResume, analyzeResume } from '../../api/aiApi';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

export default function AIAssistantModal({ isOpen, onClose, currentResume, onResumeParsed, applyRecommendation, initialTab = 'upload' }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'upload' | 'analyze'
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState(currentResume?.jobDescription || '');
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      if (currentResume?.jobDescription) {
        setJobDescription(currentResume.jobDescription);
      }
    }
  }, [isOpen, initialTab, currentResume?.jobDescription]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleParsePdf = async () => {
    if (!file) return toast.error('Please select a PDF file');
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await parsePdfResume(formData);
      onResumeParsed(res.data);
      toast.success('Resume converted! Form updated.');
      onClose();
    } catch (err) {
      toast.error('Failed to parse PDF.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription || jobDescription.trim().length < 20) {
      return toast.error('Please provide a valid Job Description to analyze');
    }
    setLoading(true);
    try {
      // Create a flat text representation of the current resume
      const resumeText = JSON.stringify(currentResume);
      const res = await analyzeResume({ resumeText, jobDescription });
      setAnalysisResult(res.data);
    } catch (err) {
      toast.error('Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="✨ AI Assistant" maxWidth="max-w-3xl">
      <div className="flex gap-4 border-b border-sand/50 pb-4 mb-4">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'upload' ? 'bg-brown text-white' : 'text-warm-gray hover:bg-beige'
          }`}
        >
          <Upload size={16} /> Import from PDF
        </button>
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'analyze' ? 'bg-brown text-white' : 'text-warm-gray hover:bg-beige'
          }`}
        >
          <Sparkles size={16} /> Analyze against JD
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <LoadingSpinner size="md" />
          <p className="text-sm text-espresso font-medium animate-pulse">
            {activeTab === 'upload' ? 'Extracting text and mapping fields...' : 'Analyzing keywords and computing ATS score...'}
          </p>
        </div>
      ) : activeTab === 'upload' ? (
        <div className="space-y-6">
          <p className="text-sm text-warm-gray">
            Upload your existing PDF resume, and our AI will automatically parse it and pre-fill the builder fields.
            <strong> Warning: This will overwrite your current progress!</strong>
          </p>
          <div className="border-2 border-dashed border-sand/60 rounded-xl p-8 text-center hover:bg-beige/50 transition-colors">
            <Upload size={40} className="mx-auto text-brown mb-3" />
            <input type="file" id="resume-upload" accept=".pdf" className="hidden" onChange={handleFileChange} />
            <label htmlFor="resume-upload" className="btn-secondary inline-block cursor-pointer">
              {file ? file.name : 'Choose PDF File'}
            </label>
          </div>
          <button onClick={handleParsePdf} disabled={!file} className="btn-primary w-full justify-center">
            Import and Parse
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {!analysisResult ? (
            <>
              <p className="text-sm text-warm-gray">
                Paste the target job description below. The AI will provide an ATS match score, identify missing skills, and suggest improvements to your bullet points.
              </p>
              <textarea
                className="input-field min-h-[160px] resize-y text-sm"
                placeholder="Paste Job Description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              <button onClick={handleAnalyze} disabled={!jobDescription} className="btn-primary w-full justify-center">
                <Sparkles size={16} className="mr-2" /> Start Analysis
              </button>
            </>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="flex gap-6 items-center">
                {/* Score Meter pseudo-radial */}
                <div className="w-24 h-24 rounded-full border-8 flex items-center justify-center font-serif text-2xl font-bold bg-beige border-brown text-brown">
                  {analysisResult.atsScore}%
                </div>
                <div>
                  <h4 className="font-semibold text-lg text-espresso">ATS Compatibility Score</h4>
                  <p className="text-sm text-warm-gray max-w-sm">
                    {analysisResult.atsScore > 80 ? 'Great match! Your resume covers most requirements.' : 'Your resume needs some work to pass ATS filters.'}
                  </p>
                </div>
              </div>

              {analysisResult.missingSkills && analysisResult.missingSkills.length > 0 && (
                <div>
                  <h4 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                    <XCircle size={16} className="text-red-500" /> Missing Hard Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.missingSkills.map((skill, idx) => (
                      <span key={idx} className="bg-red-50 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-600" /> Recommendations
                  </h4>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {analysisResult.recommendations.map((rec, idx) => (
                      <div key={idx} className="bg-sand/30 rounded-xl p-4 border border-sand">
                        <span className="text-xs uppercase font-bold text-warm-gray block mb-2">{rec.section}</span>
                        <div className="flex flex-col md:flex-row gap-4 items-start">
                          <div className="flex-1 text-sm text-warm-gray line-through decoration-red-300">
                            {rec.originalText}
                          </div>
                          <ChevronRight className="hidden md:block mt-auto mb-auto text-warm-gray flex-shrink-0" />
                          <div className="flex-1 text-sm text-espresso font-medium bg-white p-3 rounded-lg border border-green-200">
                            {rec.suggestedText}
                            <p className="text-xs text-warm-gray mt-2 italic border-t border-sand/50 pt-2">{rec.reason}</p>
                            <button
                               onClick={() => applyRecommendation(rec)}
                               className="mt-3 text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-md hover:bg-green-100 transition-colors w-full text-center"
                            >
                               Apply Suggestion
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={() => setAnalysisResult(null)} className="btn-secondary w-full justify-center">
                Analyze Another JD
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
