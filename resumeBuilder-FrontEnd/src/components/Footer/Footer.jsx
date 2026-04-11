import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-espresso text-sand/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="group flex flex-col font-sans font-bold leading-none tracking-tight transition-opacity hover:opacity-90 mb-4 inline-block" aria-label="Build Up Home">
              <div className="bg-espresso border border-beige/10 text-beige px-2.5 py-1 z-10 text-lg shadow-sm w-max">
                Build
              </div>
              <div className="bg-espresso border border-beige/10 text-beige px-2.5 py-1 -mt-1 ml-6 z-0 relative text-lg shadow-sm w-max">
                Up
              </div>
            </Link>
            <p className="text-sand/60 text-sm max-w-md leading-relaxed">
              Create stunning, professional resumes that stand out. 
              Choose from beautifully crafted templates and land your dream job.
            </p>
          </div>
          <div>
            <h4 className="text-cream font-medium text-sm mb-4 font-sans uppercase tracking-wider">Product</h4>
            <ul className="space-y-2">
              <li><Link to="/dashboard" className="text-sm hover:text-cream transition-colors">Templates</Link></li>
              <li><Link to="/pricing" className="text-sm hover:text-cream transition-colors">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-cream font-medium text-sm mb-4 font-sans uppercase tracking-wider">Account</h4>
            <ul className="space-y-2">
              <li><Link to="/login" className="text-sm hover:text-cream transition-colors">Log In</Link></li>
              <li><Link to="/signup" className="text-sm hover:text-cream transition-colors">Sign Up</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-sand/20 mt-10 pt-6 text-center">
          <p className="text-sand/40 text-xs">
            &copy; {new Date().getFullYear()} Build Up. Crafted with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
