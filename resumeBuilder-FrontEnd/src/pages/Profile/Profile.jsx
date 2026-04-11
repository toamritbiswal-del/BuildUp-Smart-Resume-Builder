import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getProfile } from '../../api/authApi';
import { getPaymentHistory } from '../../api/paymentApi';
import { User, Mail, Crown, CheckCircle2, Clock, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  useEffect(() => {
    refreshProfile();
    fetchPayments();
  }, []);

  const refreshProfile = async () => {
    try {
      const res = await getProfile();
      updateUser(res.data.response);
    } catch (err) {
      console.error('Failed to refresh profile');
    }
  };

  const fetchPayments = async () => {
    try {
      const res = await getPaymentHistory();
      setPayments(res.data);
    } catch (err) {
      console.error('Failed to load payment history');
    } finally {
      setLoadingPayments(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-serif text-3xl font-bold text-espresso mb-8">Profile</h1>

        {/* User Info Card */}
        <div className="card p-8 mb-8">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-beige flex items-center justify-center overflow-hidden flex-shrink-0">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <User size={32} className="text-tan" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="font-serif text-xl font-semibold text-espresso">{user?.name}</h2>
              <div className="flex items-center gap-1.5 mt-1 text-sm text-warm-gray">
                <Mail size={14} />
                {user?.email}
                {user?.emailVerified && (
                  <CheckCircle2 size={14} className="text-green-600 ml-1" />
                )}
              </div>
              <div className="flex items-center gap-4 mt-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-beige text-brown capitalize">
                  {user?.subscriptionPlan === 'Premium' ? (
                    <>
                      <Crown size={12} className="text-accent" />
                      Premium
                    </>
                  ) : (
                    'Basic'
                  )}
                </span>
                {user?.emailVerified ? (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle2 size={12} /> Email Verified
                  </span>
                ) : (
                  <span className="text-xs text-amber-600 flex items-center gap-1">
                    <Clock size={12} /> Email Not Verified
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div className="card p-6 mb-8">
          <h3 className="font-serif text-lg font-semibold text-espresso mb-4">Account Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-sand/30">
              <span className="text-sm text-warm-gray">Member Since</span>
              <span className="text-sm font-medium text-espresso">{formatDate(user?.createdAt)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-sand/30">
              <span className="text-sm text-warm-gray">Subscription</span>
              <span className="text-sm font-medium text-espresso capitalize">{user?.subscriptionPlan}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-warm-gray">Email Verified</span>
              <span className="text-sm font-medium text-espresso">{user?.emailVerified ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard size={18} className="text-brown" />
            <h3 className="font-serif text-lg font-semibold text-espresso">Payment History</h3>
          </div>
          {loadingPayments ? (
            <LoadingSpinner size="sm" className="py-6" />
          ) : payments.length === 0 ? (
            <p className="text-sm text-warm-gray py-4 text-center">No payments yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-warm-gray border-b border-sand/50">
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Plan</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-sand/20 last:border-0">
                      <td className="py-3 text-espresso">{formatDate(payment.createdAt)}</td>
                      <td className="py-3 capitalize">{payment.plan}</td>
                      <td className="py-3">₹{(payment.amount / 100).toFixed(0)}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          payment.status === 'paid'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
