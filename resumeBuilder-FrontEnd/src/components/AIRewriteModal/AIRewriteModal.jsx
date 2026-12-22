import { useState, useEffect, useMemo } from 'react';
import { Sparkles, Check, X, RotateCcw, MinusCircle, PlusCircle, Scissors } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../Modal/Modal';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import { rewriteTextWithAI } from '../../api/aiApi';
import { computeWordDiff, countWords } from '../../utils/wordDiff';

const MODES = [
  { id: 'trim_and_improve', label: 'Trim & Improve', desc: 'Balanced tightening & action verbs' },
  { id: 'concise', label: 'Make Concise', desc: 'Aggressively cut filler & repetition' },
  { id: 'ats_impact', label: 'ATS Impact', desc: 'Stronger phrasing & role alignment' },
];

export default function AIRewriteModal({
  isOpen,
  onClose,
  fieldLabel,
  originalText,
  careerTrack,
  targetRole,
  jobDescription,
  onApprove,
}) {
  const [mode, setMode] = useState('trim_and_improve');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('diff'); // 'diff' | 'compare'

  const runRewrite = async (selectedMode = mode) => {
    if (!originalText || !originalText.trim()) {
      setError('Add some text to this field first before rewriting.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await rewriteTextWithAI({
        fieldLabel,
        originalText,
        careerTrack,
        targetRole,
        jobDescription,
        mode: selectedMode,
      });
      setResult(res.data);
      setEditedText(res.data.rewrittenText || '');
    } catch (err) {
      const msg = typeof err.response?.data === 'string'
        ? err.response.data
        : err.response?.data?.message || 'Failed to generate AI rewrite. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setEditedText('');
      setError('');
      setMode('trim_and_improve');
      setViewMode('diff');
      if (originalText && originalText.trim()) {
        runRewrite('trim_and_improve');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, fieldLabel, originalText]);

  const diffTokens = useMemo(
    () => computeWordDiff(originalText || '', editedText || ''),
    [originalText, editedText]
  );

  const originalWords = countWords(originalText);
  const newWords = countWords(editedText);
  const deltaWords = newWords - originalWords;
  const pctChange = originalWords > 0 ? Math.round((deltaWords / originalWords) * 100) : 0;

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    runRewrite(nextMode);
  };

  const handleApprove = () => {
    if (!editedText.trim()) {
      toast.error('Rewritten text cannot be empty');
      return;
    }
    onApprove(editedText.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`AI Trim & Rewrite · ${fieldLabel || 'Field'}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sand/50">
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={loading}
                onClick={() => handleModeChange(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  mode === m.id
                    ? 'bg-brown text-white border-brown'
                    : 'bg-white text-brown-dark border-sand hover:bg-beige'
                }`}
                title={m.desc}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => runRewrite(mode)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brown hover:text-brown-dark disabled:opacity-50"
          >
            <RotateCcw size={13} /> Regenerate
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <LoadingSpinner size="md" />
            <p className="text-sm text-espresso font-medium animate-pulse">
              Trimming filler words and polishing your phrasing…
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => runRewrite(mode)}
              className="btn-secondary !py-1.5 !px-3 text-xs"
            >
              Try Again
            </button>
          </div>
        ) : result ? (
          <div className="space-y-4">
            {/* Word Count & View Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-beige/60 border border-sand/70 rounded-xl px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Scissors size={14} className="text-brown" />
                <span className="text-brown-dark">
                  <strong>{originalWords}</strong> → <strong>{newWords}</strong> words
                </span>
                {deltaWords !== 0 && (
                  <span
                    className={`font-semibold px-2 py-0.5 rounded-full ${
                      deltaWords < 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {deltaWords > 0 ? `+${deltaWords}` : deltaWords} words ({pctChange > 0 ? `+${pctChange}` : pctChange}%)
                  </span>
                )}
              </div>
              <div className="flex gap-1 bg-white rounded-lg p-0.5 border border-sand">
                <button
                  type="button"
                  onClick={() => setViewMode('diff')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    viewMode === 'diff' ? 'bg-brown text-white' : 'text-warm-gray hover:text-espresso'
                  }`}
                >
                  Highlighted Diff
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compare')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    viewMode === 'compare' ? 'bg-brown text-white' : 'text-warm-gray hover:text-espresso'
                  }`}
                >
                  Side by Side
                </button>
              </div>
            </div>

            {/* Diff or Side-by-Side Comparison */}
            {viewMode === 'diff' ? (
              <div className="rounded-xl border border-sand bg-white p-4">
                <div className="flex items-center gap-4 text-[11px] text-warm-gray mb-2.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-300 inline-block" /> Removed
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-100 border border-emerald-300 inline-block" /> Added / Improved
                  </span>
                </div>
                <p className="text-sm leading-7 text-espresso">
                  {diffTokens.map((tok, idx) => (
                    <span
                      key={idx}
                      className={
                        tok.type === 'removed'
                          ? 'bg-red-100 text-red-700 line-through decoration-red-500 px-0.5 rounded mx-[1px]'
                          : tok.type === 'added'
                            ? 'bg-emerald-100 text-emerald-800 font-medium px-0.5 rounded mx-[1px]'
                            : ''
                      }
                    >
                      {tok.value}{' '}
                    </span>
                  ))}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-red-200 bg-red-50/40 p-3.5">
                  <span className="text-[11px] font-semibold uppercase text-red-700 block mb-1.5">Original</span>
                  <p className="text-xs text-brown-dark leading-relaxed whitespace-pre-wrap">{originalText}</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                  <span className="text-[11px] font-semibold uppercase text-emerald-700 block mb-1.5">AI Rewritten</span>
                  <p className="text-xs text-espresso leading-relaxed whitespace-pre-wrap">{editedText}</p>
                </div>
              </div>
            )}

            {/* What Was Removed vs Added / Improved */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-red-200/70 bg-red-50/30 p-3">
                <h5 className="text-xs font-semibold text-red-700 flex items-center gap-1.5 mb-2">
                  <MinusCircle size={13} /> Removed / Trimmed
                </h5>
                {result.removedItems?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {result.removedItems.map((item, i) => (
                      <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-red-200 text-red-700 line-through">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-warm-gray">No major filler phrases flagged.</p>
                )}
              </div>

              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-3">
                <h5 className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5 mb-2">
                  <PlusCircle size={13} /> Added / Improved
                </h5>
                {result.addedOrImproved?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {result.addedOrImproved.map((item, i) => (
                      <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-800">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-warm-gray">General clarity & tightness improved.</p>
                )}
              </div>
            </div>

            {result.rationale && (
              <div className="rounded-lg bg-beige/60 border border-sand px-3.5 py-2.5 text-xs text-brown-dark flex gap-2">
                <Sparkles size={14} className="text-accent flex-shrink-0 mt-0.5" />
                <p>
                  <strong className="text-espresso">Why this helps:</strong> {result.rationale}
                </p>
              </div>
            )}

            {/* Editable Draft Before Approval */}
            <div>
              <label className="text-xs font-medium text-warm-gray mb-1 block">
                Final text to apply (you can tweak it before approving):
              </label>
              <textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="input-field min-h-[90px] text-sm resize-y"
              />
            </div>

            {/* Explicit Approval Buttons */}
            <div className="sticky -bottom-5 bg-white flex flex-wrap gap-3 pt-3 pb-1 border-t border-sand/50">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1 flex items-center justify-center gap-1.5"
              >
                <X size={15} /> Keep Original
              </button>
              <button
                type="button"
                onClick={handleApprove}
                className="btn-primary flex-1 flex items-center justify-center gap-1.5"
              >
                <Check size={15} /> Approve & Apply to Resume
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
