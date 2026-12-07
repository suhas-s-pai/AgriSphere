import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { reverseGeocode, searchPlaces } from '../services/geocodingService.js';
import { fieldApi } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';
import { getFieldCoordinates, resolveActiveField } from '../utils/activeField.js';

export const PRESET_REGIONS = [];

// WMO Weather Interpretation Codes
const parseWmoCode = (code) => {
  if (code === 0) return { condition: 'Clear Sky', iconType: 'sun' };
  if (code === 1 || code === 2) return { condition: 'Partly Cloudy', iconType: 'cloud-sun' };
  if (code === 3) return { condition: 'Overcast', iconType: 'cloud' };
  if (code === 45 || code === 48) return { condition: 'Foggy / Misty', iconType: 'cloud' };
  if (code >= 51 && code <= 67) return { condition: 'Light to Moderate Rain', iconType: 'rain' };
  if (code >= 71 && code <= 77) return { condition: 'Snow / Frost', iconType: 'cloud' };
  if (code >= 80 && code <= 82) return { condition: 'Rain Showers', iconType: 'rain' };
  if (code >= 95 && code <= 99) return { condition: 'Thunderstorm', iconType: 'rain' };
  return { condition: 'Partly Cloudy', iconType: 'cloud-sun' };
};

const formatTimeFromIso = (isoStr) => {
  if (!isoStr) return null;
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return null;
  }
};

const LocationContext = createContext(null);

const SELECTED_FIELD_SESSION_KEY = 'agrisphere_selected_field_id';

export const LocationProvider = ({ children }) => {
  const { isAuthenticated, faceVerifiedForSession, setFieldCount, refreshAuthState } = useAuth();

  const [fields, setFields] = useState([]);
  const [activeField, setActiveField] = useState(null);
  const [fieldsLoading, setFieldsLoading] = useState(false);
  const [fieldsInitialized, setFieldsInitialized] = useState(false);
  const [fieldsError, setFieldsError] = useState(null);

  const [weatherData, setWeatherData] = useState(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);

  // Optional transient GPS helper state (ONLY when explicitly requested by farmer in field picker)
  const [gpsStatus, setGpsStatus] = useState({
    loading: false,
    error: null,
    permissionStatus: 'prompt',
  });

  const isMountedRef = useRef(true);
  const weatherRequestIdRef = useRef(0);
  const weatherAbortRef = useRef(null);
  const weatherCacheRef = useRef(new Map());
  const fieldsRequestIdRef = useRef(0);
  const activationRequestIdRef = useRef(0);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (weatherAbortRef.current) weatherAbortRef.current.abort();
    };
  }, []);

  // Fetch Open-Meteo weather strictly for the active field's coordinates
  const fetchWeather = useCallback(async (lat, lng, locationLabel, fieldId = null, { forceRefresh = false } = {}) => {
    if (lat == null || lng == null) {
      if (weatherAbortRef.current) weatherAbortRef.current.abort();
      setWeatherData(null);
      setWeatherError(null);
      return;
    }

    const cacheKey = `${fieldId || 'field'}:${Number(lat).toFixed(5)}:${Number(lng).toFixed(5)}`;
    const cached = weatherCacheRef.current.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.ts < 5 * 60 * 1000) {
      setWeatherData(cached.data);
      setWeatherError(null);
      setIsWeatherLoading(false);
      return;
    }

    if (weatherAbortRef.current) {
      weatherAbortRef.current.abort();
    }
    const controller = new AbortController();
    weatherAbortRef.current = controller;
    const reqId = ++weatherRequestIdRef.current;

    // Clear stale weather from previous field immediately while fetching new field weather
    setWeatherData(null);
    setIsWeatherLoading(true);
    setWeatherError(null);

    try {
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max&timezone=auto`;

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Weather API returned status ${response.status}`);
      }

      const data = await response.json();
      if (!isMountedRef.current || reqId !== weatherRequestIdRef.current) return;

      const currentWmo = parseWmoCode(data.current?.weather_code);
      const temp = Math.round(data.current?.temperature_2m ?? 0);
      const humidity = Math.round(data.current?.relative_humidity_2m ?? 0);
      const wind = Math.round(data.current?.wind_speed_10m ?? 0);
      const rain = (data.current?.precipitation ?? 0).toFixed(1);
      const rainSum = (data.daily?.precipitation_sum?.[0] ?? 0).toFixed(1);
      const sunrise = formatTimeFromIso(data.daily?.sunrise?.[0]) || '—';
      const sunset = formatTimeFromIso(data.daily?.sunset?.[0]) || '—';
      const uvIndex = Math.round(data.daily?.uv_index_max?.[0] ?? 0);

      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const forecastDays = [];
      if (data.daily?.time) {
        for (let i = 0; i < Math.min(data.daily.time.length, 7); i++) {
          const d = new Date(data.daily.time[i]);
          const dayName = i === 0 ? 'Today' : days[d.getDay()];
          const maxTemp = Math.round(data.daily.temperature_2m_max[i] ?? 0);
          const minTemp = Math.round(data.daily.temperature_2m_min[i] ?? 0);
          const wmo = parseWmoCode(data.daily.weather_code[i]);
          const rainProb = (data.daily.precipitation_probability_max?.[i] ?? 0) + '%';
          forecastDays.push({
            day: dayName,
            date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            temp: `${maxTemp}°C`,
            high: `${maxTemp}°`,
            low: `${minTemp}°`,
            condition: wmo.condition,
            iconType: wmo.iconType,
            rain: rainProb,
            spray: parseInt(rainProb, 10) > 40 ? 'Avoid Spraying' : 'Good Window',
          });
        }
      }

      const hourly = [];
      if (data.hourly?.time) {
        const nowMs = Date.now();
        for (let i = 0; i < data.hourly.time.length; i++) {
          const itemMs = new Date(data.hourly.time[i]).getTime();
          if (itemMs >= nowMs - 3600000 && hourly.length < 24) {
            const itemDate = new Date(data.hourly.time[i]);
            const wmo = parseWmoCode(data.hourly.weather_code[i]);
            hourly.push({
              time: itemDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
              temp: `${Math.round(data.hourly.temperature_2m[i] ?? 0)}°C`,
              humidity: `${Math.round(data.hourly.relative_humidity_2m[i] ?? 0)}%`,
              rainProb: `${data.hourly.precipitation_probability[i] ?? 0}%`,
              condition: wmo.condition,
              iconType: wmo.iconType,
            });
          }
        }
      }

      const parsedWeather = {
        isGlobal: false,
        fieldId: fieldId || null,
        temp: `${temp}°C`,
        temperature: temp,
        condition: currentWmo.condition,
        conditionText: currentWmo.condition,
        iconType: currentWmo.iconType,
        weatherCode: data.current?.weather_code,
        humidity: `${humidity}%`,
        wind: `${wind} km/h`,
        windSpeed: wind,
        rain: `${rain} mm`,
        precipitation: rain,
        rainSum: `${rainSum} mm`,
        precipitationSum: rainSum,
        sunrise,
        sunset,
        uvIndex,
        locationLabel: locationLabel || `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`,
        forecast: forecastDays,
        hourly,
      };
      weatherCacheRef.current.set(cacheKey, { ts: Date.now(), data: parsedWeather });
      setWeatherData(parsedWeather);
    } catch (err) {
      if (!isMountedRef.current || reqId !== weatherRequestIdRef.current || err?.name === 'AbortError') return;
      console.warn('Weather fetch error:', err);
      setWeatherError('Weather data temporarily unavailable.');
    } finally {
      if (isMountedRef.current && reqId === weatherRequestIdRef.current) setIsWeatherLoading(false);
    }
  }, []);

  // Load farmer's registered fields ONLY when authenticated and face-verified
  const reloadFields = useCallback(async () => {
    const requestId = ++fieldsRequestIdRef.current;
    if (!isAuthenticated || !faceVerifiedForSession) {
      setFields([]);
      setActiveField(null);
      setWeatherData(null);
      setFieldsError(null);
      setFieldsInitialized(false);
      return [];
    }

    setFieldsLoading(true);
    setFieldsInitialized(false);
    setActiveField(null);
    setFieldsError(null);
    try {
      const res = await fieldApi.listFields();
      if (requestId !== fieldsRequestIdRef.current) return [];
      const data = res?.data?.data || {};
      const nextFields = Array.isArray(data.fields) ? data.fields : [];

      let savedSelectedId = null;
      try {
        savedSelectedId =
          localStorage.getItem(SELECTED_FIELD_SESSION_KEY) ||
          sessionStorage.getItem(SELECTED_FIELD_SESSION_KEY);
      } catch {
        // ignore
      }

      // Restore previously selected field if it belongs to this authenticated user,
      // otherwise use backend activeField or automatically select the first registered field.
      const nextActive = resolveActiveField(nextFields, savedSelectedId, data.activeField);

      if (nextActive?.id) {
        try {
          localStorage.setItem(SELECTED_FIELD_SESSION_KEY, nextActive.id);
          sessionStorage.setItem(SELECTED_FIELD_SESSION_KEY, nextActive.id);
        } catch {
          // ignore
        }
      }

      if (!isMountedRef.current || requestId !== fieldsRequestIdRef.current) return nextFields;
      setFields(nextFields);
      setActiveField(nextActive);
      setFieldCount(nextFields.length);
      setFieldsInitialized(true);
      return nextFields;
    } catch (err) {
      if (!isMountedRef.current || requestId !== fieldsRequestIdRef.current) return [];
      // Do NOT treat a database/network failure as zero fields
      setFieldsError(err?.response?.data?.message || 'Unable to load your registered fields from the database.');
      setFieldsInitialized(true);
      return [];
    } finally {
      if (isMountedRef.current && requestId === fieldsRequestIdRef.current) setFieldsLoading(false);
    }
  }, [isAuthenticated, faceVerifiedForSession, setFieldCount]);

  useEffect(() => {
    reloadFields();
  }, [reloadFields]);

  // Fetch weather ONLY when a valid activeField exists and user is verified
  useEffect(() => {
    if (
      isAuthenticated &&
      faceVerifiedForSession &&
      activeField &&
      activeField.latitude != null &&
      activeField.longitude != null
    ) {
      const label = [activeField.field_name, activeField.district || activeField.city]
        .filter(Boolean)
        .join(' · ');
      fetchWeather(activeField.latitude, activeField.longitude, label, activeField.id);
    } else {
      setWeatherData(null);
      setWeatherError(null);
    }
  }, [isAuthenticated, faceVerifiedForSession, activeField, fetchWeather]);

  const clearSessionLocation = useCallback(() => {
    activationRequestIdRef.current += 1;
    try {
      localStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
      sessionStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
      localStorage.removeItem('agrisphere_soil_test_v1');
      localStorage.removeItem('agrisphere_registered_farm_v1');
    } catch {
      // ignore
    }
    setActiveField(null);
    setWeatherData(null);
    setWeatherError(null);
  }, []);

  const selectActiveField = useCallback(async (fieldId) => {
    const selectedField = fields.find((field) => String(field.id) === String(fieldId));
    if (!selectedField) throw new Error('Selected field is not in the registered fields list.');
    // Clear field-specific cached data when switching fields
    try {
      localStorage.removeItem('agrisphere_soil_test_v1');
      localStorage.removeItem('agrisphere_registered_farm_v1');
    } catch {
      // ignore
    }
    const previousField = activeField;
    let previousPersistedFieldId = null;
    try {
      previousPersistedFieldId =
        localStorage.getItem(SELECTED_FIELD_SESSION_KEY) ||
        sessionStorage.getItem(SELECTED_FIELD_SESSION_KEY);
    } catch {
      // ignore storage read failures
    }
    const requestId = ++activationRequestIdRef.current;
    setActiveField(selectedField);
    const res = await fieldApi.activateField(fieldId).catch((error) => {
      if (requestId === activationRequestIdRef.current) {
        setActiveField(previousField);
        try {
          const rollbackFieldId = previousField?.id || previousPersistedFieldId;
          if (rollbackFieldId) {
            localStorage.setItem(SELECTED_FIELD_SESSION_KEY, rollbackFieldId);
            sessionStorage.setItem(SELECTED_FIELD_SESSION_KEY, rollbackFieldId);
          } else {
            localStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
            sessionStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
          }
        } catch {
          // ignore storage write failures
        }
      }
      throw error;
    });
    const data = res?.data?.data || {};
    if (requestId !== activationRequestIdRef.current) return selectedField;
    try {
      localStorage.setItem(SELECTED_FIELD_SESSION_KEY, fieldId);
      sessionStorage.setItem(SELECTED_FIELD_SESSION_KEY, fieldId);
    } catch {
      // ignore storage write failures
    }
    if (data.fields) {
      setFields(data.fields);
      setFieldCount(data.fields.length);
    }
    if (data.activeField) setActiveField(data.activeField);
    return data.activeField;
  }, [fields, activeField, setFieldCount]);

  const addField = useCallback(async (payload) => {
    const res = await fieldApi.createField(payload);
    const data = res?.data?.data || {};
    if (data.fields) {
      setFields(data.fields);
      setFieldCount(data.fields.length);
    }
    if (payload.isActive && data.activeField) {
      try {
        localStorage.setItem(SELECTED_FIELD_SESSION_KEY, data.activeField.id);
        sessionStorage.setItem(SELECTED_FIELD_SESSION_KEY, data.activeField.id);
      } catch {
        // ignore
      }
      setActiveField(data.activeField);
    }
    if (refreshAuthState) {
      await refreshAuthState();
    }
    return data;
  }, [setFieldCount, refreshAuthState]);

  const updateField = useCallback(async (fieldId, payload) => {
    const res = await fieldApi.updateField(fieldId, payload);
    const data = res?.data?.data || {};
    if (data.fields) {
      setFields(data.fields);
      setFieldCount(data.fields.length);
    }
    if (activeField?.id === fieldId && data.field) {
      setActiveField(data.field);
    }
    return data;
  }, [activeField?.id, setFieldCount]);

  const deleteField = useCallback(async (fieldId) => {
    const deletingActive = activeField?.id === fieldId;
    const res = await fieldApi.deleteField(fieldId);
    const data = res?.data?.data || {};
    const nextFields = Array.isArray(data.fields) ? data.fields : [];
    setFields(nextFields);
    setFieldCount(nextFields.length);
    if (deletingActive) {
      try {
        localStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
        sessionStorage.removeItem(SELECTED_FIELD_SESSION_KEY);
        localStorage.removeItem('agrisphere_soil_test_v1');
        localStorage.removeItem('agrisphere_registered_farm_v1');
      } catch {
        // ignore
      }
      const fallbackActive = nextFields[0] || null;
      setActiveField(fallbackActive);
      if (fallbackActive?.id) {
        try {
          localStorage.setItem(SELECTED_FIELD_SESSION_KEY, fallbackActive.id);
          sessionStorage.setItem(SELECTED_FIELD_SESSION_KEY, fallbackActive.id);
        } catch {
          // ignore
        }
      }
      setWeatherData(null);
    }
    return { ...data, deletedWasActive: deletingActive };
  }, [activeField?.id, setFieldCount]);

  // Optional one-shot GPS helper ONLY for Field Registration map convenience (never sets activeField automatically)
  const requestGpsHint = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const msg = 'Geolocation is not supported by your browser.';
        setGpsStatus({ loading: false, error: msg, permissionStatus: 'unavailable' });
        reject(new Error(msg));
        return;
      }

      setGpsStatus({ loading: true, error: null, permissionStatus: 'prompt' });
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          try {
            const geo = await reverseGeocode(lat, lng);
            setGpsStatus({ loading: false, error: null, permissionStatus: 'granted' });
            resolve({ latitude: lat, longitude: lng, ...geo });
          } catch {
            setGpsStatus({ loading: false, error: null, permissionStatus: 'granted' });
            resolve({
              latitude: lat,
              longitude: lng,
              formattedName: `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
              fullAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            });
          }
        },
        (err) => {
          const perm = err.code === 1 ? 'denied' : 'unavailable';
          const msg =
            err.code === 1
              ? 'Location permission denied. Search or click on the map to select your field.'
              : 'Unable to detect device GPS. Search or click on the map instead.';
          setGpsStatus({ loading: false, error: msg, permissionStatus: perm });
          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }, []);

  const activeCoordinates = getFieldCoordinates(activeField);
  const hasActiveField = Boolean(isAuthenticated && faceVerifiedForSession && activeCoordinates);

  const latitude = hasActiveField ? activeCoordinates.lat : null;
  const longitude = hasActiveField ? activeCoordinates.lng : null;
  const city = hasActiveField ? activeField.city || null : null;
  const district = hasActiveField ? activeField.district || null : null;
  const state = hasActiveField ? activeField.state || null : null;
  const pincode = hasActiveField ? activeField.pincode || null : null;
  const fullAddress = hasActiveField ? activeField.address || null : null;
  const formattedName = hasActiveField
    ? [activeField.field_name, activeField.district || activeField.city || activeField.state]
        .filter(Boolean)
        .join(' — ')
    : null;

  const refreshLocation = useCallback(() => {
    if (hasActiveField) {
      fetchWeather(activeField.latitude, activeField.longitude, formattedName, activeField.id, { forceRefresh: true });
    }
  }, [hasActiveField, activeField, formattedName, fetchWeather]);

  const value = {
    // Active Field & Multiple Fields
    fields,
    activeField,
    hasActiveField,
    fieldsLoading,
    fieldsInitialized,
    fieldsError,
    reloadFields,
    selectActiveField,
    addField,
    updateField,
    deleteField,
    clearSessionLocation,

    // Active Field Location Data (null before auth + verification + field registration)
    latitude,
    longitude,
    coords: hasActiveField ? { lat: latitude, lng: longitude } : null,
    coordinates: {
      lat: latitude,
      lng: longitude,
      hasRealCoords: hasActiveField,
    },
    city,
    district,
    state,
    country: hasActiveField ? 'India' : null,
    pincode,
    fullAddress,
    formattedName: formattedName || 'Select Field',
    displayName: formattedName || 'Select Field',
    source: hasActiveField ? 'field' : 'public',
    isGlobal: !hasActiveField,
    isGps: false,
    isManual: hasActiveField,
    isStale: false,
    permissionStatus: gpsStatus.permissionStatus,
    loadingStatus: fieldsLoading || gpsStatus.loading,
    errorStatus: fieldsError || gpsStatus.error,

    // Weather Data (strictly tied to active field)
    weatherData,
    weather: weatherData,
    isWeatherLoading,
    weatherError,

    // Actions
    requestGpsHint,
    requestCurrentLocation: requestGpsHint,
    retryLocation: refreshLocation,
    refreshLocation,
    searchLocations: searchPlaces,
    reverseGeocode,
    presetRegions: PRESET_REGIONS,
    setManualLocation: () => {},
    setGlobalMode: () => {},
    selectPreset: () => {},
    mode: hasActiveField ? 'field' : 'public',
    status: fieldsLoading ? 'loading' : 'success',
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export const useLocationContext = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within LocationProvider');
  }
  return ctx;
};
