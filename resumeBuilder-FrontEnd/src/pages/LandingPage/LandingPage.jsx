import { Link } from 'react-router-dom';
import { FileText, Palette, Send, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';

const features = [
  {
    icon: FileText,
    title: 'Professional Templates',
    description: 'Choose from industry-standard resume layouts designed to pass ATS systems and impress recruiters.',
  },
  {
    icon: Palette,
    title: 'Easy Customization',
    description: 'Edit every section of your resume with an intuitive editor. See changes in real-time as you type.',
  },
  {
    icon: Send,
    title: 'Share Instantly',
    description: 'Download as PDF or email your resume directly to recruiters — all from within the app.',
  },
];

const steps = [
  { number: '01', title: 'Create an account', description: 'Sign up in seconds with just your email.' },
  { number: '02', title: 'Pick a template', description: 'Choose from beautiful, ATS-friendly layouts.' },
  { number: '03', title: 'Fill in your details', description: 'Our guided editor makes it effortless.' },
  { number: '04', title: 'Download & share', description: 'Export as PDF or email directly.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-beige via-cream to-sand/30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white rounded-full shadow-card border border-sand/50 mb-8 animate-fade-in">
              <Sparkles size={14} className="text-accent" />
              <span className="text-xs font-medium text-brown">Simple. Professional. Beautiful.</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-espresso leading-tight mb-6 animate-slide-up">
              Build resumes that
              <span className="block text-brown">open doors</span>
            </h1>

            <p className="text-warm-gray text-lg sm:text-xl max-w-xl mx-auto mb-10 animate-slide-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
              Create polished, professional resumes in minutes. 
              Choose from elegant templates, customize every detail, and land your dream job.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/signup" className="btn-primary text-lg px-8 py-4 flex items-center gap-2 group">
                Start Building Free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="btn-secondary text-lg px-8 py-4">
                Log In
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -bottom-1 left-0 right-0 h-20 bg-gradient-to-t from-cream to-transparent" />
      </section>

      {/* Features */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Everything you need</h2>
            <p className="section-subtitle mx-auto">
              From template selection to PDF export — we handle the heavy lifting so you can focus on your story.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div
                key={i}
                className="card p-8 text-center group hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-beige rounded-xl flex items-center justify-center mx-auto mb-5 group-hover:bg-sand transition-colors">
                  <feature.icon size={24} className="text-brown" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-espresso mb-3">{feature.title}</h3>
                <p className="text-warm-gray text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-beige/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">How it works</h2>
            <p className="section-subtitle mx-auto">
              Four simple steps to your perfect resume.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="text-5xl font-serif font-bold text-sand mb-4">{step.number}</div>
                <h3 className="font-serif text-lg font-semibold text-espresso mb-2">{step.title}</h3>
                <p className="text-warm-gray text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Simple pricing</h2>
            <p className="section-subtitle mx-auto">
              Start free, upgrade when you're ready.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free */}
            <div className="card p-8">
              <h3 className="font-serif text-2xl font-semibold text-espresso mb-2">Free</h3>
              <p className="text-warm-gray text-sm mb-6">Perfect to get started</p>
              <div className="text-4xl font-serif font-bold text-espresso mb-6">₹0 <span className="text-base font-normal text-warm-gray">forever</span></div>
              <ul className="space-y-3 mb-8">
                {['1 professional template', 'Unlimited resumes', 'PDF download', 'Email sharing'].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-brown-dark">
                    <CheckCircle2 size={16} className="text-brown flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="btn-secondary w-full text-center block">Get Started</Link>
            </div>

            {/* Premium */}
            <div className="card p-8 border-brown/30 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <span className="bg-accent text-cream text-xs font-medium px-3 py-1 rounded-full">Popular</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso mb-2">Premium</h3>
              <p className="text-warm-gray text-sm mb-6">For serious job seekers</p>
              <div className="text-4xl font-serif font-bold text-espresso mb-6">₹999 <span className="text-base font-normal text-warm-gray">one-time</span></div>
              <ul className="space-y-3 mb-8">
                {['All 3 premium templates', 'Unlimited resumes', 'PDF download', 'Email sharing', 'Priority support'].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-brown-dark">
                    <CheckCircle2 size={16} className="text-accent flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="btn-primary w-full text-center block">Upgrade Now</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-espresso">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-cream mb-4">
            Ready to build your future?
          </h2>
          <p className="text-sand/60 text-lg mb-8">
            Join thousands of professionals who trust Build Up for their resumes.
          </p>
          <Link to="/signup" className="btn-accent text-lg px-8 py-4 inline-flex items-center gap-2 group">
            Get Started — It's Free
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
