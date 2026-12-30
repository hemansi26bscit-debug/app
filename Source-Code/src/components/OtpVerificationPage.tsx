import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { AuthUser } from './AuthModal';
import { BrandLogo } from './Navbar';

type OtpChannel = 'email' | 'mobile';

interface OtpVerificationPageProps {
  pendingUser: AuthUser | null;
  onBack: () => void;
  onVerified: (user: AuthUser, channel: OtpChannel) => void;
}

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
const EXPIRY_SECONDS = 180;

function generateOtp(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(OTP_LENGTH);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (n) => (n % 10).toString()).join('');
  }
  return Array.from({ length: OTP_LENGTH }, () => Math.floor(Math.random() * 10)).join('');
}

function maskDestination(value: string, channel: OtpChannel): string {
  const trimmed = value.trim();
  if (!trimmed) return channel === 'email' ? 'your email' : 'your mobile number';
  if (channel === 'email') {
    const [local, domain] = trimmed.split('@');
    if (!domain) return trimmed;
    const shown = local.slice(0, 2);
    return `${shown}${'•'.repeat(Math.max(local.length - 2, 2))}@${domain}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 4) return trimmed;
  return `•••-•••-${digits.slice(-4)}`;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function OtpVerificationPage({
  pendingUser,
  onBack,
  onVerified,
}: OtpVerificationPageProps) {
  const [channel, setChannel] = useState<OtpChannel>('email');
  const [email, setEmail] = useState(pendingUser?.email ?? '');
  const [mobile, setMobile] = useState(pendingUser?.phone ?? '');
  const [step, setStep] = useState<'choose' | 'verify' | 'verified'>(
    pendingUser?.email ? 'verify' : 'choose'
  );

  const [generatedCode, setGeneratedCode] = useState<string>(() => generateOtp());
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''));
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const [expiresIn, setExpiresIn] = useState(EXPIRY_SECONDS);
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const destination = channel === 'email' ? email : mobile;
  const masked = useMemo(() => maskDestination(destination, channel), [destination, channel]);

  useEffect(() => {
    if (step !== 'verify') return;
    if (resendIn <= 0 && expiresIn <= 0) return;

    const timer = window.setInterval(() => {
      setResendIn((prev) => (prev > 0 ? prev - 1 : 0));
      setExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [step, resendIn, expiresIn]);

  useEffect(() => {
    if (step === 'verify') {
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    }
  }, [step]);

  const triggerShake = (message: string) => {
    setError(message);
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    window.setTimeout(() => setShaking(false), 450);
  };

  const issueNewOtp = (targetChannel: OtpChannel = channel) => {
    const nextCode = generateOtp();
    setGeneratedCode(nextCode);
    setDigits(Array(OTP_LENGTH).fill(''));
    setResendIn(RESEND_SECONDS);
    setExpiresIn(EXPIRY_SECONDS);
    setAttempts(0);
    setError('');
    setChannel(targetChannel);
    setStep('verify');
  };

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    if (channel === 'email') {
      if (!/\S+@\S+\.\S+/.test(email.trim())) {
        setError('Please enter a valid email address to receive your OTP.');
        return;
      }
    } else {
      const cleanDigits = mobile.replace(/\D/g, '');
      if (cleanDigits.length < 10) {
        setError('Please enter a valid mobile number (at least 10 digits).');
        return;
      }
    }
    issueNewOtp(channel);
  };

  const handleChannelSwitch = (nextChannel: OtpChannel) => {
    setChannel(nextChannel);
    setError('');
    if (step === 'verify') {
      setDigits(Array(OTP_LENGTH).fill(''));
      setStep('choose');
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const numeric = value.replace(/\D/g, '');
    if (!numeric) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    const next = [...digits];
    next[index] = numeric[numeric.length - 1];
    setDigits(next);
    setError('');

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    setError('');
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleFillDemoCode = () => {
    setDigits(generatedCode.split(''));
    setError('');
    inputRefs.current[OTP_LENGTH - 1]?.focus();
  };

  const handleVerifySubmit = (e: FormEvent) => {
    e.preventDefault();
    const entered = digits.join('');

    if (expiresIn <= 0) {
      triggerShake('This verification code has expired. Please resend a new OTP.');
      return;
    }
    if (entered.length < OTP_LENGTH) {
      triggerShake('Please enter all 6 digits of your verification code.');
      return;
    }
    if (entered !== generatedCode) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        triggerShake('Too many incorrect tries. Generating a fresh code for your security.');
        issueNewOtp(channel);
      } else {
        triggerShake(
          `Incorrect code. Please check and try again (${5 - nextAttempts} attempts left).`
        );
      }
      return;
    }

    setError('');
    setStep('verified');

    const verifiedUser: AuthUser = pendingUser
      ? {
          ...pendingUser,
          email: channel === 'email' && email.trim() ? email.trim() : pendingUser.email,
          phone: channel === 'mobile' && mobile.trim() ? mobile.trim() : pendingUser.phone,
          verified: true,
          verifiedVia: channel,
        }
      : {
          name:
            channel === 'email'
              ? email
                  .split('@')[0]
                  .replace(/[._-]+/g, ' ')
                  .replace(/\b\w/g, (c) => c.toUpperCase()) || 'JOBORA Member'
              : 'JOBORA Member',
          email: email.trim() || 'member@jobora.example',
          phone: mobile.trim() || undefined,
          role: 'candidate',
          createdAt: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          verified: true,
          verifiedVia: channel,
        };

    window.setTimeout(() => {
      onVerified(verifiedUser, channel);
    }, 1100);
  };

  return (
    <div className="login-page">
      {/* Left deep sapphire panel */}
      <aside className="login-brand-panel" aria-label="JOBORA two-step verification">
        <div className="login-panel-grid" aria-hidden="true" />
        <div className="login-panel-orb" aria-hidden="true" />

        <div className="login-panel-top">
          <button type="button" className="login-back-link" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>

          <div className="brand" style={{ marginTop: 32 }}>
            <BrandLogo />
            <span className="brand-text">
              <span className="brand-name" style={{ color: '#FFFFFF' }}>
                JOB<span style={{ color: '#60A5FA' }}>ORA</span>
              </span>
              <span className="brand-tag" style={{ color: '#93C5FD' }}>
                Talent Network
              </span>
            </span>
          </div>

          <h1 className="login-panel-title">
            Verify your identity in seconds.
          </h1>
          <p className="login-panel-subtitle">
            One-time passcodes keep candidate profiles, resumes, and employer
            hiring consoles protected from unauthorized access.
          </p>
        </div>

        <div className="login-security-list">
          <div className="login-security-item">
            <div className="login-security-icon">
              <Mail size={18} />
            </div>
            <div>
              <strong>Email verification</strong>
              <span>Receive a 6-digit code straight to your inbox.</span>
            </div>
          </div>
          <div className="login-security-item">
            <div className="login-security-icon">
              <Smartphone size={18} />
            </div>
            <div>
              <strong>Mobile SMS verification</strong>
              <span>Switch to your phone number whenever you prefer.</span>
            </div>
          </div>
          <div className="login-security-item">
            <div className="login-security-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Time-limited codes</strong>
              <span>3-minute expiration with resend cooldown protection.</span>
            </div>
          </div>
        </div>

        <div className="login-panel-footer">
          © 2026 JOBORA · Two-Step Verification
        </div>
      </aside>

      {/* Right clean white OTP card */}
      <main className="login-form-side">
        <div className="login-mobile-bar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft size={15} /> Back
          </button>
          <span className="brand-name" style={{ fontSize: 18 }}>
            JOB<span>ORA</span>
          </span>
        </div>

        <div className="login-card">
          {step === 'verified' ? (
            <div className="login-reset-success">
              <div className="success-circle">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="login-card-title" style={{ textAlign: 'center' }}>
                Verification complete
              </h2>
              <p className="login-card-subtitle" style={{ textAlign: 'center', marginBottom: 16 }}>
                Your {channel === 'email' ? 'email address' : 'mobile number'} has been
                verified. Opening your JOBORA workspace…
              </p>
              <div className="otp-verified-pill">
                <ShieldCheck size={15} />
                <span>Verified via {channel === 'email' ? 'Email OTP' : 'Mobile OTP'}</span>
              </div>
            </div>
          ) : (
            <>
              <div className="login-card-badge">
                <KeyRound size={14} />
                <span>One-Time Passcode</span>
              </div>

              <h2 className="login-card-title">
                {step === 'choose' ? 'Choose verification channel' : 'Enter 6-digit code'}
              </h2>
              <p className="login-card-subtitle" style={{ marginBottom: 18 }}>
                {step === 'choose'
                  ? 'Select whether to receive your verification code by email or SMS.'
                  : `We generated a 6-digit OTP for ${masked}.`}
              </p>

              {/* Channel selector */}
              <div
                className="otp-channel-switch"
                role="tablist"
                aria-label="OTP delivery channel"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'email'}
                  className={`auth-tab ${channel === 'email' ? 'active' : ''}`}
                  onClick={() => handleChannelSwitch('email')}
                >
                  <Mail size={15} /> Email OTP
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'mobile'}
                  className={`auth-tab ${channel === 'mobile' ? 'active' : ''}`}
                  onClick={() => handleChannelSwitch('mobile')}
                >
                  <Smartphone size={15} /> Mobile OTP
                </button>
              </div>

              {step === 'choose' ? (
                <form className="login-form-fields" onSubmit={handleSendOtp} noValidate>
                  {channel === 'email' ? (
                    <div className="form-field">
                      <label htmlFor="otp-email">Email address</label>
                      <div className="input-with-icon">
                        <Mail size={16} className="field-icon" />
                        <input
                          id="otp-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="name@company.com"
                          autoComplete="email"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="form-field">
                      <label htmlFor="otp-mobile">Mobile number</label>
                      <div className="input-with-icon">
                        <Smartphone size={16} className="field-icon" />
                        <input
                          id="otp-mobile"
                          type="tel"
                          value={mobile}
                          onChange={(e) => {
                            setMobile(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="+1 (555) 234-5678"
                          autoComplete="tel"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="login-error-box" role="alert">
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary btn-lg login-submit-btn">
                    Send 6-Digit OTP
                  </button>
                </form>
              ) : (
                <form className="login-form-fields" onSubmit={handleVerifySubmit} noValidate>
                  <div className="otp-dest-row">
                    <span>
                      Sent to <strong>{masked}</strong>
                    </span>
                    <button
                      type="button"
                      className="forgot-link-btn"
                      onClick={() => {
                        setError('');
                        setStep('choose');
                      }}
                    >
                      Change
                    </button>
                  </div>

                  {/* Clearly labeled local demo OTP helper */}
                  <div className="otp-demo-box">
                    <div>
                      <span className="otp-demo-label">Demo {channel === 'email' ? 'Email' : 'SMS'} OTP</span>
                      <strong className="otp-demo-code tabular">{generatedCode}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={handleFillDemoCode}
                    >
                      Auto-fill
                    </button>
                  </div>

                  <div
                    className={`otp-inputs ${shaking ? 'shake' : ''}`}
                    role="group"
                    aria-label="6-digit verification code"
                  >
                    {digits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        maxLength={1}
                        value={digit}
                        aria-label={`Digit ${index + 1}`}
                        className={`otp-digit-input tabular ${digit ? 'filled' : ''}`}
                        onChange={(e) => handleDigitChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                      />
                    ))}
                  </div>

                  <div className="otp-timer-row">
                    <span className="tabular">
                      {expiresIn > 0 ? (
                        <>Expires in <strong>{formatTimer(expiresIn)}</strong></>
                      ) : (
                        <strong style={{ color: 'var(--rose-700)' }}>Code expired</strong>
                      )}
                    </span>

                    <button
                      type="button"
                      className="forgot-link-btn"
                      disabled={resendIn > 0}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        opacity: resendIn > 0 ? 0.55 : 1,
                        cursor: resendIn > 0 ? 'not-allowed' : 'pointer',
                      }}
                      onClick={() => issueNewOtp(channel)}
                    >
                      <RefreshCw size={13} />
                      {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                    </button>
                  </div>

                  {error && (
                    <div className="login-error-box" role="alert">
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary btn-lg login-submit-btn">
                    <ShieldCheck size={17} /> Verify & Continue
                  </button>
                </form>
              )}

              <p className="auth-demo-note" style={{ marginTop: 18 }}>
                Demo notice: OTP delivery is simulated locally in your browser because no SMS or
                email backend is connected yet.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
