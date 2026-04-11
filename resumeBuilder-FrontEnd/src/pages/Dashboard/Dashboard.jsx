import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserResumes, createResume, deleteResume } from '../../api/resumeApi';
import { Plus, Trash2, Edit3, Clock, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import Modal from '../../components/Modal/Modal';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

export default function Dashboard() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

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
      const res = await createResume({ title: newTitle.trim() });
      toast.success('Resume created!');
      setCreateModal(false);
      setNewTitle('');
      navigate(`/resume/${res.data._id}/edit`);
    } catch (err) {
      toast.error('Failed to create resume');
    } finally {
      setCreating(false);
    }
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
          <button onClick={() => setCreateModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            New Resume
          </button>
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
            <button onClick={() => setCreateModal(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={18} />
              Create Your First Resume
            </button>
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
            {resumes.map((resume) => (
              <div key={resume._id} className="card overflow-hidden group">
                {/* Thumbnail */}
                <div className="h-40 bg-gradient-to-br from-beige to-sand/50 flex items-center justify-center relative">
                  {resume.thumbnailLink ? (
                    <img src={resume.thumbnailLink} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <FileText size={40} className="text-tan" />
                  )}
                  <div className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/10 transition-colors" />
                </div>
                {/* Info */}
                <div className="p-5">
                  <h3 className="font-serif text-lg font-semibold text-espresso mb-1 truncate">{resume.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-warm-gray mb-4">
                    <Clock size={12} />
                    {formatDate(resume.updatedAt)}
                  </div>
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
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={createModal} onClose={() => { setCreateModal(false); setNewTitle(''); }} title="Create New Resume">
        <div className="space-y-4">
          <div>
            <label className="label">Resume Title</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input-field"
              placeholder="e.g. Software Engineer Resume"
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setCreateModal(false); setNewTitle(''); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleCreate} disabled={creating} className="btn-primary flex-1">
              {creating ? 'Creating…' : 'Create'}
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
