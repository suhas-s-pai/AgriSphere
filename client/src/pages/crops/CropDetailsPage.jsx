import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Sprout,
  ThermometerSun,
  CloudRain,
  Layers,
  Calendar,
  Clock,
  Droplets,
  FlaskConical,
  Bug,
  ShieldAlert,
  Wheat,
  Archive,
  TrendingUp,
  MapPin,
  Tractor,
  Sparkles,
  CheckCircle2,
  Info,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cropsData, getCropById } from '../../data/cropsData.js';
import { useLocationContext } from '../../context/LocationContext.jsx';

const DetailHeroImage = ({ crop }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !crop.image) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#DCFCE7] via-emerald-100 to-amber-50 flex flex-col items-center justify-center p-6">
        <span className="text-6xl">{crop.icon}</span>
        <span className="text-sm font-bold text-[#14532D] mt-2">{crop.name}</span>
      </div>
    );
  }

  return (
    <img
      src={crop.image}
      alt={crop.name}
      onError={() => setHasError(true)}
      className="w-full h-full object-cover"
    />
  );
};

const SectionCard = ({ id, icon: Icon, iconBg, title, subtitle, children }) => (
  <section
    id={id}
    className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs scroll-mt-20"
  >
    <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-[#14532D]">{title}</h2>
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
    </div>
    <div className="mt-4">{children}</div>
  </section>
);

const CropDetailsPage = () => {
  const { cropId } = useParams();
  const navigate = useNavigate();
  const { state, district, city, isGlobal, formattedName } = useLocationContext();

  const crop = useMemo(() => getCropById(cropId), [cropId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [cropId]);

  const relatedCrops = useMemo(() => {
    if (!crop) return [];
    return cropsData
      .filter((item) => item.category === crop.category && item.id !== crop.id)
      .slice(0, 4);
  }, [crop]);

  if (!crop) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <Sprout className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-bold text-[#1F2937]">Crop Guide Not Found</h1>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            We could not find cultivation information for the requested crop. Browse all {cropsData.length} crops in the AgriSphere Crop Information Hub.
          </p>
          <button
            type="button"
            onClick={() => navigate('/crops')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Crop Information</span>
          </button>
        </div>
      </div>
    );
  }

  const activeRegionName = isGlobal
    ? 'India'
    : district || city || state || formattedName;

  const isRegionMatch =
    Boolean(state) &&
    !isGlobal &&
    crop.suitableStates?.some(
      (s) =>
        s.toLowerCase().includes(state.toLowerCase()) ||
        state.toLowerCase().includes(s.toLowerCase())
    );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-agri-fade-up">
      {/* Breadcrumb & Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Link
            to="/crops"
            className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:text-[#14532D] bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Crops</span>
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-500">{crop.category}</span>
          <span>/</span>
          <span className="font-semibold text-[#1F2937]">{crop.name}</span>
        </div>

        {/* Section Quick-Jump Pills */}
        <div className="hidden md:flex items-center gap-1.5 text-xs">
          {[
            { href: '#climate-soil', label: 'Soil & Climate' },
            { href: '#seeds-sowing', label: 'Seeds & Sowing' },
            { href: '#water-nutrients', label: 'Irrigation & NPK' },
            { href: '#pests-diseases', label: 'Pests & Diseases' },
            { href: '#harvest-storage', label: 'Harvest & Storage' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#475569] hover:text-[#15803D] hover:border-[#15803D] font-medium transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Crop Photograph */}
          <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] bg-slate-100">
            <DetailHeroImage crop={crop} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/10 pointer-events-none" />
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
              <span className="px-3 py-1 rounded-lg bg-white/95 text-[#14532D] text-xs font-bold shadow-2xs">
                {crop.category}
              </span>
              {crop.seasons.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-lg bg-[#15803D] text-white text-xs font-bold shadow-2xs"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Crop Identity & Key Metrics */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl" aria-hidden="true">
                      {crop.icon}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] tracking-tight">
                      {crop.name}
                    </h1>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                    <span className="font-semibold text-[#1F2937]">Local Names:</span> {crop.localName}{' '}
                    <span className="mx-1.5 text-slate-300">|</span>
                    <span className="italic">{crop.scientificName}</span>
                  </p>
                </div>

                {isRegionMatch && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                    Suitable in {state}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#334155] mt-3 leading-relaxed">{crop.summary}</p>
            </div>

            {/* 4 Key Farmer Snapshot Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B]">
                  <ThermometerSun className="w-3.5 h-3.5 text-amber-600" />
                  <span>Ideal Temp</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#1F2937] mt-1">
                  {crop.climate.temperature.split('(')[0].trim()}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B]">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  <span>Growth Duration</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#1F2937] mt-1">
                  {crop.duration.split('(')[0].trim()}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B]">
                  <Calendar className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Best Season(s)</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#1F2937] mt-1">
                  {crop.seasons.join(' / ')}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#DCFCE7]/60 border border-emerald-200">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#14532D]">
                  <TrendingUp className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Avg. Yield*</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#14532D] mt-1">
                  {crop.expectedYield.range.split('(')[0].trim()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Regional Adaptation Banner */}
      <div className="bg-[#DCFCE7]/70 rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs text-[#14532D] leading-relaxed">
            <span className="font-bold">Regional Context ({activeRegionName}): </span>
            {isRegionMatch
              ? `${crop.name} is widely cultivated in ${state}. Always verify exact seed varieties and fertilizer doses against your Soil Health Card.`
              : `Major cultivating states include ${crop.suitableStates.join(', ')}. Consult your local Krishi Vigyan Kendra (KVK) for district-level suitability.`}
          </p>
        </div>

        <Link
          to="/soil-fertilizers"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-[#14532D] hover:bg-emerald-50 shrink-0 self-start sm:self-auto"
        >
          <span>Soil NPK Calculator</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Climate, Season & Soil Requirements */}
          <SectionCard
            id="climate-soil"
            icon={ThermometerSun}
            iconBg="bg-amber-50 text-amber-700"
            title="Climate, Season & Soil Requirements"
            subtitle="Optimal temperature, rainfall, season windows, and soil conditions"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#14532D] text-xs uppercase tracking-wide">
                  <Calendar className="w-4 h-4 text-[#15803D]" />
                  <span>Suitable Growing Seasons</span>
                </div>
                <p className="text-xs text-[#1F2937] leading-relaxed">{crop.seasonDetails}</p>
                <p className="text-xs text-[#64748B]">
                  <span className="font-semibold text-[#1F2937]">Full Duration:</span> {crop.duration}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#14532D] text-xs uppercase tracking-wide">
                  <CloudRain className="w-4 h-4 text-sky-600" />
                  <span>Ideal Climate &amp; Temperature</span>
                </div>
                <p className="text-xs text-[#1F2937] leading-relaxed">{crop.climate.summary}</p>
                <div className="text-xs text-[#64748B] space-y-0.5">
                  <p>
                    <span className="font-semibold text-[#1F2937]">Temperature:</span>{' '}
                    {crop.climate.temperature}
                  </p>
                  <p>
                    <span className="font-semibold text-[#1F2937]">Rainfall:</span>{' '}
                    {crop.climate.rainfall}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#14532D] text-xs uppercase tracking-wide">
                  <Layers className="w-4 h-4 text-[#15803D]" />
                  <span>Suitable Soil Types &amp; Ideal pH</span>
                </div>
                <p className="text-xs text-[#1F2937] leading-relaxed">{crop.soilDetails}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {crop.soilTags.map((soil) => (
                    <span
                      key={soil}
                      className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-[#14532D]"
                    >
                      {soil}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Section 2: Seeds, Land Preparation & Sowing */}
          <SectionCard
            id="seeds-sowing"
            icon={Tractor}
            iconBg="bg-emerald-50 text-[#15803D]"
            title="Seed Selection, Land Preparation & Sowing"
            subtitle="Recommended varieties, seed treatment, seed rate, and spacing"
          >
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                <h3 className="font-bold text-[#14532D] text-sm">
                  1. Recommended Varieties &amp; Seed Selection
                </h3>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold">Popular Varieties / Hybrids:</span>{' '}
                  {crop.seedAndVarieties.popularVarieties}
                </p>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold">Seed Selection &amp; Treatment:</span>{' '}
                  {crop.seedAndVarieties.seedSelection}
                </p>
                <p className="text-[#14532D] bg-[#DCFCE7]/60 px-3 py-2 rounded-lg font-medium">
                  <span className="font-bold">Seed Rate:</span> {crop.seedAndVarieties.seedRate}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-1.5">
                <h3 className="font-bold text-[#14532D] text-sm">2. Land Preparation</h3>
                <p className="text-[#1F2937] leading-relaxed">{crop.landPreparation}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                <h3 className="font-bold text-[#14532D] text-sm">
                  3. Sowing Method, Timing &amp; Spacing
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="bg-white p-3 rounded-lg border border-slate-200/80">
                    <span className="text-[11px] font-semibold text-[#64748B] block">
                      Planting Method
                    </span>
                    <span className="text-[#1F2937] font-medium mt-1 block leading-relaxed">
                      {crop.sowing.method}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200/80">
                    <span className="text-[11px] font-semibold text-[#64748B] block">
                      Sowing Window
                    </span>
                    <span className="text-[#1F2937] font-medium mt-1 block leading-relaxed">
                      {crop.sowing.timing}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-200/80">
                    <span className="text-[11px] font-semibold text-[#64748B] block">
                      Row × Plant Spacing
                    </span>
                    <span className="text-[#1F2937] font-medium mt-1 block leading-relaxed">
                      {crop.sowing.spacing}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Section 3: Irrigation & Fertilizers */}
          <SectionCard
            id="water-nutrients"
            icon={Droplets}
            iconBg="bg-sky-50 text-sky-700"
            title="Irrigation & Nutrient Management"
            subtitle="Region-dependent water requirements, critical stages, and fertilizer schedules"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-600" />
                  <h3 className="font-bold text-[#14532D] text-sm">Irrigation Requirements</h3>
                </div>
                <p className="text-[#1F2937] font-semibold bg-sky-50 border border-sky-100 px-3 py-1.5 rounded-lg">
                  {crop.irrigation.waterRequirement}
                </p>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold">Schedule:</span> {crop.irrigation.schedule}
                </p>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold text-sky-800">Critical Moisture Stages:</span>{' '}
                  {crop.irrigation.criticalStages}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2.5">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#15803D]" />
                  <h3 className="font-bold text-[#14532D] text-sm">Fertilizers &amp; Nutrients</h3>
                </div>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold">NPK Schedule (Region-Dependent):</span>{' '}
                  {crop.fertilizers.basalAndTopDressing}
                </p>
                <p className="text-[#1F2937] leading-relaxed">
                  <span className="font-semibold text-[#15803D]">Organic &amp; Micronutrients:</span>{' '}
                  {crop.fertilizers.organicAndMicronutrients}
                </p>
              </div>
            </div>
          </SectionCard>

          {/* Section 4: Common Diseases & Pests */}
          <SectionCard
            id="pests-diseases"
            icon={Bug}
            iconBg="bg-rose-50 text-rose-700"
            title="Common Diseases & Pests (IPM)"
            subtitle="Major biotic threats and recommended integrated management practices"
          >
            <div className="space-y-3">
              {crop.diseasesAndPests.map((item) => (
                <div
                  key={item.name}
                  className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 flex flex-col sm:flex-row sm:items-start gap-3"
                >
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 self-start ${
                      item.type === 'Disease'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-rose-100 text-rose-900'
                    }`}
                  >
                    <ShieldAlert className="w-3 h-3" />
                    {item.type}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#1F2937]">{item.name}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {item.symptomsAndControl}
                    </p>
                  </div>
                </div>
              ))}

              <div className="pt-1 flex justify-end">
                <Link
                  to="/diseases-pests"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-[#14532D]"
                >
                  <span>Diagnose leaf symptoms in Diseases &amp; Pests Hub</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </SectionCard>

          {/* Section 5: Harvesting, Yield & Storage */}
          <SectionCard
            id="harvest-storage"
            icon={Wheat}
            iconBg="bg-emerald-50 text-[#15803D]"
            title="Harvesting, Expected Yield & Post-Harvest Storage"
            subtitle="Maturity signs, harvesting practices, benchmark yield, and safe storage"
          >
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-2">
                  <h3 className="font-bold text-[#14532D] text-sm">Harvesting Time &amp; Method</h3>
                  <p className="text-[#1F2937] leading-relaxed">
                    <span className="font-semibold">When to Harvest:</span> {crop.harvesting.timing}
                  </p>
                  <p className="text-[#1F2937] leading-relaxed">
                    <span className="font-semibold">Method:</span> {crop.harvesting.method}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#DCFCE7]/50 border border-emerald-200 space-y-2">
                  <h3 className="font-bold text-[#14532D] text-sm">
                    Average Expected Yield (Region-Dependent)
                  </h3>
                  <p className="text-base font-bold text-[#14532D]">{crop.expectedYield.range}</p>
                  <p className="text-[#166534] leading-relaxed">{crop.expectedYield.caveat}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAF6] border border-slate-200/80 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-[#15803D]" />
                  <h3 className="font-bold text-[#14532D] text-sm">
                    Storage &amp; Post-Harvest Practices
                  </h3>
                </div>
                <p className="text-[#1F2937] leading-relaxed">{crop.postHarvestStorage}</p>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right Sidebar Column */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Major Growing States */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#15803D]" />
              <h3 className="text-sm font-bold text-[#14532D]">Major Cultivating States in India</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {crop.suitableStates.map((st) => {
                const isUserState =
                  state && !isGlobal && st.toLowerCase() === state.toLowerCase();
                return (
                  <span
                    key={st}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      isUserState
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#F8FAF6] text-[#334155] border border-slate-200'
                    }`}
                  >
                    {st}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Farmer Advisory Notice */}
          <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5 space-y-2">
            <div className="flex items-center gap-2 text-amber-900">
              <Info className="w-4 h-4 shrink-0" />
              <h3 className="text-sm font-bold">Region-Dependent Advisory</h3>
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              Fertilizer dosages, irrigation intervals, and expected yields vary significantly based on local rainfall, soil test values, variety/hybrid duration, and pest pressure. Adjust practices using your Soil Health Card and local KVK advisories.
            </p>
          </div>

          {/* Quick Connected AgriSphere Modules */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <h3 className="text-sm font-bold text-[#14532D]">Plan Cultivation with AgriSphere</h3>
            <div className="space-y-2">
              {[
                { label: 'Soil & Fertilizer Calculator', path: '/soil-fertilizers', desc: 'Calculate exact NPK bags per acre' },
                { label: 'Weather Forecast', path: '/weather', desc: 'Check rain & spray window before sowing' },
                { label: 'Market Prices', path: '/market-prices', desc: 'Explore regional mandi rates' },
                { label: 'My Farm Plots', path: '/my-farm', desc: 'Measure boundary & record plot crops' },
              ].map((tool) => (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAF6] hover:bg-[#DCFCE7]/50 border border-slate-200/80 hover:border-[#15803D] transition-colors group"
                >
                  <div>
                    <p className="text-xs font-bold text-[#1F2937] group-hover:text-[#15803D]">
                      {tool.label}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{tool.desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#15803D] group-hover:translate-x-0.5 transition-transform" />
                </Link>
              ))}
            </div>
          </div>

          {/* Related Crops in Same Category */}
          {relatedCrops.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
              <h3 className="text-sm font-bold text-[#14532D]">
                More {crop.category} Guides
              </h3>
              <div className="space-y-2.5">
                {relatedCrops.map((item) => (
                  <Link
                    key={item.id}
                    to={`/crops/${item.id}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAF6] hover:bg-[#DCFCE7]/50 border border-slate-200/80 hover:border-[#15803D] transition-colors group"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1F2937] group-hover:text-[#15803D] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {item.seasons.join(' / ')} • {item.duration.split('(')[0].trim()}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#15803D] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CropDetailsPage;
