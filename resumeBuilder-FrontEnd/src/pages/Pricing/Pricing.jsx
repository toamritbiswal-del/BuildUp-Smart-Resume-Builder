import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createOrder, verifyPayment } from '../../api/paymentApi';
import { getProfile } from '../../api/authApi';
import { CheckCircle2, Crown, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || '';

export default function Pricing() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const isPremium = user?.subscriptionPlan === 'Premium';

  const handleUpgrade = async () => {
    if (!RAZORPAY_KEY) {
      toast.error('Payment gateway is not configured');
      return;
    }
    setLoading(true);
    try {
      const res = await createOrder('Premium');
      const { orderId, amount, currency } = res.data;

      const options = {
        key: RAZORPAY_KEY,
        amount,
        currency,
        name: 'Build Up',
        description: 'Premium Subscription',
        order_id: orderId,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            // Refresh user profile
            const profileRes = await getProfile();
            updateUser(profileRes.data.response);
            toast.success('Welcome to Premium! 🎉');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: '#8B6F47',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />

      <div className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white rounded-full shadow-card border border-sand/50 mb-6">
              <Sparkles size={14} className="text-accent" />
              <span className="text-xs font-medium text-brown">Simple, transparent pricing</span>
            </div>
            <h1 className="section-title mb-4">Choose your plan</h1>
            <p className="section-subtitle mx-auto">
              Start free, upgrade anytime. No hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="card p-8">
              <h3 className="font-serif text-2xl font-semibold text-espresso mb-1">Free</h3>
              <p className="text-warm-gray text-sm mb-6">Great for getting started</p>
              <div className="text-5xl font-serif font-bold text-espresso mb-8">
                ₹0 <span className="text-lg font-normal text-warm-gray">forever</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  '1 professional template',
                  'Unlimited resumes',
                  'PDF download',
                  'Email resume to recruiters',
                  'Real-time preview',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-sm text-brown-dark">
                    <CheckCircle2 size={16} className="text-brown flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              {!isPremium ? (
                <div className="btn-secondary w-full text-center opacity-60 cursor-default">Current Plan</div>
              ) : (
                <div className="btn-secondary w-full text-center opacity-60 cursor-default">Included</div>
              )}
            </div>

            {/* Premium Plan */}
            <div className="card p-8 border-accent/30 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(90deg, #B8860B, #DAA520, #B8860B)' }} />
              <div className="flex items-center gap-2 mb-1">
                <Crown size={20} className="text-accent" />
                <h3 className="font-serif text-2xl font-semibold text-espresso">Premium</h3>
              </div>
              <p className="text-warm-gray text-sm mb-6">For serious job seekers</p>
              <div className="text-5xl font-serif font-bold text-espresso mb-8">
                ₹999 <span className="text-lg font-normal text-warm-gray">one-time</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'All 3 premium templates',
                  'Unlimited resumes',
                  'PDF download',
                  'Email resume to recruiters',
                  'Real-time preview',
                  'Priority support',
                  'Future template updates',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-sm text-brown-dark">
                    <CheckCircle2 size={16} className="text-accent flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              {isPremium ? (
                <div className="btn-accent w-full text-center opacity-60 cursor-default flex items-center justify-center gap-2">
                  <Crown size={16} /> Active
                </div>
              ) : (
                <button onClick={handleUpgrade} disabled={loading} className="btn-accent w-full flex items-center justify-center gap-2">
                  <Crown size={16} />
                  {loading ? 'Processing…' : 'Upgrade Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
