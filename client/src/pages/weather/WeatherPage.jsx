import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CloudSun,
  Droplets,
  Wind,
  Gauge,
  Sun,
  CloudRain,
  Cloud,
  SunMedium,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  Sunrise,
  Sunset,
  Clock,
  Loader2,
  Sprout,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

const renderIcon = (type, className = 'w-4 h-4') => {
  switch (type) {
    case 'sun':
      return <Sun className={className} />;
    case 'rain':
      return <CloudRain className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'cloud-sun':
    default:
      return <CloudSun className={className} />;
  }
};

const WeatherPage = () => {
  const {
    activeField,
    hasActiveField,
    formattedName,
    latitude,
    longitude,
    city,
    district,
    state,
    weatherData,
    isWeatherLoading,
    weatherError,
    refreshLocation,
  } = useLocationContext();

  const hasCoords = Boolean(hasActiveField && latitude != null && longitude != null);
  const fieldName = activeField?.field_name || formattedName || 'Selected Field';
  const fieldLocality =
    [city, district, state].filter(Boolean).join(', ') ||
    activeField?.address ||
    (hasCoords ? `${Number(latitude).toFixed(4)}°N, ${Number(longitude).toFixed(4)}°E` : '');

  const mapMarkers = hasCoords
    ? [
        {
          id: 'active_field_marker',
          title: `${fieldName}${weatherData?.temp ? ` (${weatherData.temp})` : ''}`,
          type: weatherData?.condition || 'Selected Field',
          position: [Number(latitude), Number(longitude)],
          color: '#15803D',
          address: fieldLocality,
          description: weatherData
            ? `${weatherData.condition} · Humidity: ${weatherData.humidity}, Wind: ${weatherData.wind}`
            : `Coordinates: ${Number(latitude).toFixed(5)}°N, ${Number(longitude).toFixed(5)}°E`,
        },
      ]
    : [];

  const forecastItems = Array.isArray(weatherData?.forecast) ? weatherData.forecast : [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md">
              <SunMedium className="w-3.5 h-3.5" />
              <span>Agrometeorology & Weather Guidance</span>
            </div>
            {hasCoords && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                <Sprout className="w-2.5 h-2.5" />
                Active Field Synced
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#14532D]">
            Weather {hasCoords ? `— ${fieldName}` : ''}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {hasCoords
              ? `Real-time conditions, 24-hour & 7-day forecast for ${fieldName}${fieldLocality ? ` (${fieldLocality})` : ''}.`
              : 'Select a registered agricultural field to view live weather conditions for its exact coordinates.'}
          </p>
        </div>

        {/* Active Field Location Badge & Refresh */}
        {hasCoords && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-[#F8FAF6] px-3 py-1.5 text-xs font-semibold text-[#14532D]">
              <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{fieldName}</span>
              <span className="text-[11px] font-normal text-[#64748B]">
                ({Number(latitude).toFixed(4)}, {Number(longitude).toFixed(4)})
              </span>
            </div>
            <button
              type="button"
              onClick={refreshLocation}
              disabled={isWeatherLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#1F2937] transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh live weather for selected field"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isWeatherLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        )}
      </div>

      {/* No Active Field Selected */}
      {!hasCoords && (
        <div className="bg-white rounded-xl border border-amber-200 bg-amber-50/60 p-6 text-left">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>No registered field selected</span>
          </div>
          <p className="mt-1.5 text-xs text-amber-800 leading-relaxed max-w-2xl">
            Weather data is strictly tied to your selected agricultural field. Please select or register a field to load live forecasts for its coordinates.
          </p>
          <div className="mt-4">
            <NavLink
              to="/select-field"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Select Field</span>
            </NavLink>
          </div>
        </div>
      )}

      {/* Loading State */}
      {hasCoords && isWeatherLoading && !weatherData && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 text-[#15803D] animate-spin mb-3" />
          <p className="text-sm font-semibold text-[#14532D]">
            Fetching live weather for {fieldName}...
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            Coordinates: {Number(latitude).toFixed(5)}°, {Number(longitude).toFixed(5)}°
          </p>
        </div>
      )}

      {/* Error State */}
      {hasCoords && !isWeatherLoading && (weatherError || !weatherData) && (
        <div className="bg-white rounded-xl border border-rose-200 bg-rose-50/50 p-6">
          <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>Weather data unavailable</span>
          </div>
          <p className="mt-1.5 text-xs text-rose-800 leading-relaxed max-w-2xl">
            {weatherError || 'Unable to fetch live weather for your selected field right now. Please try refreshing.'}
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={refreshLocation}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Weather</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Weather Content */}
      {hasCoords && weatherData && (
        <>
          {/* Current Weather Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                  {renderIcon(weatherData.iconType, 'w-10 h-10')}
                </div>
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-extrabold text-[#1F2937]">
                      {weatherData.temp}
                    </span>
                    <span className="text-sm font-semibold text-[#15803D]">
                      {weatherData.condition}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Field: <strong className="text-[#1F2937]">{fieldName}</strong>
                    {fieldLocality ? ` · ${fieldLocality}` : ''}
                  </p>
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 w-full md:w-auto">
                <div className="p-3 bg-[#F8FAF6] rounded-lg border border-slate-100 text-center min-w-[80px]">
                  <Droplets className="w-4 h-4 text-sky-600 mx-auto" />
                  <p className="text-[10px] text-[#64748B] mt-1">Humidity</p>
                  <p className="text-sm font-bold text-[#1F2937]">{weatherData.humidity}</p>
                </div>
                <div className="p-3 bg-[#F8FAF6] rounded-lg border border-slate-100 text-center min-w-[80px]">
                  <Wind className="w-4 h-4 text-slate-600 mx-auto" />
                  <p className="text-[10px] text-[#64748B] mt-1">Wind Speed</p>
                  <p className="text-sm font-bold text-[#1F2937]">{weatherData.wind}</p>
                </div>
                <div className="p-3 bg-[#F8FAF6] rounded-lg border border-slate-100 text-center min-w-[80px]">
                  <Gauge className="w-4 h-4 text-[#15803D] mx-auto" />
                  <p className="text-[10px] text-[#64748B] mt-1">Precipitation</p>
                  <p className="text-sm font-bold text-[#1F2937]">{weatherData.rain}</p>
                </div>
                <div className="p-3 bg-[#F8FAF6] rounded-lg border border-slate-100 text-center min-w-[80px]">
                  <Sunrise className="w-4 h-4 text-amber-500 mx-auto" />
                  <p className="text-[10px] text-[#64748B] mt-1">Sunrise</p>
                  <p className="text-xs font-bold text-[#1F2937]">{weatherData.sunrise}</p>
                </div>
                <div className="p-3 bg-[#F8FAF6] rounded-lg border border-slate-100 text-center min-w-[80px]">
                  <Sunset className="w-4 h-4 text-rose-500 mx-auto" />
                  <p className="text-[10px] text-[#64748B] mt-1">Sunset</p>
                  <p className="text-xs font-bold text-[#1F2937]">{weatherData.sunset}</p>
                </div>
              </div>
            </div>

            {/* 24-Hour Hourly Forecast Strip */}
            {weatherData.hourly && weatherData.hourly.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>24-Hour Hourly Forecast</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Next 24 hours · Open-Meteo</span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
                  {weatherData.hourly.map((h, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center justify-between p-2.5 rounded-lg bg-[#F8FAF6] border border-slate-100 min-w-[70px] shrink-0 text-center"
                    >
                      <span className="text-[10px] font-semibold text-slate-500">{h.time}</span>
                      <div className="my-1.5 text-[#15803D]">
                        {renderIcon(h.iconType, 'w-4 h-4')}
                      </div>
                      <span className="text-xs font-bold text-slate-800">{h.temp}</span>
                      <span className="text-[9px] text-sky-600 font-medium mt-0.5">{h.rainProb}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Agronomic Spray & Irrigation Advisory */}
            <div className="mt-5 p-4 rounded-lg bg-[#DCFCE7]/70 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#14532D]">
                <span className="font-bold">Agrometeorological Spray & Field Advisory ({fieldName}): </span>
                {parseInt(weatherData.wind, 10) > 18
                  ? 'High wind speeds detected (>18 km/h). Postpone foliar spraying to prevent spray drift and chemical loss.'
                  : weatherData.rain !== '0 mm' && weatherData.rain !== '0.0 mm'
                  ? 'Precipitation recorded. Avoid soil tillage and fertilizer top-dressing to prevent nutrient runoff.'
                  : `Optimal field conditions. Wind speed is favorable (${weatherData.wind}) and rainfall probability is low. Recommended field spraying window: 7:00 AM – 10:30 AM.`}
              </div>
            </div>
          </div>

          {/* 7-Day Forecast & Field Weather Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 7-Day Forecast Table */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <h2 className="text-lg font-bold text-[#14532D]">7-Day Forecast</h2>
                <span className="text-xs text-[#64748B]">Verified Live Data via Open-Meteo</span>
              </div>

              {forecastItems.length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">
                  7-day forecast data is currently unavailable for this field.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {forecastItems.map((item, idx) => (
                    <div
                      key={item.day || idx}
                      className={`py-3 flex items-center justify-between text-xs ${
                        idx === 0 ? 'bg-[#F8FAF6] px-2 rounded-lg' : ''
                      }`}
                    >
                      <div className="w-24">
                        <span className="font-bold text-[#1F2937]">{item.day}</span>
                        <span className="text-[10px] text-[#64748B] ml-1.5">{item.date}</span>
                      </div>

                      <div className="flex items-center gap-2 flex-1 justify-center">
                        <div className="text-[#15803D]">{renderIcon(item.iconType, 'w-4 h-4')}</div>
                        <span className="text-slate-700 hidden sm:inline">{item.condition}</span>
                      </div>

                      <div className="w-20 text-center font-bold text-[#1F2937]">
                        {item.high || item.temp} / <span className="text-[#64748B] font-normal">{item.low}</span>
                      </div>

                      <div className="w-16 text-center text-sky-600 font-semibold">
                        {item.rain}
                      </div>

                      <div className="w-24 text-right">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.spray === 'Ideal Window'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.spray === 'Good Window'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.spray === 'Moderate'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {item.spray || 'Good Window'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Field Weather Map */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-lg font-bold text-[#14532D]">Field Weather Map</h2>
                <span className="text-xs text-[#64748B]">{fieldName}</span>
              </div>

              <p className="text-xs text-[#64748B]">
                Live weather station pin for your selected agricultural field coordinates.
              </p>

              <LeafletMap
                center={[Number(latitude), Number(longitude)]}
                zoom={12}
                markers={mapMarkers}
                selectedId="active_field_marker"
                height="340px"
              />

              <div className="pt-2 text-[11px] text-[#64748B] flex items-center justify-between">
                <span>{fieldName}{fieldLocality ? ` · ${fieldLocality}` : ''}</span>
                <span className="text-[#15803D] font-semibold">Open-Meteo & OpenStreetMap</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherPage;
