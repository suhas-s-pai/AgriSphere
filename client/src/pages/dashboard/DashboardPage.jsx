import React from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Sprout, Calculator, ShieldCheck, ArrowRight, LogIn } from 'lucide-react';
import WelcomeSection from '../../components/dashboard/WelcomeSection.jsx';
import QuickOverviewCards from '../../components/dashboard/QuickOverviewCards.jsx';
import ExploreFeatures from '../../components/dashboard/ExploreFeatures.jsx';
import WeatherPanel from '../../components/dashboard/WeatherPanel.jsx';
import MarketPricesPanel from '../../components/dashboard/MarketPricesPanel.jsx';
import RecommendedSection from '../../components/dashboard/RecommendedSection.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

const PublicIntroductionCards = ({ isAuthenticated, nextRoute, nextLabel }) => {
  const highlights = [
    {
      title: 'General Crop Information',
      description: 'Browse seasonal crop varieties, soil compatibility, and ICAR-aligned cultivation guides.',
      icon: Sprout,
      to: '/crops',
    },
    {
      title: 'Public Knowledge Hub',
      description: 'Read verified agronomy articles, irrigation methods, and pest management best practices.',
      icon: BookOpen,
      to: '/knowledge-hub',
    },
    {
      title: 'Agricultural Calculators',
      description: 'Estimate seed quantities, NPK fertilizer requirements, and irrigation water needs.',
      icon: Calculator,
      to: '/farming-tools',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Personalized Farm Workspace</span>
          </div>
          <h2 className="text-lg font-bold text-[#14532D]">
            {isAuthenticated
              ? 'Complete Your Setup to Unlock Field-Specific Insights'
              : 'Sign In to Access Your Personalized Farm Dashboard'}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl">
            {isAuthenticated
              ? 'Finish your farmer profile, face authentication, and agricultural field registration to view live weather, local APMC market rates, and your field crops.'
              : 'Visitors can freely explore general crop guides, knowledge articles, and farming calculators. Sign in with Google to register your fields and unlock location-based weather and mandi intelligence.'}
          </p>
        </div>

        <NavLink
          to={nextRoute}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <LogIn className="w-4 h-4" />
          <span>{nextLabel}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.title}
              to={item.to}
              className="group bg-white rounded-xl border border-slate-200 p-5 hover:border-[#15803D] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937] group-hover:text-[#15803D] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{item.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#15803D]">
                <span>Open Public Resource</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const {
    isAuthenticated,
    isFullyVerifiedFarmer,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
  } = useAuth();
  const { hasActiveField, fields } = useLocationContext();

  const showPersonalizedDashboard = Boolean(isFullyVerifiedFarmer && hasActiveField);

  let nextRoute = '/login';
  let nextLabel = 'Sign In with Google';
  if (isAuthenticated) {
    if (needsCombinedOnboarding) {
      nextRoute = '/onboarding';
      nextLabel = 'Complete Profile & Face Setup';
    } else if (needsFaceVerification) {
      nextRoute = '/face-verify';
      nextLabel = 'Verify Face for Session';
    } else if (needsFieldRegistration) {
      nextRoute = '/field-registration';
      nextLabel = 'Register Agricultural Field';
    } else if (fields.length > 0 && !hasActiveField) {
      nextRoute = '/select-field';
      nextLabel = 'Select Your Field';
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* SECTION 1: WELCOME */}
      <section aria-label="Welcome">
        <WelcomeSection />
      </section>

      {showPersonalizedDashboard ? (
        <>
          {/* SECTION 2: PERSONALIZED QUICK OVERVIEW */}
          <section aria-label="Quick Overview">
            <QuickOverviewCards />
          </section>

          {/* SECTION 3: EXPLORE FEATURES */}
          <section aria-label="Explore Features">
            <ExploreFeatures />
          </section>

          {/* SECTION 4: ACTIVE FIELD WEATHER */}
          <section aria-label="Weather">
            <WeatherPanel />
          </section>

          {/* SECTION 5: ACTIVE FIELD MARKET PRICES */}
          <section aria-label="Market Prices">
            <MarketPricesPanel />
          </section>

          {/* SECTION 6: ACTIVE FIELD RECOMMENDATIONS */}
          <section aria-label="Recommendations">
            <RecommendedSection />
          </section>
        </>
      ) : (
        <>
          {/* PUBLIC VISITOR / UNVERIFIED OVERVIEW */}
          <section aria-label="Public Overview">
            <PublicIntroductionCards
              isAuthenticated={isAuthenticated}
              nextRoute={nextRoute}
              nextLabel={nextLabel}
            />
          </section>

          {/* SECTION 3: EXPLORE FEATURES */}
          <section aria-label="Explore Features">
            <ExploreFeatures />
          </section>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
