/* Template 1 — Classic Professional
   Single-column, clean serif headings, horizontal rule dividers.
   ATS-friendly, traditional corporate layout. FREE for all users. */

import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';

export default function Template1({ resume }) {
  const p = resume?.profileInfo || {};
  const c = resume?.contactInfo || {};
  const color = resume?.template?.colorPalette?.[0] || '#5C4033';

  return (
    <div className="p-10 font-sans text-sm leading-relaxed" style={{ color: '#333', minHeight: '297mm' }}>
      {/* Header */}
      <div className="text-center pb-5 border-b-2" style={{ borderColor: color }}>
        {p.profilePreviewUrl && (
          <img src={p.profilePreviewUrl} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2" style={{ borderColor: color }} />
        )}
        <h1 className="text-3xl font-serif font-bold" style={{ color }}>{p.fullName || 'Your Name'}</h1>
        {p.designation && <p className="text-base mt-1" style={{ color: '#666' }}>{p.designation}</p>}
        <div className="flex items-center justify-center gap-4 mt-3 text-xs flex-wrap" style={{ color: '#888' }}>
          {c.email && <span className="flex items-center gap-1"><Mail size={11} />{c.email}</span>}
          {c.phone && <span className="flex items-center gap-1"><Phone size={11} />{c.phone}</span>}
          {c.address && <span className="flex items-center gap-1"><MapPin size={11} />{c.address}</span>}
          {c.linkedin && <span className="flex items-center gap-1"><FaLinkedin size={11} />{c.linkedin}</span>}
          {c.github && <span className="flex items-center gap-1"><FaGithub size={11} />{c.github}</span>}
          {c.portfolioWebsite && <span className="flex items-center gap-1"><Globe size={11} />{c.portfolioWebsite}</span>}
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <Section title="Professional Summary" color={color}>
          <p className="text-sm leading-relaxed" style={{ color: '#555' }}>{p.summary}</p>
        </Section>
      )}

      {/* Work Experience */}
      {resume?.workExperience?.length > 0 && (
        <Section title="Work Experience" color={color}>
          {resume.workExperience.map((w, i) => (
            <div key={i} className="mb-4 last:mb-0">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold" style={{ color }}>{w.role}</h4>
                  <p className="text-xs" style={{ color: '#888' }}>{w.company}{w.location ? `, ${w.location}` : ''}</p>
                </div>
                <span className="text-xs whitespace-nowrap" style={{ color: '#aaa' }}>{w.startDate} — {w.endDate || 'Present'}</span>
              </div>
              {w.description && <p className="mt-1 text-xs" style={{ color: '#666' }}>{w.description}</p>}
            </div>
          ))}
        </Section>
      )}

      {/* Education */}
      {resume?.education?.length > 0 && (
        <Section title="Education" color={color}>
          {resume.education.map((e, i) => (
            <div key={i} className="mb-3 last:mb-0 flex justify-between items-start">
              <div>
                <h4 className="font-semibold" style={{ color }}>{e.degree}</h4>
                <p className="text-xs" style={{ color: '#888' }}>{e.institution}{e.location ? `, ${e.location}` : ''}</p>
              </div>
              <span className="text-xs whitespace-nowrap" style={{ color: '#aaa' }}>{e.startDate} — {e.endDate || 'Present'}</span>
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {resume?.skills?.length > 0 && (
        <Section title="Skills" color={color}>
          <div className="flex flex-wrap gap-2">
            {resume.skills.map((s, i) => (
              <span key={i} className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: color + '15', color }}>{s.name}{s.level ? ` · ${s.level}` : ''}</span>
            ))}
          </div>
        </Section>
      )}

      {/* Projects */}
      {resume?.projects?.length > 0 && (
        <Section title="Projects" color={color}>
          {resume.projects.map((p, i) => (
            <div key={i} className="mb-3 last:mb-0">
              <h4 className="font-semibold" style={{ color }}>{p.name}</h4>
              {p.description && <p className="text-xs mt-0.5" style={{ color: '#666' }}>{p.description}</p>}
              {p.gitHubUrl && <a href={p.gitHubUrl} className="text-xs underline" style={{ color }}>{p.gitHubUrl}</a>}
            </div>
          ))}
        </Section>
      )}

      {/* Certifications */}
      {resume?.certifications?.length > 0 && (
        <Section title="Certifications" color={color}>
          {resume.certifications.map((c, i) => (
            <div key={i} className="mb-2 last:mb-0 flex justify-between">
              <span className="font-medium text-xs">{c.name} <span style={{ color: '#888' }}>— {c.issuer}</span></span>
              <span className="text-xs" style={{ color: '#aaa' }}>{c.issueDate}</span>
            </div>
          ))}
        </Section>
      )}

      {/* Languages & Interests */}
      <div className="flex gap-8 mt-5">
        {resume?.languages?.length > 0 && (
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color }}>Languages</h3>
            {resume.languages.map((l, i) => (
              <p key={i} className="text-xs" style={{ color: '#666' }}>{l.name} — {l.proficiency}</p>
            ))}
          </div>
        )}
        {resume?.interests?.length > 0 && (
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color }}>Interests</h3>
            <div className="flex flex-wrap gap-1.5">
              {resume.interests.map((i, idx) => (
                <span key={idx} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: color + '10', color: '#666' }}>{i.name}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, color, children }) {
  return (
    <div className="mt-5">
      <h3 className="text-xs font-bold uppercase tracking-widest pb-1.5 mb-3 border-b" style={{ color, borderColor: color + '30' }}>{title}</h3>
      {children}
    </div>
  );
}
