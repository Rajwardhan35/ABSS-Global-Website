import { useState, useEffect, FormEvent } from 'react';
import {
  Mail,
  MapPin,
  Check,
  Copy,
  ArrowRight,
  MoveUpRight,
  AlertCircle,
  ChevronDown,
  Loader2,
} from 'lucide-react';

import { companyInfo } from '../../data/company';
import { verifiedProducts } from '../../data/products';
import { procurementSteps } from '../../data/process';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { EnquiryFormData } from '../../types';
import { formatEnquirySummary } from '../../utils/enquiryHelper';

type EnquiryField = keyof EnquiryFormData;
type FieldErrors = Partial<Record<EnquiryField, string>>;
type TouchedFields = Partial<Record<EnquiryField, boolean>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[0-9()\s-]{7,20}$/;

function validateField(name: EnquiryField, value: string): string {
  const trimmed = value.trim();

  switch (name) {
    case 'fullName':
      if (!trimmed) return 'Please enter your full name.';
      if (trimmed.length < 2 || trimmed.length > 120) {
        return 'Full name must be between 2 and 120 characters.';
      }
      return '';
    case 'companyName':
      if (!trimmed) return 'Please enter your company or business name.';
      if (trimmed.length > 160) {
        return 'Company name must be 160 characters or fewer.';
      }
      return '';
    case 'email':
      if (!trimmed) return 'Please enter your email address.';
      if (trimmed.length < 5 || trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
        return 'Please enter a valid email address.';
      }
      return '';
    case 'phone':
      if (!trimmed) return '';
      if (trimmed.length > 40 || !PHONE_PATTERN.test(trimmed)) {
        return 'Please enter a valid phone number.';
      }
      return '';
    case 'productName':
      if (!trimmed) return 'Please select a product of interest.';
      if (trimmed.length < 2 || trimmed.length > 160) {
        return 'Selected product must be between 2 and 160 characters.';
      }
      return '';
    case 'message':
      if (!trimmed) {
        return 'Please share your product requirements or message.';
      }
      if (trimmed.length < 5 || trimmed.length > 4000) {
        return 'Message must be between 5 and 4000 characters.';
      }
      return '';
    default:
      return '';
  }
}

interface ContactSectionProps {
  selectedProductName?: string;
  onClearSelectedProduct?: () => void;
}

export function ContactSection({
  selectedProductName,
  onClearSelectedProduct,
}: ContactSectionProps) {
  const { profile, user } = useAuth();
  const [formData, setFormData] = useState<EnquiryFormData>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    productName: selectedProductName || 'General Wholesale Enquiry',
    message: '',
  });

  const [touched, setTouched] = useState<TouchedFields>({});
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    companyInfo.address
  )}`;

  useEffect(() => {
    if (!profile && !user) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || profile?.full_name || '',
      companyName: prev.companyName || profile?.company_name || '',
      email: prev.email || profile?.email || user?.email || '',
      phone: prev.phone || profile?.phone || '',
    }));
  }, [profile, user]);

  useEffect(() => {
    if (selectedProductName) {
      setFormData((prev) => ({
        ...prev,
        productName: selectedProductName,
      }));
      setFieldErrors((prev) => ({ ...prev, productName: '' }));
    }
  }, [selectedProductName]);

  const handleFieldChange = (name: EnquiryField, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (touched[name] || fieldErrors[name]) {
      const error = validateField(name, value);
      setFieldErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  const handleFieldBlur = (name: EnquiryField) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setFieldErrors((prev) => ({ ...prev, [name]: error }));
  };

  const getFieldClassName = (name: EnquiryField, extra = '') => {
    const hasError = Boolean(touched[name] && fieldErrors[name]);
    return `w-full px-4 bg-white border rounded-[2px] text-abss-text text-base placeholder:text-abss-muted focus:outline-none transition-colors ${
      hasError
        ? 'border-abss-error focus:border-abss-error focus:ring-2 focus:ring-[#9B3B2E]/20'
        : 'border-abss-border focus:border-abss-dark-secondary focus:ring-2 focus:ring-abss-dark-secondary/20'
    } ${extra}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fields: EnquiryField[] = [
      'fullName',
      'companyName',
      'email',
      'phone',
      'productName',
      'message',
    ];

    const nextTouched: TouchedFields = {};
    const nextErrors: FieldErrors = {};
    let firstInvalidField: EnquiryField | null = null;

    for (const field of fields) {
      nextTouched[field] = true;
      const error = validateField(field, formData[field]);
      if (error) {
        nextErrors[field] = error;
        if (!firstInvalidField) {
          firstInvalidField = field;
        }
      }
    }

    setTouched(nextTouched);
    setFieldErrors(nextErrors);

    if (firstInvalidField) {
      const fieldIdMap: Record<EnquiryField, string> = {
        fullName: 'enquiry-fullname',
        companyName: 'enquiry-company',
        email: 'enquiry-email',
        phone: 'enquiry-phone',
        productName: 'enquiry-product',
        message: 'enquiry-message',
      };
      document.getElementById(fieldIdMap[firstInvalidField])?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      // Do not chain .select() because anonymous INSERT RLS does not permit SELECT.
      const { error } = await supabase.from('enquiries').insert({
        full_name: formData.fullName.trim(),
        company_name: formData.companyName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        product_name: formData.productName.trim(),
        message: formData.message.trim(),
      });

      if (error) {
        throw new Error(error.message);
      }

      setSubmitted(true);
    } catch {
      setSubmitError(
        'We could not send your enquiry right now. Please try again or copy the summary below and contact ABSS directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    const summary = formatEnquirySummary(formData);

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmitError('');
    setCopied(false);
    setTouched({});
    setFieldErrors({});

    if (onClearSelectedProduct) {
      onClearSelectedProduct();
    }

    setFormData({
      fullName: '',
      companyName: '',
      email: '',
      phone: '',
      productName: 'General Wholesale Enquiry',
      message: '',
    });
  };

  return (
    <section
      id="contact"
      className="section-space relative overflow-hidden bg-abss-surface text-abss-text"
    >
      <div className="page-width">
        {/* Header: single primary heading + intro directly underneath */}
        <div className="max-w-2xl mb-12 reveal">
          <p className="eyebrow text-abss-amber">Wholesale enquiry</p>

          <h2 className="font-serif font-normal tracking-[-0.01em] text-abss-text !mb-4">
            Discuss your wholesale requirements.
          </h2>

          <p className="text-[1.0625rem] leading-[1.65] text-abss-muted max-w-[60ch] !mb-0">
            Share your product requirement, business details and enquiry with
            ABSS Global Corporation.
          </p>
        </div>

        {/* Main contact & location layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-abss-border bg-abss-card">
          {/* Left information + Location panel */}
          <div className="lg:col-span-4 bg-abss-surface text-abss-text p-7 sm:p-10 lg:p-10 border-b lg:border-b-0 lg:border-r border-abss-border">
            <div className="flex items-center gap-3 pb-5 border-b border-abss-border">
              <Mail
                size={18}
                strokeWidth={1.5}
                className="text-abss-amber"
              />

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-muted">
                Start a conversation
              </span>
            </div>

            <p className="mt-6 text-base leading-[1.65] text-abss-muted">
              Use the enquiry form to share your requirements with the ABSS
              team.
            </p>

            {/* Folded Location */}
            <div className="mt-8 pt-7 border-t border-abss-border">
              <div className="flex items-start gap-3.5">
                <MapPin
                  size={18}
                  strokeWidth={1.5}
                  className="text-abss-amber flex-none mt-1"
                />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-muted mb-2">
                    Company location
                  </p>

                  <p className="text-sm leading-relaxed text-abss-text">
                    {companyInfo.addressLines[0]}
                    <br />
                    {companyInfo.addressLines[1]}
                  </p>

                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-3 min-h-[44px] text-xs font-semibold uppercase tracking-[0.1em] text-abss-amber underline underline-offset-4 hover:text-abss-amber-hover transition-colors"
                  >
                    <span>Open in Google Maps</span>
                    <MoveUpRight size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* Process flow reconciled with 4-step BusinessProcess */}
            <div className="mt-8 pt-7 border-t border-abss-border">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-muted mb-4">
                Enquiry flow
              </p>

              <div className="space-y-3">
                {procurementSteps.map((step) => (
                  <div key={step.stepNumber} className="flex items-center gap-3">
                    <span className="font-serif text-sm font-normal text-abss-amber">
                      {step.stepNumber}
                    </span>

                    <span className="text-sm text-abss-text">{step.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8 bg-abss-card p-7 sm:p-10 lg:p-12">
            {submitted ? (
              <div className="max-w-2xl" role="status" aria-live="polite">
                <div className="w-12 h-12 rounded-full border border-abss-gold flex items-center justify-center mb-7">
                  <Check size={21} className="text-abss-amber" />
                </div>

                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abss-amber mb-3">
                  Enquiry submitted
                </p>

                <h3 className="font-serif text-2xl md:text-3xl font-normal leading-tight mb-4 text-abss-text">
                  Your wholesale enquiry has been submitted.
                </h3>

                <p className="text-base text-abss-muted leading-[1.65] mb-7">
                  Your enquiry details are shown below so you can keep a copy
                  for your records.
                </p>

                {/* Summary */}
                <div className="bg-abss-surface text-abss-text p-5 border border-abss-border text-sm leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {formatEnquirySummary(formData)}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 mt-5">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="button button-red"
                  >
                    {copied ? (
                      <>
                        <span>Copied</span>
                        <Check size={15} />
                      </>
                    ) : (
                      <>
                        <span>Copy Summary</span>
                        <Copy size={15} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="button button-outline"
                  >
                    <span>Send Another</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Name / Company */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-fullname"
                      className="block text-[13px] font-semibold text-abss-text mb-2"
                    >
                      Full Name *
                    </label>

                    <input
                      id="enquiry-fullname"
                      type="text"
                      required
                      name="fullName"
                      autoComplete="name"
                      value={formData.fullName}
                      onChange={(e) =>
                        handleFieldChange('fullName', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('fullName')}
                      aria-invalid={Boolean(
                        touched.fullName && fieldErrors.fullName
                      )}
                      aria-describedby={
                        touched.fullName && fieldErrors.fullName
                          ? 'enquiry-fullname-error'
                          : undefined
                      }
                      placeholder="Your full name"
                      className={getFieldClassName('fullName', 'h-[52px]')}
                    />

                    {touched.fullName && fieldErrors.fullName && (
                      <p
                        id="enquiry-fullname-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                      >
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-company"
                      className="block text-[13px] font-semibold text-abss-text mb-2"
                    >
                      Company / Business *
                    </label>

                    <input
                      id="enquiry-company"
                      type="text"
                      required
                      name="companyName"
                      autoComplete="organization"
                      value={formData.companyName}
                      onChange={(e) =>
                        handleFieldChange('companyName', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('companyName')}
                      aria-invalid={Boolean(
                        touched.companyName && fieldErrors.companyName
                      )}
                      aria-describedby={
                        touched.companyName && fieldErrors.companyName
                          ? 'enquiry-company-error'
                          : undefined
                      }
                      placeholder="Your company name"
                      className={getFieldClassName('companyName', 'h-[52px]')}
                    />

                    {touched.companyName && fieldErrors.companyName && (
                      <p
                        id="enquiry-company-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                      >
                        {fieldErrors.companyName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email / Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-[13px] font-semibold text-abss-text mb-2"
                    >
                      Email Address *
                    </label>

                    <input
                      id="enquiry-email"
                      type="email"
                      required
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleFieldChange('email', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(touched.email && fieldErrors.email)}
                      aria-describedby={
                        touched.email && fieldErrors.email
                          ? 'enquiry-email-error'
                          : undefined
                      }
                      placeholder="name@company.com"
                      className={getFieldClassName('email', 'h-[52px]')}
                    />

                    {touched.email && fieldErrors.email && (
                      <p
                        id="enquiry-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-[13px] font-semibold text-abss-text mb-2"
                    >
                      Phone Number
                    </label>

                    <input
                      id="enquiry-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        handleFieldChange('phone', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('phone')}
                      aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                      aria-describedby={
                        touched.phone && fieldErrors.phone
                          ? 'enquiry-phone-error'
                          : undefined
                      }
                      placeholder="Your phone number"
                      className={getFieldClassName('phone', 'h-[52px]')}
                    />

                    {touched.phone && fieldErrors.phone && (
                      <p
                        id="enquiry-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                      >
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Product */}
                <div>
                  <label
                    htmlFor="enquiry-product"
                    className="block text-[13px] font-semibold text-abss-text mb-2"
                  >
                    Product of Interest *
                  </label>

                  <div className="relative">
                    <select
                      id="enquiry-product"
                      required
                      name="productName"
                      value={formData.productName}
                      onChange={(e) =>
                        handleFieldChange('productName', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('productName')}
                      aria-invalid={Boolean(
                        touched.productName && fieldErrors.productName
                      )}
                      aria-describedby={
                        touched.productName && fieldErrors.productName
                          ? 'enquiry-product-error'
                          : undefined
                      }
                      className={getFieldClassName(
                        'productName',
                        'h-[52px] appearance-none pr-11'
                      )}
                    >
                      <option value="General Wholesale Enquiry">
                        General Wholesale Enquiry
                      </option>

                      {verifiedProducts.map((product) => (
                        <option key={product.id} value={product.name}>
                          {product.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-abss-muted"
                      aria-hidden="true"
                    />
                  </div>

                  {touched.productName && fieldErrors.productName && (
                    <p
                      id="enquiry-product-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                    >
                      {fieldErrors.productName}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-[13px] font-semibold text-abss-text mb-2"
                  >
                    Requirements & Message *
                  </label>

                  <textarea
                    id="enquiry-message"
                    required
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      handleFieldChange('message', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('message')}
                    aria-invalid={Boolean(
                      touched.message && fieldErrors.message
                    )}
                    aria-describedby={
                      touched.message && fieldErrors.message
                        ? 'enquiry-message-error'
                        : undefined
                    }
                    placeholder="Tell us about your product requirement, quantity, destination or other questions..."
                    className={getFieldClassName('message', 'py-3.5 resize-y')}
                  />

                  {touched.message && fieldErrors.message && (
                    <p
                      id="enquiry-message-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-abss-error !mb-0"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {/* Submit Error */}
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 bg-[#f7e9e6] border border-[#9B3B2E]/30 text-abss-error text-sm"
                  >
                    <AlertCircle size={17} className="flex-none mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="button button-red disabled:opacity-60 disabled:cursor-wait"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <span>Send Wholesale Enquiry</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <span className="text-sm text-abss-muted">
                    Required fields are marked with *
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
