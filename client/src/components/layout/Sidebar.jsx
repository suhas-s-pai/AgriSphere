import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  CloudSun,
  TrendingUp,
  Warehouse,
  Bug,
  Layers,
  Wrench,
  Landmark,
  ShoppingCart,
  BookOpen,
  Bot,
  Bell,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  LogIn,
  Plus,
  MapPin,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const navSections = [
  {
    title: 'MAIN',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Crop Information', path: '/crops', icon: Sprout },
      { name: 'Weather', path: '/weather', icon: CloudSun },
      { name: 'Market Prices', path: '/market-prices', icon: TrendingUp },
    ],
  },
  {
    title: 'FARM',
    items: [
      { name: 'My Farm', path: '/my-farm', icon: Warehouse },
      { name: 'Diseases & Pests', path: '/diseases-pests', icon: Bug },
      { name: 'Soil & Fertilizers', path: '/soil-fertilizers', icon: Layers },
      { name: 'Farming Tools & Maps', path: '/farming-tools', icon: Wrench },
    ],
  },
  {
    title: 'RESOURCES',
    items: [
      { name: 'Government Schemes', path: '/government-schemes', icon: Landmark },
      { name: 'Marketplace', path: '/marketplace', icon: ShoppingCart },
      { name: 'Knowledge Hub', path: '/knowledge-hub', icon: BookOpen },
      { name: 'AI Chatbot', path: '/ai-chatbot', icon: Bot },
    ],
  },
];

const bottomNavItems = [
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Help & Support', path: '/help-support', icon: HelpCircle },
];
const Sidebar = ({ isMobileOpen, onCloseMobile, isCollapsed, onToggleCollapse }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    fields,
    activeField,
    fieldsLoading,
    fieldsError,
    selectActiveField,
    reloadFields,
    city,
    district,
  } = useLocationContext();
  const { user, isAuthenticated, faceVerifiedForSession } = useAuth();

  const handleToggle = () => {
    if (isMobileOpen && onCloseMobile) {
      onCloseMobile();
    } else if (onToggleCollapse) {
      onToggleCollapse();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out lg:static lg:z-30 lg:h-screen shrink-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-[88px] lg:w-[88px]' : 'w-[260px] lg:w-[260px]'}`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 border-b border-slate-200 flex items-center justify-between shrink-0 transition-all duration-300 ${
            isCollapsed ? 'px-2' : 'px-3.5'
          }`}
        >
          {/* Left: Brand Logo & Name */}
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 min-w-0 group shrink-0"
            title={isCollapsed ? 'AgriSphere' : undefined}
          >
            <div className="w-8 h-8 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#14532D] transition-colors">
              <Sprout className="w-4.5 h-4.5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="text-base font-bold text-[#14532D] tracking-tight block truncate leading-tight">
                  AgriSphere
                </span>
                <p className="text-[10px] text-[#64748B] font-medium leading-none truncate mt-0.5">
                  Smart Farming
                </p>
              </div>
            )}
          </NavLink>

          {/* Right: Toggle Button */}
          <button
            onClick={handleToggle}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200/90 text-[#14532D] hover:text-[#15803D] border border-slate-200/80 shadow-2xs flex items-center justify-center shrink-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 cursor-pointer group"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            ) : (
              <PanelLeftClose className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed ? (
                <p className="px-3 text-[11px] font-semibold text-[#64748B] tracking-wider uppercase mb-1.5">
                  {section.title}
                </p>
              ) : (
                <div className="w-8 h-px bg-slate-200 mx-auto my-2" />
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/' || location.pathname === '/dashboard'
                    : location.pathname.startsWith(item.path);

                return (
                  <div key={item.name} className="space-y-1">
                    <NavLink
                      to={item.path}
                      onClick={onCloseMobile}
                      title={isCollapsed ? item.name : undefined}
                      className={`flex items-center rounded-lg text-sm transition-colors ${
                        isActive
                          ? 'bg-[#15803D] text-white font-medium shadow-xs'
                          : 'text-[#1F2937] hover:bg-[#DCFCE7]/60 hover:text-[#15803D]'
                      } ${
                        isCollapsed
                          ? 'justify-center w-10 h-10 mx-auto p-0'
                          : 'gap-3 px-3 py-2 w-full'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          isActive ? 'text-white' : 'text-[#64748B]'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.name}</span>}
                    </NavLink>

                    {/* Dynamic Saved Fields Sub-list under My Farm */}
                    {!isCollapsed &&
                      item.path === '/my-farm' &&
                      isAuthenticated &&
                      faceVerifiedForSession && (
                        <div className="ml-4 pl-3 border-l border-emerald-200/80 space-y-0.5 py-0.5">
                          {fieldsLoading && fields.length === 0 ? (
                            <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-[#64748B]">
                              <Loader2 className="w-3 h-3 animate-spin text-[#15803D]" />
                              <span>Loading fields...</span>
                            </div>
                          ) : fieldsError && fields.length === 0 ? (
                            <button
                              type="button"
                              onClick={reloadFields}
                              className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                            >
                              <AlertCircle className="w-3 h-3 shrink-0" />
                              <span>Retry loading fields</span>
                            </button>
                          ) : (
                            fields.map((field) => {
                              const isSelectedField = activeField?.id === field.id;
                              return (
                                <button
                                  key={field.id}
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await selectActiveField(field.id);
                                    } catch {
                                      // ignore
                                    }
                                    navigate('/my-farm');
                                    if (onCloseMobile) onCloseMobile();
                                  }}
                                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-left transition-colors cursor-pointer ${
                                    isSelectedField
                                      ? 'bg-[#DCFCE7] text-[#14532D] font-semibold'
                                      : 'text-[#475569] hover:bg-slate-100 hover:text-[#15803D]'
                                  }`}
                                  title={`${field.field_name}${field.district ? ` — ${field.district}` : ''}`}
                                >
                                  <MapPin
                                    className={`w-3 h-3 shrink-0 ${
                                      isSelectedField ? 'text-[#15803D]' : 'text-slate-400'
                                    }`}
                                  />
                                  <span className="truncate flex-1">{field.field_name}</span>
                                </button>
                              );
                            })
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              navigate('/my-farm?action=add');
                              if (onCloseMobile) onCloseMobile();
                            }}
                            className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]/60 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>Add New Field</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              navigate('/ai-chatbot');
                              if (onCloseMobile) onCloseMobile();
                            }}
                            className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              location.pathname.startsWith('/ai-chatbot')
                                ? 'bg-[#DCFCE7] text-[#14532D]'
                                : 'text-[#15803D] hover:bg-[#DCFCE7]/60'
                            }`}
                          >
                            <Bot className="w-3.5 h-3.5 shrink-0" />
                            <span>AI Chatbot</span>
                          </button>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-2 border-t border-slate-200 space-y-1 bg-slate-50/50 shrink-0">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onCloseMobile}
                title={isCollapsed ? item.name : undefined}
                className={`flex items-center rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-[#15803D] text-white font-medium shadow-xs'
                    : 'text-[#1F2937] hover:bg-slate-100 text-slate-700'
                } ${
                  isCollapsed
                    ? 'justify-center w-10 h-10 mx-auto p-0'
                    : 'gap-3 px-3 py-2 w-full'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}

          {/* Farmer Profile / Sign In Link Card */}
          {isAuthenticated && user ? (
            <NavLink
              to="/my-farm"
              onClick={onCloseMobile}
              className={`pt-2 mt-2 border-t border-slate-200 flex items-center hover:bg-slate-50 rounded-lg transition-colors ${
                isCollapsed ? 'justify-center p-1' : 'gap-3 px-2 py-1.5'
              }`}
              title={user.full_name || 'Farmer Profile'}
            >
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name || 'Google Profile'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-emerald-200 shrink-0 shadow-xs"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#15803D] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                  {user.full_name
                    ? user.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()
                    : 'FP'}
                </div>
              )}
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1F2937] truncate">{user.full_name}</p>
                  <p className="text-[10px] text-[#64748B] truncate">
                    {user.email || (user.district ? `${user.district} Farmer` : 'Google Account')}
                  </p>
                </div>
              )}
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              onClick={onCloseMobile}
              className={`pt-2 mt-2 border-t border-slate-200 flex items-center text-[#15803D] hover:bg-emerald-50/70 rounded-lg transition-colors ${
                isCollapsed ? 'justify-center p-1' : 'gap-2.5 px-2 py-1.5'
              }`}
              title="Continue with Google"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#15803D] font-bold text-xs flex items-center justify-center shrink-0">
                <LogIn className="w-4 h-4" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#14532D] truncate">Sign In</p>
                  <p className="text-[10px] text-[#64748B] truncate">Continue with Google</p>
                </div>
              )}
            </NavLink>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
