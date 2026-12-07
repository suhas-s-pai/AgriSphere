import React, { useState, useEffect, useRef } from 'react';
import {
  HelpCircle,
  Phone,
  Mail,
  MapPin,
  Navigation,
  Globe,
  Wrench,
  Sprout,
  TrendingUp,
  KeyRound,
  Landmark,
  Bug,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Upload,
  X,
  Image as ImageIcon,
  ArrowRight,
  Ticket,
  RotateCcw,
} from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { supportApi } from '../../services/api.js';

const SUPPORT_OPTIONS = [
  {
    id: 'Technical Support',
    title: 'Technical Support',
    shortDesc: 'App navigation, GPS location, or device compatibility help.',
    icon: Wrench,
    accentBg: 'bg-sky-50 text-sky-700 border-sky-200',
    subjectPlaceholder: 'e.g. GPS location is not updating for my taluk',
    descriptionPrompt:
      'Mention your device/browser, the page you were using, and what happened.',
    attachmentHint: 'Optional: Attach a screenshot showing the issue.',
  },
  {
    id: 'Crop and Disease Assistance',
    title: 'Crop and Disease Assistance',
    shortDesc: 'Leaf spots, pest attacks, soil nutrition, or sowing advice.',
    icon: Sprout,
    accentBg: 'bg-emerald-50 text-[#15803D] border-emerald-200',
    subjectPlaceholder: 'e.g. Yellow spots on tomato leaves in Belagavi',
    descriptionPrompt:
      'Include crop name, crop stage, soil type, and visible symptoms.',
    attachmentHint: 'Optional: Upload a clear photo of the affected crop or leaf.',
  },
  {
    id: 'Market Price Assistance',
    title: 'Market Price Assistance',
    shortDesc: 'APMC mandi rates, buyer listings, or produce selling queries.',
    icon: TrendingUp,
    accentBg: 'bg-amber-50 text-amber-700 border-amber-200',
    subjectPlaceholder: 'e.g. Need help comparing onion mandi rates near Gokak',
    descriptionPrompt:
      'Share the commodity, variety, mandi/district name, and your question.',
    attachmentHint: 'Optional: Attach a screenshot of the mandi or buyer listing.',
  },
  {
    id: 'Account and Login Problems',
    title: 'Account and Login Problems',
    shortDesc: 'Sign-in trouble, password recovery, or seller profile verification.',
    icon: KeyRound,
    accentBg: 'bg-violet-50 text-violet-700 border-violet-200',
    subjectPlaceholder: 'e.g. Unable to verify seller profile documents',
    descriptionPrompt:
      'Describe the sign-in or profile issue (do not share your password).',
    attachmentHint: 'Optional: Attach a screenshot of any error message.',
  },
  {
    id: 'Government Scheme Assistance',
    title: 'Government Scheme Assistance',
    shortDesc: 'PM-KISAN, crop insurance, subsidy eligibility, or documents.',
    icon: Landmark,
    accentBg: 'bg-teal-50 text-teal-700 border-teal-200',
    subjectPlaceholder: 'e.g. PM-KISAN e-KYC or state subsidy eligibility query',
    descriptionPrompt:
      'Mention the scheme name, your district/state, and where you need guidance.',
    attachmentHint: 'Optional: Attach a screenshot of the portal or notice.',
  },
  {
    id: 'Report a Bug',
    title: 'Report a Bug',
    shortDesc: 'Report broken buttons, display errors, or incorrect data.',
    icon: Bug,
    accentBg: 'bg-rose-50 text-rose-700 border-rose-200',
    subjectPlaceholder: 'e.g. Page error when filtering fertilizers in Marketplace',
    descriptionPrompt:
      'Tell us the steps to reproduce the bug and what you expected to happen.',
    attachmentHint: 'Optional: Attach a screenshot of the bug or error screen.',
  },
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const HelpPage = () => {
  const { city, district, formattedName, isGps, isGlobal } = useLocationContext();
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const formSectionRef = useRef(null);

  const districtName = district || city || 'Regional';

  const [selectedCategory, setSelectedCategory] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    description: '',
  });
  const [attachment, setAttachment] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketResult, setTicketResult] = useState(null);

  // Pre-fill logged-in farmer details without overwriting user edits
  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.full_name || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  // Revoke object URL preview on change/unmount
  useEffect(() => {
    return () => {
      if (attachmentPreview) {
        URL.revokeObjectURL(attachmentPreview);
      }
    };
  }, [attachmentPreview]);

  const activeCategoryConfig =
    SUPPORT_OPTIONS.find((opt) => opt.id === selectedCategory) || null;

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setTicketResult(null);
    setSubmitError('');
    setFieldErrors((prev) => ({ ...prev, category: '' }));

    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 60);
  };

  const clearAttachment = () => {
    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview);
    }
    setAttachment(null);
    setAttachmentPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFieldErrors((prev) => ({ ...prev, attachment: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      clearAttachment();
      setFieldErrors((prev) => ({
        ...prev,
        attachment: 'Please select a valid image file (PNG, JPG, WEBP, or GIF).',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      clearAttachment();
      setFieldErrors((prev) => ({
        ...prev,
        attachment: 'Image attachment must be 5 MB or smaller.',
      }));
      return;
    }

    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview);
    }
    setAttachment(file);
    setAttachmentPreview(URL.createObjectURL(file));
    setFieldErrors((prev) => ({ ...prev, attachment: '' }));
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedDescription = formData.description.trim();

    if (!selectedCategory) {
      errors.category = 'Please choose a support category.';
    }

    if (!trimmedName) {
      errors.name = 'Farmer name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Registered email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!trimmedSubject) {
      errors.subject = 'Subject is required.';
    } else if (trimmedSubject.length < 4) {
      errors.subject = 'Subject must be at least 4 characters.';
    }

    if (!trimmedDescription) {
      errors.description = 'Detailed description is required.';
    } else if (trimmedDescription.length < 15) {
      errors.description = 'Please enter at least 15 characters describing your query.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('name', formData.name.trim());
      payload.append('email', formData.email.trim());
      payload.append('category', selectedCategory);
      payload.append('subject', formData.subject.trim());
      payload.append('description', formData.description.trim());
      payload.append('location', formattedName || '');
      if (attachment) {
        payload.append('attachment', attachment);
      }

      const res = await supportApi.submitTicket(payload);
      const data = res?.data?.data;

      if (!data?.ticketId) {
        setSubmitError('Unexpected server response. Please try submitting again.');
        return;
      }

      setTicketResult({
        ticketId: data.ticketId,
        category: data.category || selectedCategory,
        subject: data.subject || formData.subject.trim(),
        email: data.email || formData.email.trim(),
        attachmentIncluded: Boolean(data.attachmentIncluded),
        createdAt: data.createdAt || new Date().toISOString(),
        message: res?.data?.message,
      });

      setFormData((prev) => ({
        ...prev,
        subject: '',
        description: '',
      }));
      clearAttachment();
    } catch (error) {
      const serverData = error?.response?.data;
      if (serverData?.errors && typeof serverData.errors === 'object') {
        setFieldErrors((prev) => ({ ...prev, ...serverData.errors }));
      }
      setSubmitError(
        serverData?.message ||
          'Unable to submit your support request right now. Please check your connection or try again later.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetTicket = () => {
    setTicketResult(null);
    setSubmitError('');
    setFieldErrors({});
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Kisan Support & Helpdesk</span>
          </div>
          <h1 className="text-2xl font-bold text-[#14532D]">Help & Support Center</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Official farmer helplines and direct ticket support for{' '}
            <span className="font-semibold text-slate-800">{formattedName}</span>.
          </p>
        </div>

        {/* Location Badge */}
        <div className="flex items-center gap-1.5 bg-[#F8FAF6] border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-[#1F2937] shrink-0 self-start sm:self-auto">
          {isGps ? (
            <Navigation className="w-3.5 h-3.5 text-[#15803D]" />
          ) : isGlobal ? (
            <Globe className="w-3.5 h-3.5 text-slate-500" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
          )}
          <span className="font-semibold truncate max-w-[180px]">{formattedName}</span>
        </div>
      </div>

      {/* Preserved Farmer Helpline Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#1F2937]">Kisan Call Centre (KCC)</h3>
            <p className="text-xs text-[#64748B] mt-1">
              National toll-free agricultural helpline answering farmer queries in 22 regional languages.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <a
              href="tel:18001801551"
              className="text-base font-extrabold text-[#15803D] hover:underline"
            >
              1800-180-1551
            </a>
            <span className="text-[10px] text-slate-400 block mt-0.5">06:00 AM – 10:00 PM Daily</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#1F2937]">{districtName} Agri Helpdesk</h3>
            <p className="text-xs text-[#64748B] mt-1">
              Joint Director of Agriculture Office & District Agriculture Extension Counter.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <a
              href="tel:08312407215"
              className="text-base font-extrabold text-[#15803D] hover:underline"
            >
              0831-2407215 / 1800-425-3553
            </a>
            <span className="text-[10px] text-slate-400 block mt-0.5">Mon – Fri: 10 AM – 5:30 PM</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#1F2937]">Email Assistance</h3>
            <p className="text-xs text-[#64748B] mt-1">
              Submit agronomy questions, report app bugs, or suggest local market mandis.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <a
              href="mailto:support@agrisphere.in"
              className="text-sm font-bold text-[#15803D] hover:underline"
            >
              support@agrisphere.in
            </a>
            <span className="text-[10px] text-slate-400 block mt-0.5">Response within 24 hours</span>
          </div>
        </div>
      </div>

      {/* Interactive Farmer Support Category Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">
              How Can We Help You Today?
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Choose a support topic below to open a guided support form and receive a ticket reference by email.
            </p>
          </div>
          {selectedCategory && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-bold self-start sm:self-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{selectedCategory}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SUPPORT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedCategory === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectCategory(option.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-[#15803D] bg-[#F0FDF4] ring-2 ring-[#15803D]/20 shadow-xs'
                    : 'border-slate-200 bg-[#F8FAF6] hover:bg-white hover:border-emerald-300 hover:shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${option.accentBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform ${
                      isSelected ? 'text-[#15803D] translate-x-0.5' : 'text-slate-400'
                    }`}
                  />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#1F2937]">{option.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {option.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Farmer Support Form or Ticket Confirmation */}
      <div ref={formSectionRef}>
        {ticketResult ? (
          <div className="bg-white rounded-xl border border-emerald-200 p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0 border border-emerald-200">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#14532D]">
                  Support Request Submitted Successfully
                </h2>
                <p className="text-xs text-slate-600">
                  A confirmation email has been sent to{' '}
                  <strong className="text-slate-900">{ticketResult.email}</strong>, and our support team has received your query.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAF6] border border-slate-200 rounded-xl p-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block">
                  Ticket Reference
                </span>
                <div className="mt-1 inline-flex items-center gap-1.5 font-mono font-extrabold text-sm text-[#14532D]">
                  <Ticket className="w-4 h-4 text-[#15803D]" />
                  <span>{ticketResult.ticketId}</span>
                </div>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block">
                  Category
                </span>
                <span className="mt-1 font-bold text-[#1F2937] block">
                  {ticketResult.category}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block">
                  Subject
                </span>
                <span className="mt-1 font-semibold text-[#1F2937] block truncate">
                  {ticketResult.subject}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#64748B]">
                Please keep your Ticket Reference handy. Expected response time is within 24 hours.
              </p>
              <button
                type="button"
                onClick={handleResetTicket}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Submit Another Request</span>
              </button>
            </div>
          </div>
        ) : activeCategoryConfig ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${activeCategoryConfig.accentBg}`}
                >
                  <activeCategoryConfig.icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#14532D]">
                    {activeCategoryConfig.title} Request
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {activeCategoryConfig.descriptionPrompt}
                  </p>
                </div>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2.5 text-xs"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Could Not Submit Support Ticket</p>
                  <p className="mt-0.5 text-red-700">{submitError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Farmer Name */}
                <div className="space-y-1.5">
                  <label htmlFor="support-name" className="block font-bold text-slate-700">
                    Farmer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="support-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, name: e.target.value }));
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    placeholder="e.g. Basavaraj Patil"
                    className={`w-full rounded-xl border bg-[#F8FAF6] focus:bg-white px-3.5 py-2.5 text-xs text-[#1F2937] outline-none transition-all ${
                      fieldErrors.name
                        ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#15803D] focus:ring-2 focus:ring-emerald-200'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Registered Email Address */}
                <div className="space-y-1.5">
                  <label htmlFor="support-email" className="block font-bold text-slate-700">
                    Registered Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="support-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, email: e.target.value }));
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="e.g. farmer@example.com"
                    className={`w-full rounded-xl border bg-[#F8FAF6] focus:bg-white px-3.5 py-2.5 text-xs text-[#1F2937] outline-none transition-all ${
                      fieldErrors.email
                        ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#15803D] focus:ring-2 focus:ring-emerald-200'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fieldErrors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Support Category */}
                <div className="space-y-1.5">
                  <label htmlFor="support-category" className="block font-bold text-slate-700">
                    Support Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="support-category"
                    value={selectedCategory}
                    onChange={(e) => handleSelectCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAF6] focus:bg-white focus:border-[#15803D] focus:ring-2 focus:ring-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-[#1F2937] outline-none transition-all cursor-pointer"
                  >
                    {SUPPORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label htmlFor="support-subject" className="block font-bold text-slate-700">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="support-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, subject: e.target.value }));
                      if (fieldErrors.subject) setFieldErrors((prev) => ({ ...prev, subject: '' }));
                    }}
                    placeholder={activeCategoryConfig.subjectPlaceholder}
                    className={`w-full rounded-xl border bg-[#F8FAF6] focus:bg-white px-3.5 py-2.5 text-xs text-[#1F2937] outline-none transition-all ${
                      fieldErrors.subject
                        ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#15803D] focus:ring-2 focus:ring-emerald-200'
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fieldErrors.subject}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Detailed Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="support-description" className="block font-bold text-slate-700">
                    Detailed Description <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {formData.description.trim().length} / 3000
                  </span>
                </div>
                <textarea
                  id="support-description"
                  rows="4"
                  value={formData.description}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, description: e.target.value }));
                    if (fieldErrors.description) {
                      setFieldErrors((prev) => ({ ...prev, description: '' }));
                    }
                  }}
                  placeholder={activeCategoryConfig.descriptionPrompt}
                  className={`w-full rounded-xl border bg-[#F8FAF6] focus:bg-white p-3.5 text-xs text-[#1F2937] outline-none transition-all ${
                    fieldErrors.description
                      ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#15803D] focus:ring-2 focus:ring-emerald-200'
                  }`}
                />
                {fieldErrors.description && (
                  <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{fieldErrors.description}</span>
                  </p>
                )}
              </div>

              {/* Optional Image or Screenshot Attachment */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  Image or Screenshot Attachment{' '}
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    (Optional, max 5 MB)
                  </span>
                </label>

                {!attachment ? (
                  <label
                    htmlFor="support-attachment"
                    className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-[#F8FAF6] hover:bg-emerald-50/40 hover:border-[#15803D] px-4 py-3.5 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#15803D] shrink-0">
                        <Upload className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">
                          Click to upload a photo or screenshot
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {activeCategoryConfig.attachmentHint} (PNG, JPG, WEBP, GIF)
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#15803D] shrink-0">
                      Choose Image
                    </span>
                    <input
                      ref={fileInputRef}
                      id="support-attachment"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-[#F0FDF4] p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {attachmentPreview ? (
                        <img
                          src={attachmentPreview}
                          alt="Support attachment preview"
                          className="w-12 h-12 rounded-lg object-cover border border-emerald-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-[#15803D] shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{attachment.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {(attachment.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearAttachment}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      title="Remove attachment"
                      aria-label="Remove attachment"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {fieldErrors.attachment && (
                  <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{fieldErrors.attachment}</span>
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-[11px] text-[#64748B]">
                  You will receive an email confirmation with your unique support ticket ID.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] active:scale-[0.99] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Ticket & Sending Email...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Support Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-[#F8FAF6] rounded-xl border border-dashed border-slate-300 p-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-[#14532D]">
              Select a support category above to start
            </p>
            <p className="text-xs text-[#64748B]">
              Pick the option that best matches your need and our guided farmer support form will open here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpPage;
