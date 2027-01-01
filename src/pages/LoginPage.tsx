import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { api } from '@/src/services/api';
import { useStore } from '@/src/context/StoreContext';
import { BRAND_IMAGES } from '@/src/data/catalog';
import { normalizeIndianMobile, validateIndianMobile } from '@/src/utils/format';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginCustomer, showToast } = useStore();
  const returnTo = (location.state as { from?: string } | null)?.from || '/account';

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [mobile, setMobile] = useState('');
  const [requestId, setRequestId] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    const clean = normalizeIndianMobile(mobile);
    if (!validateIndianMobile(clean)) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.sendWhatsAppOtp(clean);
      setMobile(clean);
      setRequestId(res.requestId);
      setStep('otp');
      setCountdown(30);
      showToast('Verification code requested', 'Sent via Meta WhatsApp Business API contract.');
      window.setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits of your WhatsApp verification code.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.verifyWhatsAppOtp(mobile, otp, requestId);
      loginCustomer(res.customer, res.token);
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] grid grid-cols-1 lg:grid-cols-12">
      <SeoHead title="Sign In with WhatsApp OTP" description="Secure mobile-number login via Meta WhatsApp Cloud API. No password or separate registration required." />

      <div className="hidden lg:block lg:col-span-6 relative bg-[#211E1B]">
        <SmartImage src={BRAND_IMAGES.bedroomBed} alt="Aaranya Atelier serene sanctuary" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/75 via-[#191613]/15 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-[#F7F4EF]">
          <p className="font-serif text-4xl leading-tight">One quiet number. Seamless access to your commissions.</p>
          <p className="text-xs text-[#E4DDD2] mt-3">
            No passwords to remember. New patrons are registered automatically after OTP verification.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md space-y-8">
          <div>
            <p className="text-xs text-[#634633] mb-2 inline-flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp OTP Authentication
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#252525]">
              {step === 'phone' ? 'Sign In' : 'Enter Code'}
            </h1>
            <p className="text-sm text-[#66615A] mt-2 leading-relaxed">
              {step === 'phone'
                ? 'Enter your Indian mobile number. We will send a 6-digit verification code via WhatsApp.'
                : `Enter the 6-digit code sent to +91 ${mobile.slice(0, 5)} ${mobile.slice(5)}.`}
            </p>
          </div>

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <label htmlFor="mobile-input" className="block text-xs text-[#66615A] mb-1.5">
                  Mobile Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 bg-[#EAE3D8] border border-r-0 border-[#D8CFC1] text-sm tabular-nums">
                    +91
                  </span>
                  <input
                    id="mobile-input"
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="flex-1 bg-[#FBF9F6] border border-[#D8CFC1] px-4 py-3 text-base tabular-nums focus:border-[#634633] focus:outline-none"
                  />
                </div>
                {error && <p className="text-xs text-[#8E4A38] mt-2">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#634633] hover:bg-[#4A3324] disabled:opacity-60 text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
              >
                {loading ? 'Sending WhatsApp OTP...' : 'Send OTP on WhatsApp'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-6">
              <div>
                <label className="block text-xs text-[#66615A] mb-2.5">6-Digit Verification Code</label>
                <div className="grid grid-cols-6 gap-2.5">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      aria-label={`OTP digit ${idx + 1}`}
                      className="h-12 text-center text-lg font-medium tabular-nums bg-[#FBF9F6] border border-[#D8CFC1] focus:border-[#634633] focus:outline-none"
                    />
                  ))}
                </div>
                {error && <p className="text-xs text-[#8E4A38] mt-2">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#634633] hover:bg-[#4A3324] disabled:opacity-60 text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>

              <div className="flex items-center justify-between text-xs text-[#66615A]">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setOtpDigits(['', '', '', '', '', '']);
                    setError('');
                  }}
                  className="underline hover:text-[#252525] cursor-pointer"
                >
                  Change mobile number
                </button>
                <button
                  type="button"
                  disabled={countdown > 0}
                  onClick={() => handleSendOtp()}
                  className="disabled:opacity-50 hover:text-[#252525] cursor-pointer tabular-nums"
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          <div className="p-4 bg-[#FBF9F6] border border-[#E6DFD4] text-[11px] text-[#66615A] flex items-start gap-2.5 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#634633] shrink-0 mt-0.5" />
            <span>
              OTP generation, expiry, rate limiting, and Meta WhatsApp Cloud API delivery are designed strictly for server-side execution. No Meta tokens or secrets exist in client code.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
