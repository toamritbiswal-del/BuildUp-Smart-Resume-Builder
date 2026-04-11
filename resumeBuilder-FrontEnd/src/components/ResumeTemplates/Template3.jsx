/* Template 3 — Creative Minimal
   Full-width header with profile image, elegant typography hierarchy.
   Timeline-style experience, tag-based skills. PREMIUM only. */

import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';

export default function Template3({ resume }) {
  const p = resume?.profileInfo || {};
  const c = resume?.contactInfo || {};
  const color = resume?.template?.colorPalette?.[0] || '#6B2D5B';

  return (
    <div className="text-sm min-h-[297mm]" style={{ color: '#333' }}>
      {/* Full-width Header */}
      <div className="p-10 pb-8" style={{ backgroundColor: color + '08' }}>
        <div className="flex items-center gap-6">
          {p.profilePreviewUrl && (
            <img src={p.profilePreviewUrl} alt="" className="w-20 h-20 rounded-2xl object-cover shadow-md" />
          )}
          <div className="flex-1">
            <h1 className="text-4xl font-serif font-bold tracking-tight" style={{ color }}>{p.fullName || 'Your Name'}</h1>
            {p.designation && <p className="text-base mt-1 font-light" style={{ color: '#888' }}>{p.designation}</p>}
          </div>
        </div>
        {/* Contact Row */}
        <div className="flex items-center gap-4 mt-4 flex-wrap text-xs" style={{ color: '#999' }}>
          {c.email && <span className="flex items-center gap-1"><Mail size={11} />{c.email}</span>}
          {c.phone && <span className="flex items-center gap-1"><Phone size={11} />{c.phone}</span>}
          {c.address && <span className="flex items-center gap-1"><MapPin size={11} />{c.address}</span>}
          {c.linkedin && <span className="flex items-center gap-1"><FaLinkedin size={11} />{c.linkedin}</span>}
          {c.github && <span className="flex items-center gap-1"><FaGithub size={11} />{c.github}</span>}
          {c.portfolioWebsite && <span className="flex items-center gap-1"><Globe size={11} />{c.portfolioWebsite}</span>}
        </div>
      </div>

      <div className="px-10 py-6">
        {/* Summary */}
        {p.summary && (
          <div className="mb-6 pb-6 border-b" style={{ borderColor: '#eee' }}>
            <p className="text-sm leading-relaxed font-light" style={{ color: '#666' }}>{p.summary}</p>
          </div>
        )}

        {/* Two Column Content */}
        <div className="flex gap-10">
          {/* Main Content — 60% */}
          <div className="w-[60%]">
            {/* Work Experience */}
            {resume?.workExperience?.length > 0 && (
              <CreativeSection title="Experience" color={color}>
                {resume.workExperience.map((w, i) => (
                  <div key={i} className="mb-5 last:mb-0 flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full border-2 mt-1" style={{ borderColor: color }} />
                      {i < resume.workExperience.length - 1 && <div className="w-0.5 flex-1 mt-1" style={{ backgroundColor: color + '20' }} />}
                    </div>
                    <div className="flex-1 pb-1">
                      <h4 className="font-semibold text-sm" style={{ color }}>{w.role}</h4>
                      <p className="text-xs" style={{ color: '#999' }}>{w.company}{w.location ? ` · ${w.location}` : ''} | {w.startDate} — {w.endDate || 'Present'}</p>
                      {w.description && <p className="mt-1.5 text-xs leading-relaxed" style={{ color: '#666' }}>{w.description}</p>}
                    </div>
                  </div>
                ))}
              </CreativeSection>
            )}

            {/* Projects */}
            {resume?.projects?.length > 0 && (
              <CreativeSection title="Projects" color={color}>
                {resume.projects.map((p, i) => (
                  <div key={i} className="mb-3 last:mb-0 p-3 rounded-lg" style={{ backgroundColor: color + '05' }}>
                    <h4 className="font-semibold text-sm" style={{ color }}>{p.name}</h4>
                    {p.description && <p className="text-xs mt-1" style={{ color: '#666' }}>{p.description}</p>}
                    {p.gitHubUrl && <a href={p.gitHubUrl} className="text-xs underline mt-1 inline-block" style={{ color }}>{p.gitHubUrl}</a>}
                  </div>
                ))}
              </CreativeSection>
            )}

            {/* Certifications */}
            {resume?.certifications?.length > 0 && (
              <CreativeSection title="Certifications" color={color}>
                {resume.certifications.map((c, i) => (
                  <div key={i} className="mb-2 last:mb-0 flex justify-between items-center">
                    <span className="text-xs"><strong style={{ color }}>{c.name}</strong> — {c.issuer}</span>
                    <span className="text-xs" style={{ color: '#bbb' }}>{c.issueDate}</span>
                  </div>
                ))}
              </CreativeSection>
            )}
          </div>

          {/* Side Content — 40% */}
          <div className="w-[40%]">
            {/* Education */}
            {resume?.education?.length > 0 && (
              <CreativeSection title="Education" color={color}>
                {resume.education.map((e, i) => (
                  <div key={i} className="mb-3 last:mb-0">
                    <h4 className="font-semibold text-sm" style={{ color }}>{e.degree}</h4>
                    <p className="text-xs" style={{ color: '#999' }}>{e.institution}</p>
                    <p className="text-xs" style={{ color: '#bbb' }}>{e.startDate} — {e.endDate || 'Present'}</p>
                  </div>
                ))}
              </CreativeSection>
            )}

            {/* Skills */}
            {resume?.skills?.length > 0 && (
              <CreativeSection title="Skills" color={color}>
                <div className="flex flex-wrap gap-1.5">
                  {resume.skills.map((s, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-medium" style={{ backgroundColor: color + '12', color }}>{s.name}</span>
                  ))}
                </div>
              </CreativeSection>
            )}

            {/* Languages */}
            {resume?.languages?.length > 0 && (
              <CreativeSection title="Languages" color={color}>
                {resume.languages.map((l, i) => (
                  <div key={i} className="flex justify-between text-xs mb-1.5">
                    <span>{l.name}</span>
                    <span style={{ color: '#999' }}>{l.proficiency}</span>
                  </div>
                ))}
              </CreativeSection>
            )}

            {/* Interests */}
            {resume?.interests?.length > 0 && (
              <CreativeSection title="Interests" color={color}>
                <div className="flex flex-wrap gap-1.5">
                  {resume.interests.map((i, idx) => (
                    <span key={idx} className="text-xs px-2 py-0.5 rounded-full border" style={{ borderColor: color + '30', color: '#666' }}>{i.name}</span>
                  ))}
                </div>
              </CreativeSection>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreativeSection({ title, color, children }) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-serif font-semibold mb-3 flex items-center gap-2" style={{ color }}>
        <span className="w-5 h-0.5 rounded-full" style={{ backgroundColor: color }} />
        {title}
      </h3>
      {children}
    </div>
  );
}
