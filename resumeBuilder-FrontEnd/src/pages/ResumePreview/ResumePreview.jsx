import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getResumeById } from '../../api/resumeApi';
import { sendResumeByEmail } from '../../api/emailApi';
import { Download, Mail, ChevronLeft, Send, Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import Modal from '../../components/Modal/Modal';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Template1 from '../../components/ResumeTemplates/Template1';
import Template2 from '../../components/ResumeTemplates/Template2';
import Template3 from '../../components/ResumeTemplates/Template3';

const TEMPLATE_MAP = { template1: Template1, template2: Template2, template3: Template3 };

export default function ResumePreview() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emailModal, setEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({ recipient: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    loadResume();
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

  const generatePDF = async () => {
    const element = previewRef.current;
    if (!element) return null;
    const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    return pdf;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const pdf = await generatePDF();
      if (pdf) {
        pdf.save(`${resume.title || 'resume'}.pdf`);
        toast.success('PDF downloaded!');
      }
    } catch (err) {
      toast.error('Failed to generate PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handleEmailSend = async () => {
    if (!emailForm.recipient) {
      toast.error('Please enter a recipient email');
      return;
    }
    setSending(true);
    try {
      const pdf = await generatePDF();
      if (!pdf) return;
      const pdfBlob = pdf.output('blob');
      const formData = new FormData();
      formData.append('recipient', emailForm.recipient);
      formData.append('subject', emailForm.subject || `Resume: ${resume.title}`);
      formData.append('message', emailForm.message || 'Please find my resume attached.');
      formData.append('pdfFile', pdfBlob, `${resume.title || 'resume'}.pdf`);
      await sendResumeByEmail(formData);
      toast.success('Resume sent successfully!');
      setEmailModal(false);
      setEmailForm({ recipient: '', subject: '', message: '' });
    } catch (err) {
      toast.error('Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const selectedTemplate = resume?.template?.theme || 'template1';
  const TemplateComponent = TEMPLATE_MAP[selectedTemplate] || Template1;

  if (loading) return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <LoadingSpinner size="lg" className="py-32" />
    </div>
  );

  return (
    <div className="min-h-screen bg-beige/30">
      <Navbar />

      {/* Actions Bar */}
      <div className="bg-white border-b border-sand/60 sticky top-16 z-40 no-print">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={`/resume/${id}/edit`} className="p-2 rounded-lg hover:bg-beige transition-colors">
              <ChevronLeft size={18} className="text-brown" />
            </Link>
            <h2 className="font-serif text-lg font-semibold text-espresso">{resume?.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setEmailModal(true)} className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-1.5">
              <Mail size={14} /> Email
            </button>
            <button onClick={handlePrint} className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-1.5" title="Save as selectable-text, ATS-friendly PDF">
              <Printer size={14} /> ATS PDF
            </button>
            <button onClick={handleDownload} disabled={downloading} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1.5">
              <Download size={14} /> {downloading ? 'Generating…' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="max-w-5xl mx-auto px-4 py-10 print-container">
        <div id="printable-resume" className="bg-white shadow-elevated rounded-lg overflow-hidden mx-auto" style={{ maxWidth: '210mm' }} ref={previewRef}>
          <TemplateComponent resume={resume} />
        </div>
      </div>

      {/* Email Modal */}
      <Modal isOpen={emailModal} onClose={() => setEmailModal(false)} title="Email Resume">
        <div className="space-y-4">
          <div>
            <label className="label">Recipient Email</label>
            <input type="email" className="input-field" value={emailForm.recipient} onChange={(e) => setEmailForm({ ...emailForm, recipient: e.target.value })} placeholder="recruiter@company.com" />
          </div>
          <div>
            <label className="label">Subject</label>
            <input type="text" className="input-field" value={emailForm.subject} onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })} placeholder={`Resume: ${resume?.title}`} />
          </div>
          <div>
            <label className="label">Message</label>
            <textarea className="input-field min-h-[100px] resize-y" value={emailForm.message} onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })} placeholder="Please find my resume attached..." />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setEmailModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleEmailSend} disabled={sending} className="btn-primary flex-1 flex items-center justify-center gap-1.5">
              <Send size={14} /> {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
