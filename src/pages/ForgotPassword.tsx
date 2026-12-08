import { ABSSLogo } from '../components/common/ABSSLogo';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  MoveUpRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

export function ForgotPassword() {
  const {
    session,
    loading: authLoading,
    isPasswordRecovery,
    clearPasswordRecovery,
    signOut,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  const [hasUrlRecoveryHint, setHasUrlRecoveryHint] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : window.location.hash
    );
    return (
      hashParams.get('type') === 'recovery' ||
      searchParams.get('type') === 'recovery' ||
      Boolean(searchParams.get('code'))
    );
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : window.location.hash
    );

    const urlError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (urlError) {
      const normalized = urlError.replace(/\+/g, ' ');
      setErrorMessage(
        normalized.toLowerCase().includes('expired') ||
          normalized.toLowerCase().includes('invalid')
          ? 'This password reset link is invalid or has expired. Please request a new reset link below.'
          : normalized
      );
      setHasUrlRecoveryHint(false);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (
      hasUrlRecoveryHint &&
      !authLoading &&
      !isPasswordRecovery &&
      !session &&
      !passwordUpdated
    ) {
      setErrorMessage((previous) =>
        previous ||
        'This password reset link is invalid or has expired. Please request a new reset link below.'
      );
      setHasUrlRecoveryHint(false);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [authLoading, hasUrlRecoveryHint, isPasswordRecovery, passwordUpdated, session]);

  const isRecoveryMode =
    !passwordUpdated &&
    (isPasswordRecovery || (hasUrlRecoveryHint && Boolean(session)));

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/forgot-password`,
        }
      );

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setEmail(trimmedEmail);
      setSubmitted(true);
    } catch {
      setErrorMessage(
        'Unable to send the reset request right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorMessage('');

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setUpdatingPassword(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      clearPasswordRecovery();
      setHasUrlRecoveryHint(false);
      await signOut();
      setPasswordUpdated(true);
      window.history.replaceState({}, '', '/forgot-password');
    } catch {
      setErrorMessage(
        'Could not update your password right now. Your recovery link may have expired.'
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <main className="min-h-screen bg-abss-surface text-abss-text relative overflow-hidden">

      {/* =====================================================
          BACKGROUND
      ===================================================== */}

      <div
        className="
          absolute
          inset-0
          pointer-events-none
          overflow-hidden
        "
        aria-hidden="true"
      >

        {/* Editorial grid */}

        <div
          className="
            absolute
            inset-0
            opacity-[0.055]
            bg-[linear-gradient(rgba(32,35,34,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(32,35,34,0.5)_1px,transparent_1px)]
            bg-[size:88px_88px]
          "
        />

        {/* Gold glow */}

        <div
          className="
            absolute
            top-[-180px]
            right-[-100px]
            w-[520px]
            h-[520px]
            rounded-full
            bg-[#c6a15b]/[0.10]
            blur-[120px]
          "
        />

        {/* Green-gray glow */}

        <div
          className="
            absolute
            bottom-[-200px]
            left-[-180px]
            w-[520px]
            h-[520px]
            rounded-full
            bg-abss-dark-secondary/[0.08]
            blur-[130px]
          "
        />

        {/* Left circle */}

        <div
          className="
            absolute
            -left-[130px]
            top-[28%]
            w-[350px]
            h-[350px]
            rounded-full
            border
            border-[#b18b45]/25
          "
        />

        {/* Right circle */}

        <div
          className="
            absolute
            -right-[150px]
            top-[45%]
            w-[430px]
            h-[430px]
            rounded-full
            border
            border-[#b18b45]/20
          "
        />

        {/* Botanical decoration */}

        <svg
          className="
            absolute
            left-0
            bottom-[-20px]
            w-[260px]
            h-[390px]
            opacity-[0.25]
          "
          viewBox="0 0 260 390"
          fill="none"
        >
          <path
            d="M18 390C40 326 62 274 98 220C126 179 166 137 218 101"
            stroke="#b18b45"
            strokeWidth="1"
          />

          <path
            d="M61 292C39 267 28 241 31 216C58 222 77 240 82 262"
            stroke="#b18b45"
            strokeWidth="1"
          />

          <path
            d="M91 231C70 200 67 174 77 151C101 165 112 186 108 209"
            stroke="#b18b45"
            strokeWidth="1"
          />

          <path
            d="M126 182C111 151 114 126 130 108C148 126 153 149 143 170"
            stroke="#b18b45"
            strokeWidth="1"
          />
        </svg>

      </div>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="
          relative
          z-10
          h-[72px]
          border-b
          border-[#202322]/15
          bg-[#ddd9ce]/85
          backdrop-blur-xl
        "
      >
        <div className="page-width h-full flex items-center justify-between">

          {/* LOGO */}

          <a
            href="/"
            className="
              flex
              items-center
              group
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#c6a15b]
            "
            aria-label="Back to ABSS Global Corporation"
          >
            <div
              className="
                transition-transform
                duration-500
                group-hover:scale-[1.03]
              "
            >
              <ABSSLogo variant="dark" />
            </div>
          </a>

          {/* BACK TO LOGIN */}

          <a
            href="/login"
            className="
              inline-flex
              items-center
              gap-2
              text-xs
              font-sans font-semibold
              uppercase
              tracking-[0.12em]
              text-[#555b56]
              hover:text-abss-amber
              transition-colors
            "
          >
            <ArrowLeft size={13} />

            <span>
              Back to login
            </span>
          </a>

        </div>
      </header>

      {/* =====================================================
          FORGOT PASSWORD
      ===================================================== */}

      <section
        className="
          relative
          z-10
          min-h-[calc(100vh-72px)]
          flex
          items-center
          justify-center
          py-10
        "
      >

        <div className="w-full max-w-[440px] px-5">

          {/* HEADING */}

          <div className="text-center mb-6">

            <div
              className="
                inline-flex
                items-center
                gap-3
                mb-4
                text-abss-amber
                font-sans font-semibold
                text-xs
                uppercase
                tracking-[0.18em]
              "
            >
              <span className="w-7 h-px bg-[#b18b45]" />

              Account Recovery

              <span className="w-7 h-px bg-[#b18b45]" />
            </div>

            <h1
              className="
                font-serif
                text-[36px]
                md:text-[42px]
                font-normal
                tracking-[-0.01em]
                leading-[1.12]
                text-abss-text
              "
            >
              {isRecoveryMode ? (
                <>
                  Reset your{' '}
                  <span className="text-abss-amber">password.</span>
                </>
              ) : (
                <>
                  Forgot your{' '}
                  <span className="text-abss-amber">
                    password?
                  </span>
                </>
              )}
            </h1>

            <p
              className="
                mt-3
                text-[13px]
                leading-6
                text-[#626862]
                max-w-[360px]
                mx-auto
              "
            >
              {isRecoveryMode
                ? 'Choose a new strong password for your ABSS Global Corporation account.'
                : 'Enter the email address associated with your ABSS account to begin the password recovery process.'}
            </p>

          </div>

          {/* CARD */}

          <div
            className="
              relative
              border
              border-[#202322]/15
              bg-abss-card/95
              backdrop-blur-xl
              shadow-[0_25px_70px_rgba(32,35,34,0.12)]
            "
          >

            {/* Gold top line */}

            <div
              className="
                absolute
                top-0
                left-0
                right-0
                h-[2px]
                bg-gradient-to-r
                from-transparent
                via-[#b18b45]
                to-transparent
              "
            />

            <div className="p-6 md:p-7">

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 border border-[#9B3B2E]/35 bg-[#f7e9e6] px-3.5 py-3 text-xs leading-5 text-abss-error"
                >
                  <AlertCircle size={16} className="flex-none mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {hasUrlRecoveryHint && authLoading && !isRecoveryMode ? (
                <div className="text-center py-6">
                  <Loader2
                    size={22}
                    className="mx-auto animate-spin text-abss-amber"
                  />
                  <p className="mt-3 text-xs text-abss-muted">
                    Verifying your recovery link…
                  </p>
                </div>
              ) : passwordUpdated ? (
                <div className="text-center py-4">
                  <div
                    className="
                      mx-auto
                      mb-5
                      w-12
                      h-12
                      rounded-full
                      border
                      border-[#b18b45]/40
                      flex
                      items-center
                      justify-center
                      text-abss-amber
                    "
                  >
                    <CheckCircle2 size={20} />
                  </div>

                  <h2
                    className="
                      text-xl
                      font-semibold
                      tracking-[-0.03em]
                      text-abss-text
                    "
                  >
                    Password updated.
                  </h2>

                  <p
                    className="
                      mt-3
                      text-[12px]
                      leading-6
                      text-[#626862]
                    "
                  >
                    Your password has been securely updated. You can now sign
                    in with your new password.
                  </p>

                  <a
                    href="/login?reset=success"
                    className="
                      mt-5
                      w-full
                      h-11
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      bg-abss-gold
                      text-[#171916]
                      border
                      border-abss-gold
                      font-sans font-semibold
                      text-xs
                      uppercase
                      tracking-[0.14em]
                      transition-colors
                      hover:bg-[#c9aa68]
                    "
                  >
                    <span>Continue to login</span>
                    <MoveUpRight size={13} />
                  </a>
                </div>
              ) : isRecoveryMode ? (
                <form
                  onSubmit={handlePasswordUpdate}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="new-password"
                      className="
                        block
                        mb-1.5
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-[#606660]
                      "
                    >
                      New password
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        size={15}
                        className="
                          absolute
                          left-3.5
                          top-1/2
                          -translate-y-1/2
                          text-[#7b807a]
                          pointer-events-none
                        "
                      />

                      <input
                        id="new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(event) =>
                          setNewPassword(event.target.value)
                        }
                        placeholder="Create new password"
                        required
                        minLength={8}
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-11
                          bg-[#e6e2d8]
                          border
                          border-[#202322]/15
                          text-abss-text
                          text-[13px]
                          placeholder:text-abss-muted
                          outline-none
                          transition-all
                          duration-300
                          focus:bg-[#eeeae1]
                          focus:border-[#b18b45]
                          focus:ring-1
                          focus:ring-[#c6a15b]/25
                        "
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowNewPassword(!showNewPassword)
                        }
                        className="
                          absolute
                          right-0
                          top-0
                          h-11
                          w-11
                          flex
                          items-center
                          justify-center
                          text-[#7b807a]
                          hover:text-abss-amber
                          transition-colors
                        "
                        aria-label={
                          showNewPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="
                        block
                        mb-1.5
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-[#606660]
                      "
                    >
                      Confirm new password
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        size={15}
                        className="
                          absolute
                          left-3.5
                          top-1/2
                          -translate-y-1/2
                          text-[#7b807a]
                          pointer-events-none
                        "
                      />

                      <input
                        id="confirm-new-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="Repeat new password"
                        required
                        minLength={8}
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-11
                          bg-[#e6e2d8]
                          border
                          border-[#202322]/15
                          text-abss-text
                          text-[13px]
                          placeholder:text-abss-muted
                          outline-none
                          transition-all
                          duration-300
                          focus:bg-[#eeeae1]
                          focus:border-[#b18b45]
                          focus:ring-1
                          focus:ring-[#c6a15b]/25
                        "
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="
                          absolute
                          right-0
                          top-0
                          h-11
                          w-11
                          flex
                          items-center
                          justify-center
                          text-[#7b807a]
                          hover:text-abss-amber
                          transition-colors
                        "
                        aria-label={
                          showConfirmPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={updatingPassword}
                    aria-busy={updatingPassword}
                    className="
                      group
                      relative
                      w-full
                      h-11
                      overflow-hidden
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      bg-abss-gold
                      text-[#171916]
                      border
                      border-abss-gold
                      font-sans font-semibold
                      text-xs
                      uppercase
                      tracking-[0.14em]
                      transition-all
                      duration-300
                      hover:bg-[#c9aa68]
                      hover:border-[#c9aa68]
                      hover:-translate-y-0.5
                      hover:shadow-[0_10px_28px_rgba(139,106,48,0.18)]
                      disabled:opacity-60
                      disabled:cursor-wait
                    "
                  >
                    {updatingPassword ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Updating password…</span>
                      </>
                    ) : (
                      <>
                        <span>Update password</span>
                        <MoveUpRight
                          size={13}
                          className="
                            transition-transform
                            duration-300
                            group-hover:translate-x-0.5
                            group-hover:-translate-y-0.5
                          "
                        />
                      </>
                    )}
                  </button>
                </form>
              ) : !submitted ? (

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >

                  {/* EMAIL */}

                  <div>

                    <label
                      htmlFor="recovery-email"
                      className="
                        block
                        mb-1.5
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-[#606660]
                      "
                    >
                      Email address
                    </label>

                    <div className="relative">

                      <Mail
                        size={15}
                        className="
                          absolute
                          left-3.5
                          top-1/2
                          -translate-y-1/2
                          text-[#7b807a]
                          pointer-events-none
                        "
                      />

                      <input
                        id="recovery-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) =>
                          setEmail(event.target.value)
                        }
                        placeholder="you@company.com"
                        required
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-3.5
                          bg-[#e6e2d8]
                          border
                          border-[#202322]/15
                          text-abss-text
                          text-[13px]
                          placeholder:text-abss-muted
                          outline-none
                          transition-all
                          duration-300
                          focus:bg-[#eeeae1]
                          focus:border-[#b18b45]
                          focus:ring-1
                          focus:ring-[#c6a15b]/25
                        "
                      />

                    </div>

                  </div>

                  {/* SUBMIT */}

                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="
                      group
                      relative
                      w-full
                      h-11
                      overflow-hidden
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      bg-abss-gold
                      text-[#171916]
                      border
                      border-abss-gold
                      font-sans font-semibold
                      text-xs
                      uppercase
                      tracking-[0.14em]
                      transition-all
                      duration-300
                      hover:bg-[#c9aa68]
                      hover:border-[#c9aa68]
                      hover:-translate-y-0.5
                      hover:shadow-[0_10px_28px_rgba(139,106,48,0.18)]
                      disabled:opacity-60
                      disabled:cursor-wait
                    "
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Sending reset link…</span>
                      </>
                    ) : (
                      <>
                        <span>
                          Send reset request
                        </span>

                        <MoveUpRight
                          size={13}
                          className="
                            transition-transform
                            duration-300
                            group-hover:translate-x-0.5
                            group-hover:-translate-y-0.5
                          "
                        />
                      </>
                    )}
                  </button>

                </form>

              ) : (

                /* =================================================
                   CONFIRMATION SENT STATE
                ================================================= */

                <div className="text-center py-4">

                  <div
                    className="
                      mx-auto
                      mb-5
                      w-12
                      h-12
                      rounded-full
                      border
                      border-[#b18b45]/40
                      flex
                      items-center
                      justify-center
                      text-abss-amber
                    "
                  >
                    <Mail size={19} />
                  </div>

                  <h2
                    className="
                      text-xl
                      font-semibold
                      tracking-[-0.03em]
                      text-abss-text
                    "
                  >
                    Request received.
                  </h2>

                  <p
                    className="
                      mt-3
                      text-[12px]
                      leading-6
                      text-[#626862]
                    "
                  >
                    If an account exists for the address below, a
                    password-reset link has been sent to:
                  </p>

                  <p
                    className="
                      mt-1
                      text-[12px]
                      font-medium
                      text-abss-amber
                    "
                  >
                    {email}
                  </p>

                  <p
                    className="
                      mt-4
                      text-xs
                      leading-5
                      text-abss-muted
                    "
                  >
                    Open the recovery link in your email to choose a new
                    password. Links expire automatically for your security.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setErrorMessage('');
                    }}
                    className="
                      mt-4
                      text-xs
                      font-sans font-semibold
                      uppercase
                      tracking-[0.1em]
                      text-abss-amber
                      hover:text-[#80652f]
                      underline
                      underline-offset-4
                    "
                  >
                    Use a different email
                  </button>

                </div>

              )}

              {/* DIVIDER */}

              <div className="flex items-center gap-3 my-5">

                <div className="h-px flex-1 bg-[#202322]/12" />

                <span
                  className="
                    text-xs
                    font-sans font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-abss-muted
                  "
                >
                  Account access
                </span>

                <div className="h-px flex-1 bg-[#202322]/12" />

              </div>

              {/* BACK TO LOGIN */}

              <a
                href="/login"
                className="
                  w-full
                  h-11
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  border
                  border-[#b18b45]
                  text-abss-amber
                  font-sans font-semibold
                  text-xs
                  uppercase
                  tracking-[0.12em]
                  transition-all
                  duration-300
                  hover:bg-[#b18b45]
                  hover:text-[#f7f6f2]
                "
              >
                <ArrowLeft size={13} />

                Back to login
              </a>

            </div>
          </div>

          {/* FOOTER */}

          <div className="text-center mt-4">

            <p className="text-xs text-[#626862] leading-5">

              ABSS Global Corporation

              <span className="mx-2 text-[#b18b45]">
                •
              </span>

              Karad, Maharashtra

            </p>

            <p className="mt-0.5 text-xs text-abss-muted">
              Manufacturer & Wholesale Trader
            </p>

          </div>

        </div>

      </section>

    </main>
  );
}

export default ForgotPassword;