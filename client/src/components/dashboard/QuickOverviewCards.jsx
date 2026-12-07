import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CloudSun,
  TrendingUp,
  Sprout,
  ChevronRight,
  Sun,
  CloudRain,
  Cloud,
} from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { getCommodityPrices } from '../../services/marketService.js';

const getWeatherIcon = (type) => {
  switch (type) {
    case 'sun':
      return Sun;
    case 'rain':
      return CloudRain;
    case 'cloud':
      return Cloud;
    case 'cloud-sun':
    default:
      return CloudSun;
  }
};

const QuickOverviewCards = () => {
  const {
    activeField,
    fields,
    weatherData,
    isWeatherLoading,
    weatherError,
    district,
    state,
  } = useLocationContext();

  const localMarketPrice = getCommodityPrices({ state, district })[0] || null;
  const fieldCropsCount = fields.filter((f) => Boolean(f.crop_name)).length;

  const weatherCard = {
    title: 'Weather',
    value: isWeatherLoading
      ? 'Loading...'
      : weatherError
      ? 'Unavailable'
      : weatherData?.temp || '—',
    detail: weatherError
      ? 'Weather service temporarily unavailable'
      : weatherData?.condition
      ? `${weatherData.condition} (${activeField?.field_name || 'Active Field'})`
      : 'Fetching field weather...',
    icon: getWeatherIcon(weatherData?.iconType),
    link: '/weather',
  };

  const cards = [
    weatherCard,
    {
      title: 'Market Prices',
      value: localMarketPrice?.perKg || 'No recent data',
      detail: localMarketPrice
        ? `${localMarketPrice.crop} · ${localMarketPrice.marketName}`
        : 'No recent market data available for this location.',
      icon: TrendingUp,
      link: '/market-prices',
    },
    {
      title: 'My Fields & Crops',
      value: `${fields.length} ${fields.length === 1 ? 'Field' : 'Fields'}`,
      detail:
        activeField?.crop_name
          ? `Active crop: ${activeField.crop_name}`
          : fieldCropsCount > 0
          ? `${fieldCropsCount} registered crop${fieldCropsCount > 1 ? 's' : ''}`
          : 'Manage your field crops',
      icon: Sprout,
      link: '/my-farm',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <NavLink
            key={card.title}
            to={card.link}
            className="group bg-white rounded-xl p-5 border border-slate-200 hover:border-[#15803D] transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                {card.title}
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="my-3">
              <div className="text-2xl font-bold text-[#1F2937] group-hover:text-[#15803D] transition-colors">
                {card.value}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">{card.detail}</p>
            </div>

            <div className="flex items-center text-xs font-medium text-[#15803D] group-hover:translate-x-0.5 transition-transform">
              <span>View details</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </div>
          </NavLink>
        );
      })}
    </div>
  );
};

export default QuickOverviewCards;
