import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  Search,
  Upload,
  Image as ImageIcon,
  ShieldAlert,
  ShieldCheck,
  X,
  ChevronRight,
  Sparkles,
  Loader2,
  Info,
  Leaf,
  MapPin,
  RotateCcw,
  GitCompareArrows,
  AlertTriangle,
  Sprout,
  Filter,
} from 'lucide-react';
import {
  VERIFIED_PATHOLOGY_CATALOG,
  diagnoseCropImage,
} from '../../services/diseaseDetectionService.js';
import {
  PATHOLOGY_CROP_FILTERS,
  SEVERITY_FILTERS,
  MANAGEMENT_FILTERS,
} from '../../data/diseasesData.js';
import { useLocationContext } from '../../context/LocationContext.jsx';

const ImageWithFallback = ({ src, fallbackSrc, alt, className }) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);

  React.useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (currentSrc !== fallbackSrc && fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
};

const DiseasesPage = () => {
  const { activeField, state, district, isGlobal } = useLocationContext();

  // Main filters & tabs
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Disease' | 'Pest'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [selectedManagement, setSelectedManagement] = useState('All');
  const [onlyKarnatakaPriority, setOnlyKarnatakaPriority] = useState(false);

  // Interactive Symptom Identification & Comparison widget state
  const [showIdentifier, setShowIdentifier] = useState(true);
  const [idCrop, setIdCrop] = useState('Rice');
  const [primaryIssueId, setPrimaryIssueId] = useState('rice-leaf-blast');
  const [compareIssueId, setCompareIssueId] = useState('rice-bacterial-leaf-blight');

  useEffect(() => {
    if (!activeField?.crop_name) {
      setSelectedCrop('All');
      return;
    }
    const cropLower = activeField.crop_name.toLowerCase();
    const matched = VERIFIED_PATHOLOGY_CATALOG.find(
      (i) => i.crop && (i.crop.toLowerCase().includes(cropLower) || cropLower.includes(i.crop.toLowerCase()))
    );
    if (matched?.crop) {
      setSelectedCrop(matched.crop);
      setIdCrop(matched.crop);
    } else {
      setSelectedCrop('All');
    }
  }, [activeField?.id, activeField?.crop_name]);

  // Photo screening state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState(null);

  const counts = useMemo(() => {
    const diseaseCount = VERIFIED_PATHOLOGY_CATALOG.filter((i) => i.type === 'Disease').length;
    const pestCount = VERIFIED_PATHOLOGY_CATALOG.filter((i) => i.type === 'Pest').length;
    const karnatakaCount = VERIFIED_PATHOLOGY_CATALOG.filter((i) => i.isKarnatakaPriority).length;
    return {
      all: VERIFIED_PATHOLOGY_CATALOG.length,
      disease: diseaseCount,
      pest: pestCount,
      karnataka: karnatakaCount,
    };
  }, []);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return VERIFIED_PATHOLOGY_CATALOG.filter((issue) => {
      const matchesTab = activeTab === 'All' || issue.type === activeTab;

      const matchesCrop =
        selectedCrop === 'All' ||
        issue.crop === selectedCrop ||
        issue.affectedCrops?.includes(selectedCrop);

      const matchesSeverity =
        selectedSeverity === 'All' || issue.severity === selectedSeverity;

      const matchesManagement =
        selectedManagement === 'All' || issue.managementType === selectedManagement;

      const matchesKarnataka =
        !onlyKarnatakaPriority || Boolean(issue.isKarnatakaPriority);

      const matchesQuery =
        !q ||
        issue.name.toLowerCase().includes(q) ||
        issue.scientificName.toLowerCase().includes(q) ||
        issue.crop.toLowerCase().includes(q) ||
        issue.symptoms.toLowerCase().includes(q) ||
        issue.categoryGroup.toLowerCase().includes(q) ||
        (issue.karnatakaRegions || '').toLowerCase().includes(q);

      return (
        matchesTab &&
        matchesCrop &&
        matchesSeverity &&
        matchesManagement &&
        matchesKarnataka &&
        matchesQuery
      );
    });
  }, [
    activeTab,
    selectedCrop,
    selectedSeverity,
    selectedManagement,
    onlyKarnatakaPriority,
    searchQuery,
  ]);

  // Options for the Identification & Symptom Comparison section
  const identifierCropIssues = useMemo(() => {
    return VERIFIED_PATHOLOGY_CATALOG.filter(
      (item) => item.crop === idCrop || item.affectedCrops?.includes(idCrop)
    );
  }, [idCrop]);

  const handleIdentifierCropChange = (newCrop) => {
    setIdCrop(newCrop);
    const matching = VERIFIED_PATHOLOGY_CATALOG.filter(
      (item) => item.crop === newCrop || item.affectedCrops?.includes(newCrop)
    );
    const first = matching[0] || null;
    setPrimaryIssueId(first?.id || '');
    const suggestedCompare =
      (first?.similarIssues &&
        matching.find((m) => first.similarIssues.includes(m.id))?.id) ||
      matching[1]?.id ||
      '';
    setCompareIssueId(suggestedCompare);
  };

  const handlePrimaryIssueChange = (nextId) => {
    setPrimaryIssueId(nextId);
    const found = VERIFIED_PATHOLOGY_CATALOG.find((item) => item.id === nextId);
    if (found?.similarIssues?.length) {
      const sim = identifierCropIssues.find(
        (m) => found.similarIssues.includes(m.id) && m.id !== nextId
      );
      if (sim) setCompareIssueId(sim.id);
    }
  };

  const primaryIssue = useMemo(
    () =>
      VERIFIED_PATHOLOGY_CATALOG.find((i) => i.id === primaryIssueId) ||
      identifierCropIssues[0] ||
      null,
    [primaryIssueId, identifierCropIssues]
  );

  const compareIssue = useMemo(
    () => VERIFIED_PATHOLOGY_CATALOG.find((i) => i.id === compareIssueId) || null,
    [compareIssueId]
  );

  const hasActiveFilters =
    activeTab !== 'All' ||
    searchQuery.trim() !== '' ||
    selectedCrop !== 'All' ||
    selectedSeverity !== 'All' ||
    selectedManagement !== 'All' ||
    onlyKarnatakaPriority;

  const handleResetFilters = () => {
    setActiveTab('All');
    setSearchQuery('');
    setSelectedCrop('All');
    setSelectedSeverity('All');
    setSelectedManagement('All');
    setOnlyKarnatakaPriority(false);
  };

  const handleImageSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsDiagnosing(true);
    setDiagnosticResult(null);

    try {
      const result = await diagnoseCropImage(
        file,
        selectedCrop !== 'All' ? selectedCrop : ''
      );
      setDiagnosticResult(result);
    } catch (err) {
      setDiagnosticResult({
        isLiveAi: false,
        status: 'error',
        message: 'Could not connect to visual screening service.',
        matchedReferences: [],
      });
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleClearPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setDiagnosticResult(null);
  };

  const activeRegionLabel = isGlobal
    ? 'India & Karnataka Priority Focus'
    : district || state || 'India';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-agri-fade-up">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
            <Bug className="w-3.5 h-3.5" />
            <span>
              ICAR, KVK &amp; Karnataka Plant Health Hub • {counts.all} Entries
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] tracking-tight">
            Crop Diseases &amp; Agricultural Pests
          </h1>
          <p className="text-sm text-[#64748B] mt-1 max-w-3xl">
            Identify crop diseases, insect pests, mites, and nutrient look-alikes early with verified ICAR/KVK organic IPM and safe chemical management guidance ({activeRegionLabel}).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyKarnatakaPriority((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all shrink-0 self-start lg:self-auto ${
            onlyKarnatakaPriority
              ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
              : 'bg-[#F8FAF6] text-[#14532D] border-emerald-300 hover:bg-[#DCFCE7]/70'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Karnataka Priority ({counts.karnataka})</span>
        </button>
      </div>

      {/* Karnataka Agricultural Focus Strip */}
      <div className="bg-[#DCFCE7]/65 rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
            <Sprout className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#14532D]">
              Karnataka &amp; All-India Regional Plant Protection Guide
            </h2>
            <p className="text-xs text-[#166534] mt-0.5 leading-relaxed">
              Includes specialized coverage for Rice, Arecanut (Koleroga, YLD, Anabe), Coconut (Rhinoceros Beetle, Red Palm Weevil, Black-Headed Caterpillar), Black Pepper (Quick Wilt), Coffee (Leaf Rust, Berry &amp; Stem Borers), Banana, Tomato, Chilli &amp; Groundnut.
            </p>
          </div>
        </div>
      </div>

      {/* Preliminary Photo Screening Upload Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-[#15803D]" />
              <h2 className="text-base font-bold text-[#1F2937]">
                Preliminary Crop Symptom Photo Screening
              </h2>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Upload a clear leaf, fruit, stem, or insect photo. AI screening assists initial scouting across fungal/bacterial/viral diseases, pests, and nutrient deficiencies —{' '}
              <span className="font-semibold text-slate-700">
                always confirm visually below or with your local KVK before spraying.
              </span>
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#14532D] cursor-pointer transition-colors shadow-2xs">
                <Upload className="w-3.5 h-3.5" />
                <span>{selectedFile ? 'Change Photo' : 'Upload Crop Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelected}
                  className="hidden"
                />
              </label>

              {previewUrl && (
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
                >
                  Clear Photo
                </button>
              )}
            </div>
          </div>

          <div className="w-full md:w-72 h-40 rounded-xl border-2 border-dashed border-slate-200 bg-[#F8FAF6] flex flex-col items-center justify-center p-3 text-center shrink-0">
            {previewUrl ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Crop specimen"
                  className="max-h-24 w-auto rounded object-contain shadow-2xs"
                />
                {isDiagnosing ? (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#15803D] font-bold mt-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Screening symptoms...</span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-500 mt-1 truncate max-w-[200px]">
                    {selectedFile?.name}
                  </span>
                )}
              </div>
            ) : (
              <>
                <ImageIcon className="w-8 h-8 text-slate-300 mb-1" />
                <span className="text-xs font-medium text-slate-500">No image selected</span>
                <span className="text-[10px] text-slate-400">JPG, PNG up to 10MB</span>
              </>
            )}
          </div>
        </div>

        {/* Preliminary AI Screening Output — Never Shown as Confirmed Diagnosis */}
        {diagnosticResult && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            {diagnosticResult.isLiveAi ? (
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Preliminary AI Visual Screening (Not a Confirmed Diagnosis)</span>
                  </div>
                  {diagnosticResult.data?.confidence != null && (
                    <span className="text-[11px] font-semibold bg-white px-2.5 py-0.5 rounded-full border border-amber-300 text-amber-900">
                      Model Estimate: {diagnosticResult.data.confidence}%
                    </span>
                  )}
                </div>

                <div className="bg-white rounded-lg border border-amber-200 p-3.5 space-y-1.5 text-xs">
                  <p className="font-bold text-sm text-[#1F2937]">
                    Possible Match: {diagnosticResult.data?.diseaseName || 'Unspecified condition'}
                    {diagnosticResult.data?.category ? ` (${diagnosticResult.data.category})` : ''}
                  </p>
                  {diagnosticResult.data?.observedSymptoms && (
                    <p className="text-slate-700">
                      <span className="font-semibold">Observed Visual Cues:</span>{' '}
                      {diagnosticResult.data.observedSymptoms}
                    </p>
                  )}
                  <p className="text-slate-700">{diagnosticResult.data?.analysis}</p>
                  {diagnosticResult.data?.lookAlikesToCheck && (
                    <p className="text-amber-900">
                      <span className="font-semibold">Look-alikes / Deficiencies to Rule Out:</span>{' '}
                      {diagnosticResult.data.lookAlikesToCheck}
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-amber-900 font-medium">
                  {diagnosticResult.disclaimer}
                </p>

                {diagnosticResult.matchedReferences?.length > 0 && (
                  <div className="pt-1">
                    <p className="text-[11px] font-bold text-[#14532D] mb-1.5">
                      Compare with Verified ICAR Catalog Guides:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {diagnosticResult.matchedReferences.map((ref) => (
                        <Link
                          key={ref.id}
                          to={`/diseases-pests/${ref.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]/40"
                        >
                          <span>
                            {ref.crop}: {ref.name}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Honest Screening Status: Live AI Key Required</span>
                </div>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  {diagnosticResult.message} Use the interactive Symptom Identifier &amp; Comparison Tool or search the verified ICAR/KVK catalog below before applying any treatment.
                </p>

                {diagnosticResult.matchedReferences?.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {diagnosticResult.matchedReferences.map((ref) => (
                      <Link
                        key={ref.id}
                        to={`/diseases-pests/${ref.id}`}
                        className="p-3 bg-white rounded-lg border border-amber-200 hover:border-[#15803D] transition-colors block"
                      >
                        <span className="text-[11px] font-bold text-[#14532D] block">
                          {ref.crop} — {ref.name}
                        </span>
                        <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                          {ref.symptoms}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Disease & Pest Identification + Symptom Comparison Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <button
          type="button"
          onClick={() => setShowIdentifier((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between text-left bg-[#F8FAF6] border-b border-slate-200 hover:bg-[#DCFCE7]/35 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
              <GitCompareArrows className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#14532D]">
                Disease &amp; Pest Symptom Identifier &amp; Side-by-Side Comparison
              </h2>
              <p className="text-xs text-[#64748B]">
                Select your crop and compare similar diseases, insect pests, or nutrient look-alikes side by side.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#15803D] shrink-0">
            {showIdentifier ? 'Collapse' : 'Open Identifier'}
          </span>
        </button>

        {showIdentifier && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Step 1: Select Crop */}
              <div>
                <label className="block text-xs font-bold text-[#14532D] mb-1.5">
                  1. Select Crop
                </label>
                <select
                  value={idCrop}
                  onChange={(e) => handleIdentifierCropChange(e.target.value)}
                  className="w-full bg-[#F8FAF6] border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1F2937] focus:border-[#15803D] focus:outline-none"
                >
                  {PATHOLOGY_CROP_FILTERS.filter((c) => c !== 'All').map((cropName) => (
                    <option key={cropName} value={cropName}>
                      {cropName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Primary Disease or Pest */}
              <div>
                <label className="block text-xs font-bold text-[#14532D] mb-1.5">
                  2. Select Disease or Pest
                </label>
                <select
                  value={primaryIssue?.id || ''}
                  onChange={(e) => handlePrimaryIssueChange(e.target.value)}
                  className="w-full bg-[#F8FAF6] border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1F2937] focus:border-[#15803D] focus:outline-none"
                >
                  {identifierCropIssues.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.type}] {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 3: Compare With */}
              <div>
                <label className="block text-xs font-bold text-[#14532D] mb-1.5">
                  3. Compare Symptoms With (Optional)
                </label>
                <select
                  value={compareIssueId}
                  onChange={(e) => setCompareIssueId(e.target.value)}
                  className="w-full bg-[#F8FAF6] border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1F2937] focus:border-[#15803D] focus:outline-none"
                >
                  <option value="">-- Select issue to compare --</option>
                  {identifierCropIssues
                    .filter((item) => item.id !== primaryIssue?.id)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        [{item.type}] {item.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Side-by-Side Comparison Panels */}
            {primaryIssue && (
              <div
                className={`grid grid-cols-1 ${
                  compareIssue ? 'lg:grid-cols-2' : ''
                } gap-4`}
              >
                {[primaryIssue, compareIssue].filter(Boolean).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-slate-200 bg-[#F8FAF6] p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <ImageWithFallback
                          src={entry.symptomImage}
                          fallbackSrc={entry.cropImage}
                          alt={entry.name}
                          className="w-20 h-20 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-[#14532D]">
                              {idx === 0 ? 'Selected Issue' : 'Comparison'} • {entry.type}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                entry.severity === 'Severe'
                                  ? 'bg-rose-100 text-rose-800'
                                  : entry.severity === 'High'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {entry.severity}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-[#1F2937] leading-snug">
                            {entry.name}
                          </h3>
                          <p className="text-[11px] italic text-slate-500">
                            {entry.scientificName}
                          </p>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg border border-slate-200 p-3 text-xs space-y-1.5">
                        <p className="text-[#1F2937] leading-relaxed">
                          <span className="font-bold text-rose-800">Visible Symptoms: </span>
                          {entry.symptoms}
                        </p>
                        <p className="text-[#14532D] leading-relaxed">
                          <span className="font-bold">Early Warning Sign: </span>
                          {entry.earlyWarningSigns}
                        </p>
                        <p className="text-sky-900 leading-relaxed">
                          <span className="font-bold">Vs. Nutrient Deficiency: </span>
                          {entry.nutrientDeficiencyLookalike}
                        </p>
                      </div>

                      <div className="bg-[#DCFCE7]/60 rounded-lg border border-emerald-200 p-3 text-xs">
                        <span className="font-bold text-[#14532D] block mb-0.5">
                          Recommended Organic &amp; IPM Action:
                        </span>
                        <p className="text-[#166534] leading-relaxed">{entry.organicControl}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B] truncate max-w-[210px]">
                        {entry.managementType}
                      </span>
                      <Link
                        to={`/diseases-pests/${entry.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:underline shrink-0"
                      >
                        <span>Full Guide</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs + Search & Filters Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs">
        {/* Separate Diseases & Pests Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="inline-flex p-1 bg-[#F8FAF6] border border-slate-200 rounded-xl">
            {[
              { key: 'All', label: `All Issues (${counts.all})` },
              { key: 'Disease', label: `Diseases (${counts.disease})` },
              { key: 'Pest', label: `Pests (${counts.pest})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-[#15803D] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#14532D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs font-medium text-[#64748B]">
            Showing <span className="font-bold text-[#14532D]">{filteredIssues.length}</span>{' '}
            matching entries
          </p>
        </div>

        {/* Search + Severity + Management Filter Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search disease/pest name, crop, symptom, or Karnataka region..."
              aria-label="Search diseases and pests"
              className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-xl pl-10 pr-8 py-2.5 text-sm text-[#1F2937] placeholder-slate-400 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Severity Filter */}
          <div className="lg:col-span-3">
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              aria-label="Filter by severity"
              className="w-full bg-[#F8FAF6] border border-slate-200 focus:border-[#15803D] rounded-xl px-3 py-2.5 text-xs font-semibold text-[#1F2937] focus:outline-none cursor-pointer"
            >
              {SEVERITY_FILTERS.map((sev) => (
                <option key={sev} value={sev}>
                  {sev === 'All' ? 'All Severities' : `Severity: ${sev}`}
                </option>
              ))}
            </select>
          </div>

          {/* Management Type Filter (Organic vs IPM/Chemical) */}
          <div className="lg:col-span-4 flex items-center gap-2">
            <select
              value={selectedManagement}
              onChange={(e) => setSelectedManagement(e.target.value)}
              aria-label="Filter by management method"
              className="w-full bg-[#F8FAF6] border border-slate-200 focus:border-[#15803D] rounded-xl px-3 py-2.5 text-xs font-semibold text-[#1F2937] focus:outline-none cursor-pointer"
            >
              {MANAGEMENT_FILTERS.map((mgmt) => (
                <option key={mgmt} value={mgmt}>
                  {mgmt === 'All' ? 'All Management Options' : mgmt}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0"
                title="Reset filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Crop Filter Pills */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            <Filter className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Filter by Crop</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PATHOLOGY_CROP_FILTERS.map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => setSelectedCrop(crop)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCrop === crop
                    ? 'bg-[#15803D] text-white shadow-2xs'
                    : 'bg-[#F8FAF6] text-[#475569] hover:text-[#14532D] hover:bg-[#DCFCE7]/50 border border-slate-200'
                }`}
              >
                {crop}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredIssues.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredIssues.map((item) => (
            <Link
              key={item.id}
              to={`/diseases-pests/${item.id}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#15803D] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Visual Split Image Header: Crop + Specimen */}
                <div className="relative h-40 w-full bg-slate-100 overflow-hidden grid grid-cols-2 gap-0.5">
                  <div className="relative h-full overflow-hidden">
                    <ImageWithFallback
                      src={item.cropImage}
                      fallbackSrc={item.symptomImage}
                      alt={`${item.crop} crop`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-black/65 text-white px-2 py-0.5 rounded">
                      Crop: {item.crop}
                    </span>
                  </div>
                  <div className="relative h-full overflow-hidden">
                    <ImageWithFallback
                      src={item.symptomImage}
                      fallbackSrc={item.cropImage}
                      alt={`${item.name} visual`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-2 right-2 text-[10px] font-bold bg-black/65 text-white px-2 py-0.5 rounded">
                      {item.type} View
                    </span>
                  </div>

                  {/* Top Badges */}
                  <span
                    className={`absolute top-2.5 left-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md shadow-2xs ${
                      item.severity === 'Severe'
                        ? 'bg-rose-600 text-white'
                        : item.severity === 'High'
                        ? 'bg-amber-500 text-white'
                        : 'bg-[#15803D] text-white'
                    }`}
                  >
                    {item.severity} Risk
                  </span>

                  <span
                    className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-0.5 rounded-md shadow-2xs ${
                      item.type === 'Disease'
                        ? 'bg-white/95 text-[#14532D]'
                        : 'bg-amber-100 text-amber-950'
                    }`}
                  >
                    {item.type}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded">
                      {item.categoryGroup}
                    </span>
                    {item.isKarnatakaPriority && (
                      <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                        Karnataka Focus
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-[#1F2937] group-hover:text-[#15803D] transition-colors leading-snug">
                    {item.name}
                  </h3>

                  <p className="text-[11px] italic text-slate-400 truncate">
                    {item.scientificName}
                  </p>

                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {item.symptoms}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-4 py-3 bg-[#F8FAF6] border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#15803D] group-hover:bg-[#DCFCE7]/40 transition-colors">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#475569] font-medium truncate max-w-[160px]">
                  <Leaf className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  {item.managementType}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <span>View Guide</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-[#64748B]">
          <Bug className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <p className="text-base font-bold text-[#1F2937]">
            No crop disease or pest record matches your search
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try switching tabs, resetting crop/severity filters, or searching by a symptom keyword.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#14532D]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Safety & Source Disclaimer */}
      <div className="bg-amber-50/70 rounded-xl border border-amber-200 p-4 flex items-start gap-2.5 text-xs text-amber-950">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Pesticide Safety &amp; Verification Notice:</span> Before applying any chemical treatment, confirm whether the problem is a fungal/bacterial/viral disease, insect/mite pest, or a soil nutrient deficiency. Strictly follow CIBRC/product label dosages, wear protective gear (mask &amp; gloves), honor Pre-Harvest Intervals (PHI), and avoid daytime spraying when honeybees are foraging.
        </p>
      </div>
    </div>
  );
};

export default DiseasesPage;
