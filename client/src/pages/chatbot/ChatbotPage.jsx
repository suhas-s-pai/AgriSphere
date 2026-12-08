import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  ExternalLink,
  RefreshCw,
  Bot,
  AlertCircle,
  MapPin,
  Sprout,
  Navigation,
  Search,
  Loader2,
  CloudSun,
  Droplets,
  Wind,
  X,
} from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';

const CHATBOT_URL = 'https://agrisphere-chatbot.onrender.com/';

const ChatbotPage = () => {
  const {
    activeField,
    hasActiveField,
    latitude,
    longitude,
    city,
    district,
    state,
    pincode,
    country,
    formattedName,
    weatherData,
    isWeatherLoading,
    weatherError,
    fetchWeatherForCoords,
    gpsLocation,
    gpsStatus,
    requestGpsHint,
    searchLocations,
  } = useLocationContext();

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef(null);

  // Shared location mode: 'field' | 'gps' | 'manual'
  const [locationMode, setLocationMode] = useState(() =>
    hasActiveField ? 'field' : gpsLocation ? 'gps' : 'field'
  );
  const [manualPlace, setManualPlace] = useState(null);
  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState([]);
  const [citySearching, setCitySearching] = useState(false);
  const [locationErr, setLocationErr] = useState('');

  const [overrideWeather, setOverrideWeather] = useState(null);
  const [overrideWeatherLoading, setOverrideWeatherLoading] = useState(false);
  const [overrideWeatherError, setOverrideWeatherError] = useState('');

  // Resolve active coordinates & metadata from shared LocationContext
  const activeCoords = useMemo(() => {
    if (locationMode === 'gps' && gpsLocation?.latitude != null && gpsLocation?.longitude != null) {
      return {
        source: 'gps',
        lat: Number(gpsLocation.latitude),
        lng: Number(gpsLocation.longitude),
        city: gpsLocation.city || null,
        district: gpsLocation.district || null,
        state: gpsLocation.state || null,
        pincode: gpsLocation.pincode || null,
        country: gpsLocation.country || 'India',
        label: gpsLocation.formattedName || `${Number(gpsLocation.latitude).toFixed(4)}°N, ${Number(gpsLocation.longitude).toFixed(4)}°E`,
      };
    }
    if (locationMode === 'manual' && manualPlace?.latitude != null && manualPlace?.longitude != null) {
      return {
        source: 'manual',
        lat: Number(manualPlace.latitude),
        lng: Number(manualPlace.longitude),
        city: manualPlace.city || null,
        district: manualPlace.district || null,
        state: manualPlace.state || null,
        pincode: manualPlace.pincode || null,
        country: manualPlace.country || 'India',
        label: manualPlace.formattedName || `${Number(manualPlace.latitude).toFixed(4)}°N, ${Number(manualPlace.longitude).toFixed(4)}°E`,
      };
    }
    if (hasActiveField && latitude != null && longitude != null) {
      return {
        source: 'field',
        lat: Number(latitude),
        lng: Number(longitude),
        city,
        district,
        state,
        pincode,
        country,
        label: formattedName,
      };
    }
    if (gpsLocation?.latitude != null && gpsLocation?.longitude != null) {
      return {
        source: 'gps',
        lat: Number(gpsLocation.latitude),
        lng: Number(gpsLocation.longitude),
        city: gpsLocation.city || null,
        district: gpsLocation.district || null,
        state: gpsLocation.state || null,
        pincode: gpsLocation.pincode || null,
        country: gpsLocation.country || 'India',
        label: gpsLocation.formattedName,
      };
    }
    return null;
  }, [
    locationMode,
    gpsLocation,
    manualPlace,
    hasActiveField,
    latitude,
    longitude,
    city,
    district,
    state,
    pincode,
    country,
    formattedName,
  ]);

  const hasCoords = Boolean(activeCoords && Number.isFinite(activeCoords.lat) && Number.isFinite(activeCoords.lng));

  // Fetch Open-Meteo weather when using GPS or manual city (field mode reuses LocationContext.weatherData)
  useEffect(() => {
    if (!hasCoords || activeCoords.source === 'field') {
      setOverrideWeather(null);
      setOverrideWeatherLoading(false);
      setOverrideWeatherError('');
      return;
    }

    let cancelled = false;
    setOverrideWeatherLoading(true);
    setOverrideWeatherError('');
    fetchWeatherForCoords(activeCoords.lat, activeCoords.lng, activeCoords.label)
      .then((data) => {
        if (!cancelled) setOverrideWeather(data);
      })
      .catch(() => {
        if (!cancelled) setOverrideWeatherError('Unable to fetch weather for this location.');
      })
      .finally(() => {
        if (!cancelled) setOverrideWeatherLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasCoords, activeCoords?.source, activeCoords?.lat, activeCoords?.lng, activeCoords?.label, fetchWeatherForCoords]);

  const activeWeather = activeCoords?.source === 'field' ? weatherData : overrideWeather;
  const activeWeatherLoading = activeCoords?.source === 'field' ? isWeatherLoading : overrideWeatherLoading;
  const activeWeatherError = activeCoords?.source === 'field' ? weatherError : overrideWeatherError;

  const handleUseCurrentLocation = async () => {
    setLocationErr('');
    try {
      await requestGpsHint({ forceRefresh: Boolean(gpsLocation) });
      setLocationMode('gps');
    } catch (err) {
      setLocationErr(
        err?.message || 'Location permission was denied or unavailable. Enter your city below to check weather.'
      );
    }
  };

  const handleCitySearch = async (e) => {
    e.preventDefault();
    const q = cityQuery.trim();
    if (q.length < 2) return;
    setCitySearching(true);
    setLocationErr('');
    try {
      const results = await searchLocations(q);
      setCityResults(results || []);
      if (!results || results.length === 0) {
        setLocationErr('No matching city or locality found. Try another town/district name.');
      }
    } catch {
      setLocationErr('City search failed. Please check your internet connection.');
    } finally {
      setCitySearching(false);
    }
  };

  const handleSelectCity = (place) => {
    setManualPlace(place);
    setLocationMode('manual');
    setCityResults([]);
    setCityQuery(place.formattedName || '');
    setLocationErr('');
  };

  // Construct location- and weather-aware query params to pass to the deployed chatbot
  const targetChatbotUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (hasCoords && activeCoords) {
      params.set('source', activeCoords.source);
      if (activeCoords.source === 'field' && activeField) {
        params.set('fieldId', String(activeField.id));
        params.set('fieldName', activeField.field_name);
        if (activeField.crop_name) params.set('cropName', activeField.crop_name);
        if (activeField.area_acres != null) params.set('areaAcres', String(activeField.area_acres));
      }
      params.set('lat', String(activeCoords.lat));
      params.set('lng', String(activeCoords.lng));
      params.set('latitude', String(activeCoords.lat));
      params.set('longitude', String(activeCoords.lng));
      if (activeCoords.city) params.set('city', activeCoords.city);
      if (activeCoords.district) params.set('district', activeCoords.district);
      if (activeCoords.state) params.set('state', activeCoords.state);
      if (activeCoords.pincode) params.set('pincode', activeCoords.pincode);
      if (activeCoords.country) params.set('country', activeCoords.country);
      params.set('locationName', activeCoords.label);
      if (activeWeather) {
        params.set('temp', activeWeather.temp);
        params.set('condition', activeWeather.condition);
        params.set('humidity', activeWeather.humidity);
        params.set('wind', activeWeather.wind);
      }
    }
    const queryString = params.toString();
    return queryString ? `${CHATBOT_URL}?${queryString}` : CHATBOT_URL;
  }, [hasCoords, activeCoords, activeField, activeWeather]);

  // Synchronize location, crop & live weather context via postMessage to iframe
  const sendLocationSyncMessage = useCallback(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const payload = {
        source: hasCoords ? activeCoords.source : 'none',
        fieldId: activeCoords?.source === 'field' ? activeField?.id || null : null,
        fieldName: activeCoords?.source === 'field' ? activeField?.field_name || null : null,
        latitude: hasCoords ? activeCoords.lat : null,
        longitude: hasCoords ? activeCoords.lng : null,
        lat: hasCoords ? activeCoords.lat : null,
        lng: hasCoords ? activeCoords.lng : null,
        city: activeCoords?.city || null,
        district: activeCoords?.district || null,
        state: activeCoords?.state || null,
        pincode: activeCoords?.pincode || null,
        country: activeCoords?.country || null,
        cropName: activeCoords?.source === 'field' ? activeField?.crop_name || null : null,
        areaAcres: activeCoords?.source === 'field' ? activeField?.area_acres ?? null : null,
        formattedName: activeCoords?.label || 'No location selected',
        weather: activeWeather
          ? {
              current: {
                temp: activeWeather.temp,
                temperature: activeWeather.temperature,
                condition: activeWeather.condition,
                humidity: activeWeather.humidity,
                wind: activeWeather.wind,
                rain: activeWeather.rain,
              },
              forecast: activeWeather.forecast || [],
            }
          : null,
      };
      iframeRef.current.contentWindow.postMessage(
        { type: 'AGRISPHERE_LOCATION_SYNC', payload },
        '*'
      );
      if (activeWeather) {
        iframeRef.current.contentWindow.postMessage(
          { type: 'AGRISPHERE_WEATHER_SYNC', payload: payload.weather },
          '*'
        );
      }
    }
  }, [hasCoords, activeCoords, activeField, activeWeather]);

  useEffect(() => {
    sendLocationSyncMessage();
  }, [sendLocationSyncMessage]);

  const handleRefresh = () => {
    setIsLoading(true);
    setHasError(false);
    setIframeKey((prev) => prev + 1);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    sendLocationSyncMessage();
  };

  const todayForecast = activeWeather?.forecast?.[0];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-3">
      {/* Utility Top Bar + Live Location & Weather Context */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md">
              <span className="w-2 h-2 rounded-full bg-[#15803D] animate-pulse" />
              <Bot className="w-3.5 h-3.5" />
              <span>AI Assistant Online</span>
            </div>

            {/* Active Location Context Indicator */}
            <div className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border border-slate-200 bg-[#F8FAF6] text-slate-700">
              {hasCoords && activeCoords ? (
                <>
                  <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                  <span className="font-semibold text-[#14532D]">
                    {activeCoords.source === 'gps'
                      ? 'Current GPS:'
                      : activeCoords.source === 'manual'
                      ? 'Selected City:'
                      : 'Active Field:'}
                  </span>
                  <span className="truncate max-w-[200px] sm:max-w-none">{activeCoords.label}</span>
                  {activeCoords.source === 'field' && activeField?.crop_name && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7] px-1.5 py-0.5 rounded">
                      <Sprout className="w-3 h-3" />
                      {activeField.crop_name}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-amber-800">No location selected</span>
                </>
              )}
            </div>

            {/* Live Current Weather vs Forecast Strip */}
            {hasCoords && (
              <div className="inline-flex flex-wrap items-center gap-2 text-xs px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50/70 text-[#14532D]">
                {activeWeatherLoading && !activeWeather ? (
                  <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading live weather...
                  </span>
                ) : activeWeather ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-bold">
                      <CloudSun className="w-3.5 h-3.5 text-[#15803D]" />
                      Now: {activeWeather.temp} · {activeWeather.condition}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                      <Droplets className="w-3 h-3 text-sky-600" />
                      {activeWeather.humidity}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                      <Wind className="w-3 h-3 text-slate-500" />
                      {activeWeather.wind}
                    </span>
                    {todayForecast && (
                      <span className="text-[11px] text-[#15803D] font-semibold border-l border-emerald-200 pl-2">
                        Forecast Today: {todayForecast.high}/{todayForecast.low} ({todayForecast.rain} rain)
                      </span>
                    )}
                  </>
                ) : activeWeatherError ? (
                  <span className="text-rose-700">{activeWeatherError}</span>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={gpsStatus.loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {gpsStatus.loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Detecting GPS...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Use Current Location</span>
                </>
              )}
            </button>

            {hasActiveField && locationMode !== 'field' && (
              <button
                type="button"
                onClick={() => {
                  setLocationMode('field');
                  setLocationErr('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-white hover:bg-[#F8FAF6] text-[#15803D] text-xs font-semibold cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Use Field</span>
              </button>
            )}

            <button
              onClick={handleRefresh}
              title="Reload Assistant"
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#15803D] text-xs font-medium transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={targetChatbotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-[#15803D] text-xs font-medium transition-colors cursor-pointer shadow-2xs"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Manual City Entry Fallback + Permission/Error Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <form onSubmit={handleCitySearch} className="relative flex-1 max-w-sm flex gap-1.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Enter city/town manually for weather..."
                className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#15803D]"
              />
            </div>
            <button
              type="submit"
              disabled={citySearching}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {citySearching ? 'Finding...' : 'Set City'}
            </button>

            {cityResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-slate-200 rounded-lg shadow-lg max-h-44 overflow-y-auto divide-y divide-slate-100">
                {cityResults.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handleSelectCity(place)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#F8FAF6] flex items-center gap-2 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span className="truncate text-slate-700">{place.displayName || place.formattedName}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          <span className="text-[11px] text-[#64748B]">
            Weather source: Open-Meteo (Current conditions &amp; 7-day forecast synced with chatbot)
          </span>
        </div>

        {(locationErr || (locationMode === 'gps' && gpsStatus.error)) && (
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{locationErr || gpsStatus.error}</span>
            </div>
            <button
              type="button"
              onClick={() => setLocationErr('')}
              className="text-amber-700 hover:text-amber-900 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Embedded ChatBot Frame Container */}
      <div className="relative w-full h-[700px] sm:h-[740px] lg:h-[780px] bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F8FAF6] p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] flex items-center justify-center text-[#15803D] mb-4 shadow-xs">
              <Bot className="w-6 h-6 animate-bounce" />
            </div>
            <h2 className="text-base font-bold text-[#14532D]">Connecting to AgriSphere AI Chatbot</h2>
            <p className="text-xs text-[#64748B] max-w-sm mt-1">
              Sharing verified location context ({activeCoords?.label || formattedName}) with your agricultural assistant...
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#15803D]">
              <span className="w-2 h-2 rounded-full bg-[#15803D] animate-ping" />
              <span>Establishing secure connection</span>
            </div>
          </div>
        )}

        {/* Error Fallback */}
        {hasError ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Unable to Display Embedded Chatbot</h2>
            <p className="text-xs text-slate-500 max-w-md mt-1 mb-5">
              The external chatbot service could not be loaded inside the iframe. You can open and use the full AgriSphere Chatbot directly in a new tab.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleRefresh}
                className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <a
                href={targetChatbotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors shadow-xs"
              >
                <span>Open AgriSphere ChatBot</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <iframe
            key={iframeKey}
            ref={iframeRef}
            src={targetChatbotUrl}
            title="AgriSphere AI Agriculture Chatbot"
            onLoad={handleIframeLoad}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
            className="w-full h-full border-0 rounded-2xl"
            allow="geolocation *; microphone; camera; clipboard-write; clipboard-read"
          />
        )}
      </div>
    </div>
  );
};

export default ChatbotPage;
