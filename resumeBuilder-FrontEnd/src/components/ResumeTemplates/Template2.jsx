/* Template 2 — Modern Two-Column
   Left sidebar (contact, skills, languages) + right main content.
   Subtle accent color bars, icon-enhanced sections. PREMIUM only. */

import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';

export default function Template2({ resume }) {
  const p = resume?.profileInfo || {};
  const c = resume?.contactInfo || {};
  const color = resume?.template?.colorPalette?.[0] || '#1E3A5F';

  return (
    <div className="flex min-h-[297mm] text-sm" style={{ color: '#333' }}>
      {/* Left Sidebar */}
      <div className="w-[35%] p-6" style={{ backgroundColor: color, color: '#fff' }}>
        {/* Profile Photo */}
        {p.profilePreviewUrl && (
          <div className="mb-5 flex justify-center">
            <img src={p.profilePreviewUrl} alt="" className="w-28 h-28 rounded-full object-cover border-4" style={{ borderColor: 'rgba(255,255,255,0.3)' }} />
          </div>
        )}

        {/* Contact */}
        <SidebarSection title="Contact">
          {c.email && <ContactItem icon={Mail} text={c.email} />}
          {c.phone && <ContactItem icon={Phone} text={c.phone} />}
          {c.address && <ContactItem icon={MapPin} text={c.address} />}
          {c.linkedin && <ContactItem icon={FaLinkedin} text={c.linkedin} />}
          {c.github && <ContactItem icon={FaGithub} text={c.github} />}
          {c.portfolioWebsite && <ContactItem icon={Globe} text={c.portfolioWebsite} />}
        </SidebarSection>

        {/* Skills */}
        {resume?.skills?.length > 0 && (
          <SidebarSection title="Skills">
            {resume.skills.map((s, i) => (
              <div key={i} className="mb-2">
                <div className="flex justify-between text-xs mb-0.5">
                  <span>{s.name}</span>
                  <span className="opacity-70">{s.level}</span>
                </div>
                <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.7)',
                      width: s.level === 'Expert' ? '95%' : s.level === 'Advanced' ? '80%' : s.level === 'Intermediate' ? '60%' : '40%',
                    }}
                  />
                </div>
              </div>
            ))}
          </SidebarSection>
        )}

        {/* Languages */}
        {resume?.languages?.length > 0 && (
          <SidebarSection title="Languages">
            {resume.languages.map((l, i) => (
              <div key={i} className="flex justify-between text-xs mb-1.5">
                <span>{l.name}</span>
                <span className="opacity-70">{l.proficiency}</span>
              </div>
            ))}
          </SidebarSection>
        )}

        {/* Interests */}
        {resume?.interests?.length > 0 && (
          <SidebarSection title="Interests">
            <div className="flex flex-wrap gap-1.5">
              {resume.interests.map((i, idx) => (
                <span key={idx} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>{i.name}</span>
              ))}
            </div>
          </SidebarSection>
        )}
      </div>

      {/* Right Content */}
      <div className="w-[65%] p-8">
        {/* Name */}
        <div className="mb-6">
          <h1 className="text-3xl font-serif font-bold" style={{ color }}>{p.fullName || 'Your Name'}</h1>
          {p.designation && <p className="text-sm mt-1" style={{ color: '#888' }}>{p.designation}</p>}
        </div>

        {/* Summary */}
        {p.summary && (
          <MainSection title="About Me" color={color}>
            <p className="text-xs leading-relaxed" style={{ color: '#666' }}>{p.summary}</p>
          </MainSection>
        )}

        {/* Work Experience */}
        {resume?.workExperience?.length > 0 && (
          <MainSection title="Experience" color={color}>
            {resume.workExperience.map((w, i) => (
              <div key={i} className="mb-4 last:mb-0 relative pl-4" style={{ borderLeft: `2px solid ${color}20` }}>
                <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-sm" style={{ color }}>{w.role}</h4>
                    <p className="text-xs" style={{ color: '#888' }}>{w.company}{w.location ? ` · ${w.location}` : ''}</p>
                  </div>
                  <span className="text-xs whitespace-nowrap" style={{ color: '#bbb' }}>{w.startDate} — {w.endDate || 'Present'}</span>
                </div>
                {w.description && <p className="mt-1 text-xs" style={{ color: '#666' }}>{w.description}</p>}
              </div>
            ))}
          </MainSection>
        )}

        {/* Education */}
        {resume?.education?.length > 0 && (
          <MainSection title="Education" color={color}>
            {resume.education.map((e, i) => (
              <div key={i} className="mb-3 last:mb-0 flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-sm" style={{ color }}>{e.degree}</h4>
                  <p className="text-xs" style={{ color: '#888' }}>{e.institution}</p>
                </div>
                <span className="text-xs" style={{ color: '#bbb' }}>{e.startDate} — {e.endDate || 'Present'}</span>
              </div>
            ))}
          </MainSection>
        )}

        {/* Projects */}
        {resume?.projects?.length > 0 && (
          <MainSection title="Projects" color={color}>
            {resume.projects.map((p, i) => (
              <div key={i} className="mb-3 last:mb-0">
                <h4 className="font-semibold text-sm" style={{ color }}>{p.name}</h4>
                {p.description && <p className="text-xs mt-0.5" style={{ color: '#666' }}>{p.description}</p>}
                {p.gitHubUrl && <a href={p.gitHubUrl} className="text-xs underline" style={{ color }}>{p.gitHubUrl}</a>}
              </div>
            ))}
          </MainSection>
        )}

        {/* Certifications */}
        {resume?.certifications?.length > 0 && (
          <MainSection title="Certifications" color={color}>
            {resume.certifications.map((c, i) => (
              <div key={i} className="mb-2 last:mb-0 flex justify-between">
                <span className="text-xs font-medium">{c.name} <span style={{ color: '#888' }}>— {c.issuer}</span></span>
                <span className="text-xs" style={{ color: '#bbb' }}>{c.issueDate}</span>
              </div>
            ))}
          </MainSection>
        )}
      </div>
    </div>
  );
}

function SidebarSection({ title, children }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-bold uppercase tracking-widest pb-1.5 mb-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>{title}</h3>
      {children}
    </div>
  );
}

function ContactItem({ icon: Icon, text }) {
  return (
    <div className="flex items-start gap-2 mb-2 text-xs">
      <Icon size={12} className="mt-0.5 flex-shrink-0 opacity-70" />
      <span className="break-all">{text}</span>
    </div>
  );
}

function MainSection({ title, color, children }) {
  return (
    <div className="mb-5">
      <h3 className="text-xs font-bold uppercase tracking-widest pb-1.5 mb-3 border-b" style={{ color, borderColor: color + '30' }}>{title}</h3>
      {children}
    </div>
  );
}
