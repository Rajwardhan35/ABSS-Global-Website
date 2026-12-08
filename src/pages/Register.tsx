import { ABSSLogo } from '../components/common/ABSSLogo';
import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MoveUpRight,
  UserRound,
  Building2,
  Mail,
  Phone,
  LockKeyhole,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import type { AccountType } from '../types';

const ALLOWED_ACCOUNT_TYPES: AccountType[] = [
  'Wholesale Buyer',
  'Business Partner',
  'Distributor',
  'Retailer',
];

export function Register() {
  const { refreshProfile } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [formData, setFormData] = useState<{
    fullName: string;
    companyName: string;
    email: string;
    phone: string;
    accountType: AccountType;
    password: string;
    confirmPassword: string;
  }>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    accountType: 'Wholesale Buyer',
    password: '',
    confirmPassword: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [confirmationSentEmail, setConfirmationSentEmail] = useState('');

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const trimmedName = formData.fullName.trim();
    const trimmedCompany = formData.companyName.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName || !trimmedCompany || !trimmedEmail || !trimmedPhone) {
      setErrorMessage('Please complete all required registration fields.');
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage(
        'Please accept the ABSS terms and conditions to create your account.'
      );
      return;
    }

    const safeAccountType: AccountType = ALLOWED_ACCOUNT_TYPES.includes(
      formData.accountType
    )
      ? formData.accountType
      : 'Wholesale Buyer';

    setSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: trimmedName,
            company_name: trimmedCompany,
            phone: trimmedPhone,
            account_type: safeAccountType,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      // Supabase returns an empty identities array when email enumeration protection
      // catches an existing registered account without an explicit error.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setErrorMessage(
          'An account with this email address already exists. Please sign in or reset your password.'
        );
        return;
      }

      if (data.session) {
        await refreshProfile();
        window.history.pushState({}, '', '/dashboard');
        window.dispatchEvent(new PopStateEvent('popstate'));
        return;
      }

      setConfirmationSentEmail(trimmedEmail);
    } catch {
      setErrorMessage(
        'Unable to create your account right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!confirmationSentEmail || resending) {
      return;
    }

    setResending(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: confirmationSentEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setStatusMessage(
        `Confirmation email re-sent to ${confirmationSentEmail}.`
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

        {/* =================================================
            BOTANICAL DECORATION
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
        </svg>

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

          {/* LOGIN */}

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
          REGISTER SECTION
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

        <div className="w-full max-w-[560px] px-5">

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

              Customer Registration

              <span className="w-7 h-px bg-[#b18b45]" />
            </div>

            <h1
              className="
                font-serif
                text-[34px]
                md:text-[40px]
                font-normal
                tracking-[-0.01em]
                leading-[1.12]
                text-abss-text
              "
            >
              Create your{' '}
              <span className="text-abss-amber">
                account.
              </span>
            </h1>

            <p
              className="
                mt-3
                text-[13px]
                leading-6
                text-[#626862]
                max-w-[410px]
                mx-auto
              "
            >
              Create an ABSS account to manage your wholesale
              enquiries, orders and business requirements.
            </p>

          </div>

          {/* =================================================
              REGISTER CARD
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

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 border border-[#9B3B2E]/35 bg-[#f7e9e6] px-3.5 py-3 text-xs leading-5 text-abss-error"
                >
                  <AlertCircle size={16} className="flex-none mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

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

              {confirmationSentEmail ? (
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
                      tracking-[-0.02em]
                      text-abss-text
                    "
                  >
                    Confirm your email address.
                  </h2>

                  <p
                    className="
                      mt-3
                      text-[12px]
                      leading-6
                      text-[#626862]
                    "
                  >
                    Your customer account has been created. We sent a
                    verification link to:
                  </p>

                  <p
                    className="
                      mt-1
                      text-[13px]
                      font-medium
                      text-abss-amber
                    "
                  >
                    {confirmationSentEmail}
                  </p>

                  <p
                    className="
                      mt-4
                      text-xs
                      leading-5
                      text-abss-muted
                    "
                  >
                    Please open the verification link in your inbox before
                    signing in.
                  </p>

                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={resending}
                    className="
                      mt-5
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      px-5
                      h-10
                      bg-abss-gold
                      text-[#171916]
                      border
                      border-abss-gold
                      font-sans font-semibold
                      text-xs
                      uppercase
                      tracking-[0.12em]
                      transition-colors
                      hover:bg-[#c9aa68]
                      disabled:opacity-60
                    "
                  >
                    {resending ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Resending…</span>
                      </>
                    ) : (
                      <span>Resend confirmation email</span>
                    )}
                  </button>
                </div>
              ) : (

              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* =================================================
                    NAME + COMPANY
                ================================================= */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* FULL NAME */}

                  <div>

                    <label
                      htmlFor="fullName"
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
                      Full name
                    </label>

                    <div className="relative">

                      <UserRound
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
                        id="fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Your full name"
                        required
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-3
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

                  {/* COMPANY */}

                  <div>

                    <label
                      htmlFor="companyName"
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
                      Company name
                    </label>

                    <div className="relative">

                      <Building2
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
                        id="companyName"
                        name="companyName"
                        type="text"
                        autoComplete="organization"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Company name"
                        required
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-3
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

                </div>

                {/* =================================================
                    EMAIL + PHONE
                ================================================= */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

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
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        required
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-3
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

                  {/* PHONE */}

                  <div>

                    <label
                      htmlFor="phone"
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
                      Phone number
                    </label>

                    <div className="relative">

                      <Phone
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
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 00000 00000"
                        required
                        className="
                          w-full
                          h-11
                          pl-10
                          pr-3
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

                </div>

                {/* =================================================
                    ACCOUNT TYPE
                ================================================= */}

                <div>

                  <label
                    htmlFor="accountType"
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
                    Account type
                  </label>

                  <select
                    id="accountType"
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleChange}
                    className="
                      w-full
                      h-11
                      px-3.5
                      bg-[#e6e2d8]
                      border
                      border-[#202322]/15
                      text-abss-text
                      text-[13px]
                      outline-none
                      transition-all
                      duration-300
                      focus:bg-[#eeeae1]
                      focus:border-[#b18b45]
                      focus:ring-1
                      focus:ring-[#c6a15b]/25
                    "
                  >
                    <option value="Wholesale Buyer">
                      Wholesale Buyer
                    </option>

                    <option value="Business Partner">
                      Business Partner
                    </option>

                    <option value="Distributor">
                      Distributor
                    </option>

                    <option value="Retailer">
                      Retailer
                    </option>
                  </select>

                </div>

                {/* =================================================
                    PASSWORDS
                ================================================= */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* PASSWORD */}

                  <div>

                    <label
                      htmlFor="password"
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
                      Password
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
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create password"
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

                  {/* CONFIRM PASSWORD */}

                  <div>

                    <label
                      htmlFor="confirmPassword"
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
                      Confirm password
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
                        id="confirmPassword"
                        name="confirmPassword"
                        type={
                          showConfirmPassword
                            ? 'text'
                            : 'password'
                        }
                        autoComplete="new-password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Repeat password"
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
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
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

                </div>

                {/* =================================================
                    TERMS
                ================================================= */}

                <label
                  className="
                    flex
                    items-start
                    gap-2.5
                    cursor-pointer
                    text-xs
                    leading-5
                    text-abss-muted
                  "
                >
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) =>
                      setAcceptedTerms(event.target.checked)
                    }
                    required
                    className="
                      mt-1
                      w-3.5
                      h-3.5
                      accent-[#b18b45]
                      shrink-0
                    "
                  />

                  <span>
                    I agree to the ABSS terms and conditions
                    and acknowledge the account information
                    provided above.
                  </span>
                </label>

                {/* =================================================
                    CREATE ACCOUNT BUTTON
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
                      <span>Creating account…</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Create account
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
              )}

              {/* =================================================
                  LOGIN LINK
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
                  Already registered?
                </span>

                <div className="h-px flex-1 bg-[#202322]/12" />

              </div>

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
                Back to login

                <ArrowLeft size={13} />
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

export default Register;    