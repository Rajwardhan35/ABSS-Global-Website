import { ABSSLogo } from '../components/common/ABSSLogo';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Mail,
  MoveUpRight,
  LockKeyhole,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

export function Login() {
  const { refreshProfile } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('');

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
      setErrorMessage(urlError.replace(/\+/g, ' '));
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    const callbackType = hashParams.get('type') || searchParams.get('type');
    if (callbackType === 'signup' || callbackType === 'email') {
      setStatusMessage(
        'Your email address has been confirmed. You can sign in below.'
      );
      window.history.replaceState({}, '', window.location.pathname);
    } else if (searchParams.get('reset') === 'success') {
      setStatusMessage(
        'Your password has been updated. Sign in with your new password.'
      );
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setStatusMessage('');
    setUnconfirmedEmail('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        const lowerMsg = error.message.toLowerCase();
        if (
          lowerMsg.includes('email not confirmed') ||
          (error as { code?: string }).code === 'email_not_confirmed'
        ) {
          setUnconfirmedEmail(trimmedEmail);
          setErrorMessage(
            'Your email address is not confirmed yet. Please check your inbox for the verification link or resend it below.'
          );
        } else {
          setErrorMessage(error.message);
        }
        return;
      }

      if (data.session) {
        await refreshProfile();
        window.history.pushState({}, '', '/dashboard');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } catch {
      setErrorMessage(
        'Unable to sign in right now. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!unconfirmedEmail || resending) {
      return;
    }

    setResending(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: unconfirmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setStatusMessage(
        `A new confirmation email has been sent to ${unconfirmedEmail}.`
      );
    } catch {
      setErrorMessage(
        'Could not resend the confirmation email right now. Please try again.'
      );
    } finally {
      setResending(false);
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

        {/* Soft editorial grid */}

        <div
          className="
            absolute
            inset-0
            opacity-[0.055]
            bg-[linear-gradient(rgba(32,35,34,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(32,35,34,0.5)_1px,transparent_1px)]
            bg-[size:88px_88px]
          "
        />

        {/* Warm gold glow */}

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

        {/* Left editorial circle */}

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

        {/* Right editorial circle */}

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

        {/* Small upper circle */}

        <div
          className="
            absolute
            right-[8%]
            top-[8%]
            w-[210px]
            h-[210px]
            rounded-full
            border
            border-[#b18b45]/15
          "
        />

        {/* =================================================
            LEFT BOTANICAL LINE ART
        ================================================= */}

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

          <path
            d="M166 140C157 111 164 89 183 76C194 99 190 120 174 135"
            stroke="#b18b45"
            strokeWidth="1"
          />
        </svg>

        {/* =================================================
            RIGHT BOTANICAL LINE ART
        ================================================= */}

        <svg
          className="
            absolute
            right-0
            bottom-[-40px]
            w-[230px]
            h-[330px]
            opacity-[0.20]
            rotate-[8deg]
          "
          viewBox="0 0 230 330"
          fill="none"
        >
          <path
            d="M210 330C185 270 160 220 124 175C94 139 58 108 18 85"
            stroke="#b18b45"
            strokeWidth="1"
          />

          <path
            d="M150 242C174 217 183 191 178 168C153 175 139 194 140 217"
            stroke="#b18b45"
            strokeWidth="1"
          />

          <path
            d="M116 187C138 159 140 134 128 112C105 125 94 147 101 170"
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

          {/* BACK TO WEBSITE */}

          <a
            href="/"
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
              Back to website
            </span>
          </a>

        </div>
      </header>

      {/* =====================================================
          LOGIN SECTION
      ===================================================== */}

      <section
        className="
          relative
          z-10
          min-h-[calc(100vh-72px)]
          flex
          items-center
          justify-center
          py-8
          md:py-10
        "
      >

        <div className="w-full max-w-[440px] px-5">

          {/* =================================================
              HEADING
          ================================================= */}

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

              Customer Portal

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
              Welcome{' '}
              <span className="text-abss-amber">
                back.
              </span>
            </h1>

            <p
              className="
                mt-3
                text-[13px]
                leading-6
                text-[#626862]
                max-w-[350px]
                mx-auto
              "
            >
              Sign in to access your ABSS Global Corporation
              account and manage your wholesale requirements.
            </p>

          </div>

          {/* =================================================
              LOGIN CARD
          ================================================= */}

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

              {statusMessage && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 border border-[#b18b45]/40 bg-[#b18b45]/[0.08] px-3.5 py-3 text-xs leading-5 text-abss-text"
                >
                  <CheckCircle2
                    size={16}
                    className="text-abss-amber flex-none mt-0.5"
                  />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 border border-[#9B3B2E]/35 bg-[#f7e9e6] px-3.5 py-3 text-xs leading-5 text-abss-error"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle size={16} className="flex-none mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>

                  {unconfirmedEmail && (
                    <button
                      type="button"
                      onClick={handleResendConfirmation}
                      disabled={resending}
                      className="mt-2.5 inline-flex items-center gap-1.5 font-sans font-semibold uppercase tracking-[0.1em] text-xs text-abss-amber hover:text-[#80652f] underline underline-offset-4 disabled:opacity-60"
                    >
                      {resending ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>Sending verification email…</span>
                        </>
                      ) : (
                        <span>Resend confirmation email</span>
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* =================================================
                  FORM
              ================================================= */}

              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* EMAIL */}

                <div>

                  <label
                    htmlFor="email"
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
                      id="email"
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

                {/* PASSWORD */}

                <div>

                  <div className="flex items-center justify-between mb-1.5">

                    <label
                      htmlFor="password"
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-[#606660]
                      "
                    >
                      Password
                    </label>

                    <a
                      href="/forgot-password"
                      className="
                        text-xs
                        font-sans font-semibold
                        uppercase
                        tracking-[0.08em]
                        text-abss-amber
                        hover:text-[#80652f]
                        transition-colors
                      "
                    >
                      Forgot password?
                    </a>

                  </div>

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
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      required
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
                        setShowPassword(!showPassword)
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
                        showPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>

                  </div>

                </div>

                {/* REMEMBER ME */}

                <label
                  className="
                    flex
                    items-center
                    gap-2.5
                    cursor-pointer
                    text-xs
                    text-[#656b65]
                  "
                >
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(event.target.checked)
                    }
                    className="
                      w-3.5
                      h-3.5
                      accent-[#b18b45]
                    "
                  />

                  <span>
                    Remember me
                  </span>
                </label>

                {/* =================================================
                    SIGN IN
                ================================================= */}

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
                    disabled:hover:translate-y-0
                  "
                >

                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={14} />

                      <span>
                        Sign in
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

                  {/* Shine */}

                  <span
                    className="
                      absolute
                      inset-y-0
                      -left-full
                      w-1/3
                      bg-white/20
                      skew-x-[-20deg]
                      transition-all
                      duration-700
                      group-hover:left-[120%]
                    "
                    aria-hidden="true"
                  />

                </button>

              </form>

              {/* =================================================
                  DIVIDER
              ================================================= */}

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
                  New to ABSS?
                </span>

                <div className="h-px flex-1 bg-[#202322]/12" />

              </div>

              {/* =================================================
                  CREATE ACCOUNT
              ================================================= */}

              <a
                href="/register"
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
                Create an account

                <MoveUpRight size={13} />
              </a>

            </div>
          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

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

export default Login;   
