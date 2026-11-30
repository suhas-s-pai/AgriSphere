import React, { useMemo, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bug,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Eye,
  CloudSun,
  AlertTriangle,
  Leaf,
  FlaskConical,
  PhoneCall,
  Info,
  MapPin,
  ChevronRight,
  Microscope,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react';
import {
  diseasesAndPestsData,
  getDiseaseOrPestById,
} from '../../data/diseasesData.js';

const SafeImg = ({ src, fallbackSrc, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc && fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
};

const DetailSection = ({ icon: Icon, iconTone, title, children }) => (
  <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-3">
    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon className="w-5 h-5" />
      </div>
      <h2 className="text-base sm:text-lg font-bold text-[#14532D]">{title}</h2>
    </div>
    <div className="text-xs sm:text-sm text-[#1F2937] leading-relaxed">{children}</div>
  </section>
);

const DiseaseDetailsPage = () => {
  const { issueId } = useParams();
  const navigate = useNavigate();

  const issue = useMemo(() => getDiseaseOrPestById(issueId), [issueId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [issueId]);

  const relatedIssues = useMemo(() => {
    if (!issue) return [];
    const explicitlySimilar = (issue.similarIssues || [])
      .map((id) => getDiseaseOrPestById(id))
      .filter(Boolean);
    const sameCropOthers = diseasesAndPestsData.filter(
      (item) =>
        item.id !== issue.id &&
        item.crop === issue.crop &&
        !explicitlySimilar.some((sim) => sim.id === item.id)
    );
    return [...explicitlySimilar, ...sameCropOthers].slice(0, 4);
  }, [issue]);

  if (!issue) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <Bug className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-bold text-[#1F2937]">
            Disease or Pest Guide Not Found
          </h1>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            The requested plant health record could not be located. Explore all verified diseases and pests in the AgriSphere Plant Health Hub.
          </p>
          <button
            type="button"
            onClick={() => navigate('/diseases-pests')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Diseases &amp; Pests</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-agri-fade-up">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
        <Link
          to="/diseases-pests"
          className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:text-[#14532D] bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Diseases &amp; Pests</span>
        </Link>
        <span>/</span>
        <span>{issue.crop}</span>
        <span>/</span>
        <span className="font-semibold text-[#1F2937]">{issue.name}</span>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Dual Visuals: Crop Image & Specimen/Symptom Photo */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-1 bg-slate-100 min-h-[240px]">
            <div className="relative h-full">
              <SafeImg
                src={issue.cropImage}
                fallbackSrc={issue.symptomImage}
                alt={`${issue.crop} crop`}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 left-3 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                Affected Crop: {issue.crop}
              </span>
            </div>
            <div className="relative h-full">
              <SafeImg
                src={issue.symptomImage}
                fallbackSrc={issue.cropImage}
                alt={`${issue.name} specimen`}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 right-3 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                {issue.type} Reference
              </span>
            </div>
          </div>

          {/* Identity & Highlights */}
          <div className="lg:col-span-7 p-6 sm:p-7 space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide ${
                    issue.severity === 'Severe'
                      ? 'bg-rose-100 text-rose-800'
                      : issue.severity === 'High'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {issue.severity} Risk
                </span>
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#DCFCE7] text-[#14532D]">
                  {issue.type} • {issue.categoryGroup}
                </span>
                {issue.isKarnatakaPriority && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 border border-amber-300 text-amber-900">
                    <MapPin className="w-3.5 h-3.5" />
                    Karnataka Focus
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] tracking-tight">
                {issue.name}
              </h1>
              <p className="text-xs sm:text-sm italic text-[#64748B] mt-1">
                Causal Agent / Pest: {issue.scientificName}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <span className="font-bold text-[#14532D] block mb-1">Affected Crop(s)</span>
                <p className="text-[#1F2937] font-medium">
                  {issue.affectedCrops?.join(', ') || issue.crop}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <span className="font-bold text-[#14532D] block mb-1">
                  Regional Belts (Karnataka &amp; India)
                </span>
                <p className="text-[#1F2937]">{issue.karnatakaRegions}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Symptoms & Early Warning */}
          <DetailSection
            icon={Eye}
            iconTone="bg-rose-50 text-rose-700"
            title="Symptoms, Visible Signs & Early Warning"
          >
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200">
                <p className="text-xs font-bold text-rose-900 uppercase tracking-wide mb-1">
                  Visible Symptoms &amp; Signs
                </p>
                <p className="text-rose-950">{issue.symptoms}</p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wide mb-1">
                  Early Warning Signs for Field Scouting
                </p>
                <p className="text-amber-950">{issue.earlyWarningSigns}</p>
              </div>
            </div>
          </DetailSection>

          {/* 2. Causes & Favorable Conditions */}
          <DetailSection
            icon={CloudSun}
            iconTone="bg-sky-50 text-sky-700"
            title="Causes, Spread Mechanism & Favorable Conditions"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-1">
                <p className="text-xs font-bold text-[#14532D] uppercase tracking-wide">
                  Causes &amp; Spread Mechanism
                </p>
                <p className="text-xs sm:text-sm text-[#1F2937]">{issue.causes}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-1">
                <p className="text-xs font-bold text-[#14532D] uppercase tracking-wide">
                  Conditions Encouraging Development
                </p>
                <p className="text-xs sm:text-sm text-[#1F2937]">
                  {issue.favorableConditions}
                </p>
              </div>
            </div>
          </DetailSection>

          {/* 3. Distinguish from Nutrient Deficiencies & Look-alikes */}
          <DetailSection
            icon={Microscope}
            iconTone="bg-indigo-50 text-indigo-700"
            title="Distinguishing from Nutrient Deficiencies & Similar Issues"
          >
            <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 text-indigo-950">
              {issue.nutrientDeficiencyLookalike}
            </div>
          </DetailSection>

          {/* 4. Prevention, Organic & Management Practices */}
          <DetailSection
            icon={Leaf}
            iconTone="bg-[#DCFCE7] text-[#15803D]"
            title="Prevention, Organic Control & Agronomic Management"
          >
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <p className="text-xs font-bold text-[#14532D] uppercase tracking-wide mb-1">
                  Prevention Methods
                </p>
                <p>{issue.prevention}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#DCFCE7]/60 border border-emerald-200">
                <p className="text-xs font-bold text-[#14532D] uppercase tracking-wide mb-1">
                  Organic &amp; Biological Control Methods
                </p>
                <p className="text-[#14532D]">{issue.organicControl}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <p className="text-xs font-bold text-[#14532D] uppercase tracking-wide mb-1">
                  Recommended Field Management Practices
                </p>
                <p>{issue.managementPractices}</p>
              </div>
            </div>
          </DetailSection>

          {/* 5. Chemical Control & Safe-Use Instructions */}
          <DetailSection
            icon={FlaskConical}
            iconTone="bg-amber-50 text-amber-700"
            title="Chemical Control Options & Safe-Use Guidance"
          >
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-950">
                {issue.chemicalControl}
              </div>

              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Label-Compliant Pesticide Safety Checklist
                </p>
                <ul className="list-disc pl-5 space-y-0.5">
                  <li>Never exceed recommended CIBRC/State Agricultural University label concentration.</li>
                  <li>Observe mandatory Pre-Harvest Interval (PHI) before picking edible produce.</li>
                  <li>Wear mask, gloves, and full sleeves; spray during calm morning or evening hours protecting bees and water bodies.</li>
                </ul>
              </div>
            </div>
          </DetailSection>
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          {/* When to Seek Expert Advice */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2 text-[#14532D]">
              <PhoneCall className="w-4 h-4 text-[#15803D]" />
              <h3 className="text-sm font-bold">When to Seek Expert Advice</h3>
            </div>
            <p className="text-xs text-[#334155] leading-relaxed">
              {issue.whenToSeekExpertAdvice}
            </p>
            <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200 text-[11px] text-[#475569] space-y-1">
              <p className="font-bold text-[#14532D]">Farmer Support Channels:</p>
              <p>• Kisan Call Centre (Toll-Free): 1800-180-1551</p>
              <p>• Nearest Krishi Vigyan Kendra (KVK) / Raitha Samparka Kendra (Karnataka)</p>
            </div>
          </div>

          {/* Related Look-Alikes & Same-Crop Guides */}
          {relatedIssues.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center gap-2 text-[#14532D]">
                <ClipboardCheck className="w-4 h-4 text-[#15803D]" />
                <h3 className="text-sm font-bold">Compare Similar &amp; {issue.crop} Issues</h3>
              </div>
              <div className="space-y-2.5">
                {relatedIssues.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/diseases-pests/${rel.id}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAF6] hover:bg-[#DCFCE7]/45 border border-slate-200/80 hover:border-[#15803D] transition-colors group"
                  >
                    <SafeImg
                      src={rel.symptomImage}
                      fallbackSrc={rel.cropImage}
                      alt={rel.name}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1F2937] group-hover:text-[#15803D] truncate">
                        {rel.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {rel.type} • {rel.severity} Risk
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#15803D] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Links to Other AgriSphere Modules */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 shadow-2xs">
            <h3 className="text-sm font-bold text-[#14532D]">Related AgriSphere Tools</h3>
            <Link
              to="/soil-fertilizers"
              className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAF6] hover:bg-[#DCFCE7]/40 border border-slate-200 text-xs font-semibold text-[#1F2937]"
            >
              <span>Check Soil Health &amp; Deficiency Balance</span>
              <ChevronRight className="w-4 h-4 text-[#15803D]" />
            </Link>
            <Link
              to="/crops"
              className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAF6] hover:bg-[#DCFCE7]/40 border border-slate-200 text-xs font-semibold text-[#1F2937]"
            >
              <span>Open Crop Cultivation Guide</span>
              <ChevronRight className="w-4 h-4 text-[#15803D]" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DiseaseDetailsPage;
