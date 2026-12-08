import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  ShoppingCart,
  Search,
  Tag,
  MapPin,
  Phone,
  Plus,
  CheckCircle2,
  Package,
  X,
  ExternalLink,
  ChevronRight,
  User,
  Map as MapIcon,
  Store,
  Clock,
  Sparkles,
  Info,
  Navigation,
  Globe,
  Star,
  SlidersHorizontal,
  ShieldCheck,
  Building2,
  ArrowUpDown,
  ShoppingBag,
  TrendingUp,
  RefreshCw,
  Loader2,
  Scale,
  Award,
  Truck,
  Send,
  Sliders,
  FileText,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { productApi, shopApi, buyerApi } from '../../services/api.js';
import { calculateDistanceKm } from '../../services/marketService.js';

// Modals
import CartDrawer from '../../components/marketplace/CartDrawer.jsx';
import CheckoutModal from '../../components/marketplace/CheckoutModal.jsx';
import ProductDetailModal from '../../components/marketplace/ProductDetailModal.jsx';
import AddProductModal from '../../components/marketplace/AddProductModal.jsx';
import SuggestShopModal from '../../components/marketplace/SuggestShopModal.jsx';
import SellerDashboardModal from '../../components/marketplace/SellerDashboardModal.jsx';
import BuyerDashboardModal from '../../components/marketplace/BuyerDashboardModal.jsx';
import ReviewModal from '../../components/marketplace/ReviewModal.jsx';
import AdminMarketplaceModal from '../../components/marketplace/AdminMarketplaceModal.jsx';

// New Farmer Selling Profit Modals
import ProfitCalculatorDrawer from '../../components/marketplace/ProfitCalculatorDrawer.jsx';
import BuyerComparisonModal from '../../components/marketplace/BuyerComparisonModal.jsx';
import SellingEnquiryModal from '../../components/marketplace/SellingEnquiryModal.jsx';
import FarmerEnquiriesModal from '../../components/marketplace/FarmerEnquiriesModal.jsx';

// Popular crops in Karnataka with verified buying demand
const POPULAR_CROPS = [
  { name: 'Tomato', category: 'Vegetables', defaultUnit: 'kg' },
  { name: 'Onion', category: 'Vegetables', defaultUnit: 'kg' },
  { name: 'Potato', category: 'Vegetables', defaultUnit: 'kg' },
  { name: 'Maize', category: 'Grains & Cereals', defaultUnit: 'quintal' },
  { name: 'Soybean', category: 'Oilseeds', defaultUnit: 'quintal' },
  { name: 'Cotton', category: 'Commercial Crops', defaultUnit: 'quintal' },
  { name: 'Paddy', category: 'Grains & Cereals', defaultUnit: 'quintal' },
  { name: 'Chilli', category: 'Spices', defaultUnit: 'kg' },
  { name: 'Arecanut', category: 'Commercial Crops', defaultUnit: 'kg' },
  { name: 'Coconut', category: 'Commercial Crops', defaultUnit: 'kg' },
];

const CROP_CATEGORIES = [
  'All',
  'Vegetables',
  'Grains & Cereals',
  'Commercial Crops',
  'Oilseeds',
  'Spices',
];

// 10 Standardized Categories for Buy-Inputs Mode
const PRODUCT_CATEGORIES = [
  'All',
  'Seeds',
  'Fertilizers',
  'Organic Fertilizers',
  'Bio-Fertilizers',
  'Pesticides and Crop Protection',
  'Agricultural Machinery',
  'Irrigation Equipment',
  'Farming Tools',
  'Animal Husbandry Supplies',
  'Harvested Crops and Farm Produce',
];

const MarketplacePage = () => {
  const { activeField, hasActiveField, latitude, longitude, formattedName, fieldsLoading, fieldsInitialized, fieldsError } = useLocationContext();
  const { user, sellerProfile, isAuthenticated, isSeller, isVerifiedSeller, openAuthModal, logout } = useAuth();
  const { openCart, totalItemCount } = useCart();

  // Mode Switch: 'sell' (Farmer Selling & Profit Maximizer) vs 'buy' (Input Store)
  const [activeTab, setActiveTab] = useState('sell'); // 'sell' | 'buy'

  // =========================================================================
  // FARMER SELLING (PROFIT MAXIMIZATION) STATE
  // =========================================================================
  const [sellingCrop, setSellingCrop] = useState('Tomato');
  const [sellingCategory, setSellingCategory] = useState('All');
  const [sellingQuantity, setSellingQuantity] = useState(100);
  const [sellingUnit, setSellingUnit] = useState('kg'); // 'kg' | 'quintal' | 'ton'
  const [sellingQualityGrade, setSellingQualityGrade] = useState('Grade A');
  const [sellingExpectedPrice, setSellingExpectedPrice] = useState('');
  const [sellingRadiusFilter, setSellingRadiusFilter] = useState('30'); // '5', '10', '25', '30', '50', 'all'
  const [sellingSortBy, setSellingSortBy] = useState('net_profit'); // 'net_profit' | 'price' | 'distance' | 'gross_revenue'
  const [selectedBuyerId, setSelectedBuyerId] = useState(null);

  // Transport and expense settings (customizable by farmer)
  const [transportSettings, setTransportSettings] = useState({
    baseFare: 120, // ₹ vehicle dispatch fee
    ratePerKm: 12, // ₹ per km
    loadingPerQuintal: 15, // ₹ per quintal (₹0.15/kg)
    packagingPerKg: 0.5, // ₹ per kg
    otherCharges: 10, // ₹ mandi weighment / slip
  });

  // Buyers discovery live state
  const [discoveryData, setDiscoveryData] = useState({
    buyers: [],
    recommendation: null,
    totalMatches: 0,
  });
  const [loadingBuyers, setLoadingBuyers] = useState(true);

  // Selected buyers for side-by-side comparison (IDs)
  const [comparedBuyerIds, setComparedBuyerIds] = useState(new Set());

  // Modals for Selling Flow
  const [showProfitCalculator, setShowProfitCalculator] = useState(false);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [enquiryBuyer, setEnquiryBuyer] = useState(null); // active buyer for enquiry
  const [showEnquiriesModal, setShowEnquiriesModal] = useState(false);
  const [sellingEnquiryCount, setSellingEnquiryCount] = useState(1);

  // =========================================================================
  // INPUT SHOPPING (EXISTING STORE) STATE
  // =========================================================================
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [radiusFilter, setRadiusFilter] = useState('30');
  const [sortBy, setSortBy] = useState('distance');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'products' | 'map'
  const [products, setProducts] = useState([]);
  const [shops, setShops] = useState([]);
  const [loadingStore, setLoadingStore] = useState(false);

  // Existing Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showSuggestShopModal, setShowSuggestShopModal] = useState(false);
  const [showSellerDashboard, setShowSellerDashboard] = useState(false);
  const [showBuyerDashboard, setShowBuyerDashboard] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [reviewModalData, setReviewModalData] = useState(null);

  // Extract Coordinates Strictly from Selected Active Field
  const hasCoordinates = Boolean(hasActiveField && latitude != null && longitude != null);
  const userLat = hasCoordinates ? Number(latitude) : null;
  const userLng = hasCoordinates ? Number(longitude) : null;

  const buyerReqSeqRef = useRef(0);
  const storeReqSeqRef = useRef(0);

  // Immediately clear previous field's marketplace results when activeField changes
  useEffect(() => {
    buyerReqSeqRef.current += 1;
    storeReqSeqRef.current += 1;
    setDiscoveryData({ buyers: [], recommendation: null, totalMatches: 0 });
    setProducts([]);
    setShops([]);
    setSelectedBuyerId(null);
    setComparedBuyerIds(new Set());
  }, [activeField?.id]);

  // =========================================================================
  // 1. FETCH BUYERS & PROFIT CALCULATIONS
  // =========================================================================
  const fetchNearbyBuyers = useCallback(async () => {
    const seq = ++buyerReqSeqRef.current;
    if (!hasCoordinates || userLat == null || userLng == null) {
      setDiscoveryData({ buyers: [], recommendation: null, totalMatches: 0 });
      setLoadingBuyers(false);
      return;
    }
    setLoadingBuyers(true);
    try {
      const params = {
        activeFieldId: activeField?.id,
        crop: sellingCrop,
        category: sellingCategory !== 'All' ? sellingCategory : undefined,
        quantity: sellingQuantity,
        unit: sellingUnit,
        grade: sellingQualityGrade,
        minExpectedPrice: sellingExpectedPrice || undefined,
        userLat,
        userLng,
        maxDistanceKm: sellingRadiusFilter !== 'all' ? Number(sellingRadiusFilter) : 'all',
        nationwide: sellingRadiusFilter === 'all' ? 'true' : undefined,
        baseFare: transportSettings.baseFare,
        ratePerKm: transportSettings.ratePerKm,
        loadingPerQuintal: transportSettings.loadingPerQuintal,
        packagingPerKg: transportSettings.packagingPerKg,
        otherCharges: transportSettings.otherCharges,
        sortBy: sellingSortBy,
      };

      const res = await buyerApi.discoverBuyers(params);
      if (seq !== buyerReqSeqRef.current) return;
      if (res.data?.status === 'success') {
        const payload = res.data.data;
        setDiscoveryData({
          buyers: payload.buyers || [],
          recommendation: payload.recommendation || null,
          totalMatches: payload.totalMatches || 0,
        });
      }
    } catch (err) {
      if (seq !== buyerReqSeqRef.current) return;
      console.warn('Failed to discover buyers:', err);
    } finally {
      if (seq === buyerReqSeqRef.current) {
        setLoadingBuyers(false);
      }
    }
  }, [
    activeField?.id,
    sellingCrop,
    sellingCategory,
    sellingQuantity,
    sellingUnit,
    sellingQualityGrade,
    sellingExpectedPrice,
    userLat,
    userLng,
    sellingRadiusFilter,
    transportSettings,
    sellingSortBy,
  ]);

  useEffect(() => {
    if (activeTab === 'sell') {
      fetchNearbyBuyers();
    }
  }, [fetchNearbyBuyers, activeTab]);

  // =========================================================================
  // 2. FETCH STORE PRODUCTS & SHOPS (BUY INPUTS MODE)
  // =========================================================================
  const loadMarketplaceData = useCallback(async () => {
    const seq = ++storeReqSeqRef.current;
    if (!hasCoordinates || userLat == null || userLng == null) {
      setProducts([]);
      setShops([]);
      setLoadingStore(false);
      return;
    }
    setLoadingStore(true);
    try {
      const productParams = {
        activeFieldId: activeField?.id,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        search: searchQuery.trim() || undefined,
        userLat,
        userLng,
        maxDistanceKm: radiusFilter !== 'all' ? Number(radiusFilter) : 'all',
        nationwide: radiusFilter === 'all' ? 'true' : undefined,
        sort: sortBy,
        inStockOnly: inStockOnly ? 'true' : undefined,
      };

      const shopParams = {
        activeFieldId: activeField?.id,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        userLat,
        userLng,
        maxDistanceKm: radiusFilter !== 'all' ? Number(radiusFilter) : 'all',
        nationwide: radiusFilter === 'all' ? 'true' : undefined,
      };

      const [prodRes, shopRes] = await Promise.all([
        productApi.listProducts(productParams),
        shopApi.listShops(shopParams),
      ]);
      if (seq !== storeReqSeqRef.current) return;

      if (prodRes.data?.status === 'success') {
        const rawProducts = prodRes.data.data || [];
        const seenIds = new Set();
        const seenKeys = new Set();
        const unique = [];
        for (const p of rawProducts) {
          if (!p || !p.id || seenIds.has(p.id)) continue;
          seenIds.add(p.id);
          const key = `${(p.title || '').trim().toLowerCase()}__${(p.seller_id || p.seller_name || '').trim().toLowerCase()}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          unique.push(p);
        }
        setProducts(unique);
      }
      if (shopRes.data?.status === 'success') {
        setShops(shopRes.data.data || []);
      }
    } catch (err) {
      if (seq !== storeReqSeqRef.current) return;
      console.warn('Backend store fetch error:', err);
    } finally {
      if (seq === storeReqSeqRef.current) {
        setLoadingStore(false);
      }
    }
  }, [activeField?.id, selectedCategory, searchQuery, radiusFilter, sortBy, inStockOnly, userLat, userLng, hasCoordinates]);

  useEffect(() => {
    if (activeTab === 'buy') {
      loadMarketplaceData();
    }
  }, [loadMarketplaceData, activeTab]);

  // Fetch enquiries count for badge
  useEffect(() => {
    buyerApi.getEnquiries().then((res) => {
      if (res.data?.status === 'success') {
        setSellingEnquiryCount(res.data.count || res.data.data?.length || 0);
      }
    }).catch(() => {});
  }, []);

  // Toggle buyer selection for side-by-side comparison
  const toggleCompareBuyer = (buyerId) => {
    setComparedBuyerIds((prev) => {
      const next = new Set(prev);
      if (next.has(buyerId)) {
        next.delete(buyerId);
      } else {
        if (next.size >= 4) {
          alert('You can compare up to 4 buyers side by side.');
          return prev;
        }
        next.add(buyerId);
      }
      return next;
    });
  };

  const comparedBuyersList = useMemo(() => {
    return discoveryData.buyers.filter((b) => comparedBuyerIds.has(b.id));
  }, [discoveryData.buyers, comparedBuyerIds]);

  // =========================================================================
  // MAP MARKERS: BUYER SELL MODE vs STORE BUY MODE
  // =========================================================================
  const mapMarkers = useMemo(() => {
    const list = [];
    if (hasCoordinates) {
      list.push({
        id: 'user-pin',
        title: `Your Field (${activeField?.field_name || formattedName})`,
        type: 'Selected Field',
        position: [userLat, userLng],
        color: '#2563EB',
        description: `Coordinates: ${userLat.toFixed(4)}°N, ${userLng.toFixed(4)}°E`,
      });
    }

    if (activeTab === 'sell') {
      discoveryData.buyers.forEach((b) => {
        const isBest = b.isBestNetProfit;
        list.push({
          id: b.id,
          title: b.name,
          type: `${b.category_label || b.buyer_type} • ${b.distanceKm != null ? `${b.distanceKm} km` : ''}`,
          position: b.position,
          color: isBest ? '#15803D' : b.isHighestPrice ? '#2563EB' : '#D97706',
          address: b.address,
          contact: b.contact,
          description: `Price: ₹${b.offered_price_per_kg}/kg | Est. Net Profit: ₹${b.financials.netProfit?.toLocaleString('en-IN')} | Distance: ${b.distanceKm} km. Phone: ${b.contact || 'N/A'}`,
        });
      });
    } else {
      shops.forEach((shop) => {
        const lat = shop.latitude ?? shop.position?.[0];
        const lng = shop.longitude ?? shop.position?.[1];
        if (lat == null || lng == null) return;
        list.push({
          id: shop.id,
          title: shop.name,
          type: `${shop.category || 'Agricultural Depot'} • ${shop.distanceKm != null ? `${shop.distanceKm} km` : ''}`,
          position: [lat, lng],
          color: shop.is_verified ? '#15803D' : '#D97706',
          address: shop.address,
          contact: shop.contact,
          description: `Items: ${(shop.inventory_summary || []).join(', ')}. Contact: ${shop.contact || 'N/A'}`,
        });
      });
    }

    return list;
  }, [hasCoordinates, activeField?.field_name, userLat, userLng, formattedName, activeTab, discoveryData.buyers, shops]);

  const activeBuyer = discoveryData.buyers.find((b) => b.id === selectedBuyerId);
  const mapCenter = activeBuyer ? activeBuyer.position : (hasCoordinates ? [userLat, userLng] : null);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* =====================================================================
          1. HEADER BANNER & MODE SWITCHER
          ===================================================================== */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Location-Based Agricultural Selling & Profit Platform</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#14532D] tracking-tight">
              AgriSphere Marketplace
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-2xl leading-relaxed">
              Discover verified nearby wholesale shops, local markets, and APMC traders offering the{' '}
              <strong className="text-emerald-800 font-bold">most profitable selling price</strong> for your harvest.
            </p>
          </div>

          {/* Top Actions: Location Pill & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Active Location Indicator */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs text-gray-800 shadow-2xs">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span className="font-bold truncate max-w-[180px]">{formattedName}</span>
            </div>

            {/* My Selling Enquiries Trigger */}
            <button
              onClick={() => setShowEnquiriesModal(true)}
              className="relative flex items-center gap-1.5 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 rounded-2xl text-xs font-bold transition shadow-xs"
              title="Track submitted crop selling enquiries"
            >
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Selling Enquiries</span>
              {sellingEnquiryCount > 0 && (
                <span className="bg-emerald-700 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center -ml-0.5">
                  {sellingEnquiryCount}
                </span>
              )}
            </button>

            {/* Cart Drawer Trigger (Input Store) */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 px-3 py-2 bg-gray-50 border border-slate-200 text-gray-700 hover:bg-gray-100 rounded-2xl text-xs font-bold transition shadow-2xs"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-gray-600" />
              <span className="hidden sm:inline">Input Cart</span>
              {totalItemCount > 0 && (
                <span className="bg-emerald-700 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center -ml-0.5">
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* User Account / Sign In */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowBuyerDashboard(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-gray-800 transition shadow-2xs"
                >
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="truncate max-w-[100px]">{user.full_name}</span>
                </button>
                {isSeller && (
                  <button
                    onClick={() => setShowSellerDashboard(true)}
                    className="flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-bold transition shadow-xs"
                    title="Seller Dashboard"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Seller</span>
                  </button>
                )}
                {user.role === 'admin' && (
                  <button
                    onClick={() => setShowAdminModal(true)}
                    className="flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-purple-700 text-white hover:bg-purple-800 text-xs font-bold transition shadow-xs"
                    title="Admin"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-gray-800 transition"
              >
                <User className="w-3.5 h-3.5 text-emerald-700" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Primary Tab Navigation: Sell Harvest vs Buy Inputs */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 p-1.5 bg-gray-100/80 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('sell')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                activeTab === 'sell'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Sell Your Harvest (Profit Maximizer)</span>
            </button>
            <button
              onClick={() => setActiveTab('buy')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                activeTab === 'buy'
                  ? 'bg-white text-emerald-900 shadow-sm border border-slate-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Buy Farm Inputs & Seeds</span>
            </button>
          </div>

          <div className="text-xs text-gray-500 font-medium">
            {activeTab === 'sell' ? (
              <span className="flex items-center gap-1.5 text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                <Scale className="w-3.5 h-3.5 text-emerald-700" />
                Deducting genuine transport & loading charges for True Net Profit
              </span>
            ) : (
              <span>Certified seeds, fertilizers, sprayers & equipment store</span>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. ACTIVE VIEW: TAB 1: SELL HARVEST & MAXIMIZE PROFIT
          ===================================================================== */}
      {activeTab === 'sell' && (
        <div className="space-y-6">
          {/* Farmer Input Dashboard Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base sm:text-lg font-black text-gray-900">
                  Farmer Harvest Details & Selling Parameters
                </h2>
                <p className="text-xs text-gray-500">
                  Select what you want to sell, enter your quantity, and compare nearby buyers' net payouts.
                </p>
              </div>

              {/* Expense Customizer Button */}
              <button
                type="button"
                onClick={() => setShowProfitCalculator(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition shrink-0"
              >
                <Sliders className="w-4 h-4 text-emerald-700" />
                <span>Customize Transport (₹{transportSettings.baseFare} base + ₹{transportSettings.ratePerKm}/km)</span>
              </button>
            </div>

            {/* Popular Crop Quick Chips */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                Quick Select Harvest Produce:
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {POPULAR_CROPS.map((crop) => {
                  const isSelected = sellingCrop.toLowerCase() === crop.name.toLowerCase();
                  return (
                    <button
                      key={crop.name}
                      onClick={() => {
                        setSellingCrop(crop.name);
                        setSellingCategory(crop.category);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                        isSelected
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {crop.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 pt-1">
              {/* Crop Search / Selector */}
              <div className="lg:col-span-3 space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Product / Crop Name</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={sellingCrop}
                    onChange={(e) => setSellingCrop(e.target.value)}
                    placeholder="e.g. Tomato, Onion, Cotton..."
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Crop Category</label>
                <select
                  value={sellingCategory}
                  onChange={(e) => setSellingCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 focus:bg-white focus:border-emerald-600 outline-none"
                >
                  {CROP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Quantity & Unit Toggle */}
              <div className="lg:col-span-3 space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Harvest Quantity & Unit</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    value={sellingQuantity}
                    onChange={(e) => setSellingQuantity(Math.max(1, Number(e.target.value) || 0))}
                    className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-black text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                  />
                  <div className="flex p-1 bg-gray-100 rounded-2xl border border-gray-200 shrink-0">
                    {['kg', 'quintal', 'ton'].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setSellingUnit(u)}
                        className={`px-2 py-1 rounded-xl text-[10px] font-black uppercase transition ${
                          sellingUnit === u ? 'bg-emerald-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {u === 'quintal' ? 'Qtl' : u}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quality Grade */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Quality / Grade</label>
                <select
                  value={sellingQualityGrade}
                  onChange={(e) => setSellingQualityGrade(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-800 focus:bg-white focus:border-emerald-600 outline-none"
                >
                  <option value="Grade A">Grade A (Premium)</option>
                  <option value="Grade B">Grade B (Standard)</option>
                  <option value="Grade C">Grade C (Local)</option>
                  <option value="FAQ">FAQ (Fair Average Quality)</option>
                </select>
              </div>

              {/* Min Expected Selling Price */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Min. Target (₹/kg)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={sellingExpectedPrice}
                    onChange={(e) => setSellingExpectedPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full pl-7 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold text-gray-900 focus:bg-white focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Location & Distance Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {/* Distance Radius */}
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-gray-500 font-semibold">Search Distance:</span>
                  <select
                    value={sellingRadiusFilter}
                    onChange={(e) => setSellingRadiusFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 outline-none focus:border-emerald-600"
                  >
                    <option value="5">Within 5 km</option>
                    <option value="10">Within 10 km</option>
                    <option value="25">Within 25 km</option>
                    <option value="30">Within 30 km (Nearby)</option>
                    <option value="50">Within 50 km</option>
                    <option value="all">Nationwide (All Regions)</option>
                  </select>
                </div>

                {/* Sort By Filter */}
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-gray-500 font-semibold">Rank By:</span>
                  <select
                    value={sellingSortBy}
                    onChange={(e) => setSellingSortBy(e.target.value)}
                    className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-800 outline-none focus:border-emerald-600"
                  >
                    <option value="net_profit">Highest Estimated Net Profit (Recommended)</option>
                    <option value="price">Highest Gross Buying Price</option>
                    <option value="distance">Shortest Distance (Nearest)</option>
                    <option value="gross_revenue">Highest Total Revenue</option>
                  </select>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'split' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-gray-600'
                  }`}
                >
                  Split View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('products')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'products' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-gray-600'
                  }`}
                >
                  Buyer Cards ({discoveryData.buyers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'map' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-gray-600'
                  }`}
                >
                  Map View
                </button>
              </div>
            </div>
          </div>

          {/* =================================================================
              SPOTLIGHT: BEST NET PROFIT RECOMMENDATION BANNER
              ================================================================= */}
          {discoveryData.recommendation && discoveryData.recommendation.bestBuyerName && (
            <div className="bg-gradient-to-r from-emerald-900 via-green-950 to-emerald-950 text-white rounded-3xl p-5 sm:p-6 shadow-md border border-emerald-800/60 space-y-3 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black shadow-xs shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                      AgriSphere True-Profit Engine Recommendation
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      Recommended Best Option: {discoveryData.recommendation.bestBuyerName}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-3.5 py-1.5 text-right">
                    <span className="text-[10px] text-emerald-200 block uppercase font-bold">Estimated Net Profit</span>
                    <span className="text-lg font-black text-amber-300">
                      ₹{discoveryData.recommendation.bestNetProfit?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Explanation */}
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed bg-black/20 p-3 rounded-2xl border border-white/10">
                {discoveryData.recommendation.reason}
              </p>
            </div>
          )}

          {/* Sticky Side-by-Side Comparison Floating Pill if 2+ selected */}
          {comparedBuyerIds.size >= 2 && (
            <div className="sticky top-20 z-30 bg-emerald-800 text-white p-3 px-5 rounded-2xl shadow-xl flex items-center justify-between gap-3 animate-in slide-in-from-top-2 border border-emerald-600">
              <div className="flex items-center gap-2.5 text-xs font-bold">
                <Scale className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{comparedBuyerIds.size} Buyers Selected for Comparison</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComparedBuyerIds(new Set())}
                  className="px-2.5 py-1 text-xs text-emerald-200 hover:text-white"
                >
                  Clear Selection
                </button>
                <button
                  type="button"
                  onClick={() => setShowComparisonModal(true)}
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black rounded-xl text-xs shadow-xs transition"
                >
                  View Side-by-Side Comparison →
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              MAIN CONTENT: BUYER CARDS & INTERACTIVE MAP
              ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Interactive Map */}
            {(viewMode === 'split' || viewMode === 'map') && (
              <div className={`${viewMode === 'map' ? 'lg:col-span-12' : 'lg:col-span-5'} sticky top-24`}>
                <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">Nearby Buyer & Mandi Map</span>
                      {selectedBuyerId && (
                        <button
                          type="button"
                          onClick={() => setSelectedBuyerId(null)}
                          className="text-xs text-emerald-700 font-semibold hover:underline"
                        >
                          (View All)
                        </button>
                      )}
                    </div>
                    <span className="font-semibold text-emerald-700">
                      {discoveryData.buyers.length} Verified Outposts
                    </span>
                  </div>

                  {hasCoordinates ? <LeafletMap
                    center={mapCenter}
                    zoom={activeBuyer ? 13 : 10}
                    markers={mapMarkers}
                    selectedId={selectedBuyerId}
                    onSelectMarker={(marker) => {
                      if (marker.id !== 'user-pin') {
                        setSelectedBuyerId(marker.id);
                      }
                    }}
                    height={viewMode === 'map' ? '560px' : '480px'}
                  /> : <div className="h-[480px] flex items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">{fieldsLoading || !fieldsInitialized ? 'Loading your registered field...' : 'Select a registered field to center the buyer map.'}</div>}

                  {/* Legend */}
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-slate-100 gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Your Farm
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Best Profit Pick
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Verified Buyers
                      </span>
                    </div>
                    <span>Haversine GPS Distances</span>
                  </div>
                </div>
              </div>
            )}

            {/* Right Column: Buyer Listings with Profit Breakdown */}
            {(viewMode === 'split' || viewMode === 'products') && (
              <div className={`${viewMode === 'products' ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-4`}>
                <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                  <span className="font-bold text-gray-900 text-sm">
                    Verified Crop Buyers & Traders ({discoveryData.buyers.length})
                  </span>
                  <span>
                    Calculated for: <strong className="text-gray-800">{sellingQuantity} {sellingUnit} {sellingCrop}</strong>
                  </span>
                </div>

                {loadingBuyers || (!fieldsInitialized && isAuthenticated) ? (
                  <div className="py-20 flex flex-col items-center justify-center text-emerald-800 space-y-2 bg-white rounded-3xl border border-slate-200">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-xs font-semibold text-gray-500">
                      Evaluating nearby buying rates and calculating net profits...
                    </span>
                  </div>
                ) : !hasCoordinates && !fieldsInitialized && isAuthenticated ? (
                  <div className="py-20 flex flex-col items-center justify-center text-emerald-800 space-y-2 bg-white rounded-3xl border border-slate-200">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-xs font-semibold text-gray-500">Loading your registered fields...</span>
                  </div>
                ) : !hasCoordinates ? (
                  <div className="bg-white rounded-3xl border border-amber-200 bg-amber-50/50 p-10 text-center text-amber-900 space-y-2">
                    <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
                    <h3 className="text-base font-bold">{fieldsError ? 'Unable to load registered fields' : 'No registered field selected'}</h3>
                    <p className="text-xs text-amber-800 max-w-md mx-auto leading-relaxed">
                      {fieldsError || (activeField?.id ? 'Your selected field has no valid coordinates. Update its location to continue.' : 'Register or select an agricultural field to discover verified nearby buyers and markets using its exact coordinates.')}
                    </p>
                  </div>
                ) : discoveryData.buyers.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-gray-500 space-y-3">
                    <AlertCircle className="w-12 h-12 text-gray-300 mx-auto" />
                    <h3 className="text-base font-bold text-gray-800">
                      No verified nearby listings found for your selected field.
                    </h3>
                    <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                      No verified buyers for &ldquo;{sellingCrop}&rdquo; were found within{' '}
                      {sellingRadiusFilter === 'all' ? 'this region' : `${sellingRadiusFilter} km`} of {activeField?.field_name || formattedName}. You can expand the radius or browse nationwide listings.
                    </p>
                    <div className="flex justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setSellingRadiusFilter('50')}
                        className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 shadow-xs"
                      >
                        Expand to 50 km Radius
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSellingCrop('Tomato');
                          setSellingCategory('All');
                          setSellingRadiusFilter('all');
                        }}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-200"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {discoveryData.buyers.map((b) => {
                      const isBest = b.isBestNetProfit;
                      const isChecked = comparedBuyerIds.has(b.id);
                      const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${b.latitude},${b.longitude}`;

                      return (
                        <div
                          key={b.id}
                          className={`bg-white rounded-3xl border transition-all p-5 space-y-4 shadow-xs relative ${
                            isBest
                              ? 'border-emerald-600 ring-1 ring-emerald-600'
                              : 'border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {/* Top Badges & Selection Checkbox */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {/* Compare Checkbox */}
                              <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-xl transition">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleCompareBuyer(b.id)}
                                  className="rounded text-emerald-700 focus:ring-emerald-600"
                                />
                                <span>Compare</span>
                              </label>

                              {isBest && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs">
                                  <Award className="w-3.5 h-3.5 text-emerald-700" />
                                  HIGHEST NET PROFIT
                                </span>
                              )}
                              {b.isHighestPrice && !isBest && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                                  Highest Gross Unit Price
                                </span>
                              )}
                              {b.isClosest && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                  Closest ({b.distanceKm} km)
                                </span>
                              )}
                            </div>

                            {/* Data Source Badge */}
                            <span className="text-[10px] font-semibold text-gray-500 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                              {b.data_source === 'agmarknet_live' ? 'Agmarknet Reported Mandi' : 'Verified Registered Trader'}
                            </span>
                          </div>

                          {/* Buyer Name & Location Row */}
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <h3 className="text-base sm:text-lg font-black text-gray-900 hover:text-emerald-800 transition">
                                {b.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                                  <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                  <strong>{b.distanceKm ?? '--'} km away</strong>
                                </span>
                                <span>•</span>
                                <span className="line-clamp-1">{b.address || `${b.district}, ${b.state}`}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-0.5">
                                <span className="font-semibold text-gray-700">{b.category_label || b.buyer_type}</span>
                                <span>•</span>
                                <span>Min: <strong>{b.min_quantity} kg</strong></span>
                                {b.max_quantity && <span>• Max: {b.max_quantity} kg</span>}
                              </div>
                            </div>

                            {/* Price Banner */}
                            <div className="text-left sm:text-right shrink-0 bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100">
                              <span className="text-[10px] font-bold text-gray-500 uppercase block">Buying Rate</span>
                              <div className="text-xl font-black text-emerald-900">
                                ₹{b.offered_price_per_kg}
                                <span className="text-xs font-normal text-gray-500"> / kg</span>
                              </div>
                              <div className="text-[11px] text-emerald-800 font-semibold">
                                (₹{b.offered_price_per_quintal} / qtl)
                              </div>
                            </div>
                          </div>

                          {/* FINANCIAL PROFIT CALCULATION BOX (KEY REQUIREMENT) */}
                          <div className="bg-gray-50/90 rounded-2xl p-4 border border-gray-200/80 space-y-3">
                            <div className="flex items-center justify-between text-xs font-bold text-gray-700 border-b border-gray-200/70 pb-2">
                              <span>Estimated Profit & Expense Breakdown</span>
                              <span className="text-gray-400 font-normal">
                                for {sellingQuantity} {sellingUnit} ({b.calculatedForQuantity?.quantityInKg} kg)
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              {/* 1. Gross Revenue */}
                              <div className="bg-white p-2.5 rounded-xl border border-gray-200/70">
                                <span className="text-[10px] font-bold text-gray-400 uppercase block">Gross Revenue</span>
                                <strong className="text-gray-900 text-sm">
                                  ₹{b.financials?.grossRevenue?.toLocaleString('en-IN')}
                                </strong>
                              </div>

                              {/* 2. Transport Cost */}
                              <div className="bg-white p-2.5 rounded-xl border border-gray-200/70">
                                <span className="text-[10px] font-bold text-red-600 uppercase block">Transport Cost</span>
                                <strong className="text-red-700 text-sm">
                                  -₹{b.financials?.expensesBreakdown?.transportCost?.toLocaleString('en-IN')}
                                </strong>
                                <span className="text-[9px] text-gray-400 block">{b.distanceKm} km transit</span>
                              </div>

                              {/* 3. Handling & Mandi */}
                              <div className="bg-white p-2.5 rounded-xl border border-gray-200/70">
                                <span className="text-[10px] font-bold text-red-600 uppercase block">Handling & Pack</span>
                                <strong className="text-red-700 text-sm">
                                  -₹{(
                                    (b.financials?.expensesBreakdown?.loadingCost || 0) +
                                    (b.financials?.expensesBreakdown?.packagingCost || 0) +
                                    (b.financials?.expensesBreakdown?.otherCharges || 0)
                                  ).toLocaleString('en-IN')}
                                </strong>
                                <span className="text-[9px] text-gray-400 block">Hamali + weighment</span>
                              </div>

                              {/* 4. NET PROFIT (HERO STAT) */}
                              <div className="bg-emerald-100/90 p-2.5 rounded-xl border border-emerald-300">
                                <span className="text-[10px] font-black text-emerald-900 uppercase block">
                                  Estimated Net Profit
                                </span>
                                <strong className="text-emerald-950 text-base font-black">
                                  ₹{b.financials?.netProfit?.toLocaleString('en-IN')}
                                </strong>
                                <span className="text-[10px] text-emerald-800 font-bold block">
                                  Effective: ₹{b.financials?.effectiveNetPricePerKg}/kg
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Terms & CTA Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="text-[11px] text-gray-500 space-y-0.5">
                              <div>
                                Payment: <strong className="text-gray-800">{b.payment_terms}</strong>
                              </div>
                              <div className="text-[10px] text-gray-400">
                                Updated: {new Date(b.price_updated_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 shrink-0">
                              {/* Directions */}
                              <a
                                href={directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 hover:border-emerald-600 text-gray-700 hover:text-emerald-800 text-xs font-bold transition hover:bg-gray-50"
                                title="Get Google Maps Driving Directions"
                              >
                                <Navigation className="w-3.5 h-3.5 text-emerald-700" />
                                <span className="hidden sm:inline">Directions</span>
                              </a>

                              {/* Call Buyer */}
                              {b.contact && (
                                <a
                                  href={`tel:${b.contact}`}
                                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition shadow-2xs"
                                >
                                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>Call ({b.contact})</span>
                                </a>
                              )}

                              {/* Submit Selling Enquiry */}
                              <button
                                type="button"
                                onClick={() => setEnquiryBuyer(b)}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black transition shadow-xs"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Send Enquiry</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          3. ACTIVE VIEW: TAB 2: BUY AGRICULTURAL INPUTS (PRESERVED STORE)
          ===================================================================== */}
      {activeTab === 'buy' && (
        <div className="space-y-6">
          {/* APMC Strip */}
          <div className="bg-gradient-to-r from-emerald-900 to-green-950 text-white rounded-2xl p-3 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Certified seeds, fertilizers, and farm equipment from official Karnataka seed depots and verified suppliers.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="https://www.enam.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 hover:text-white font-bold flex items-center gap-1 underline underline-offset-2"
              >
                e-NAM Portal <ExternalLink className="w-3 h-3" />
              </a>
              <button
                onClick={() => setShowSuggestShopModal(true)}
                className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-emerald-200 hover:text-white rounded-lg transition text-[11px] font-semibold flex items-center gap-1"
              >
                <Store className="w-3 h-3" /> Suggest a Shop
              </button>
            </div>
          </div>

          {/* Search & Categories Bar */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 space-y-3.5 shadow-xs">
            <div className="flex flex-col lg:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search certified seeds, fertilizers, pesticides, sprayers, farm tools..."
                  className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-xl pl-10 pr-8 py-2.5 text-xs text-[#1F2937] placeholder-slate-400 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 w-full lg:w-auto shrink-0 text-xs">
                <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                <span className="text-gray-500 font-medium">Radius:</span>
                <select
                  value={radiusFilter}
                  onChange={(e) => setRadiusFilter(e.target.value)}
                  className="px-2.5 py-2 bg-[#F8FAF6] border border-slate-200 rounded-xl font-bold text-gray-800 outline-none focus:border-emerald-600"
                >
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                  <option value="25">Within 25 km</option>
                  <option value="30">Within 30 km (Nearby)</option>
                  <option value="50">Within 50 km</option>
                  <option value="all">Nationwide (All Regions)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 w-full lg:w-auto shrink-0 text-xs">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#15803D]" />
                <span className="text-gray-500 font-medium">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2.5 py-2 bg-[#F8FAF6] border border-slate-200 rounded-xl font-bold text-gray-800 outline-none focus:border-emerald-600"
                >
                  <option value="distance">Nearest to Me</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest Listings</option>
                </select>
              </div>

              <label className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold">In Stock Only</span>
              </label>

              <button
                onClick={() => {
                  if (!isAuthenticated) openAuthModal('register', 'farmer');
                  else if (!isSeller) openAuthModal('farmer');
                  else {
                    setEditingProduct(null);
                    setShowAddProductModal(true);
                  }
                }}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-bold transition shadow-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>List Product</span>
              </button>
            </div>

            {/* Standard Categories Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition font-medium ${
                    selectedCategory === cat
                      ? 'bg-[#15803D] text-white font-bold shadow-xs'
                      : 'bg-[#F8FAF6] text-[#64748B] hover:text-[#1F2937] hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span className="font-bold text-gray-900 text-sm">
                Agricultural Input Products ({products.length})
              </span>
              <span>{radiusFilter === 'all' ? 'Nationwide' : `Within ${radiusFilter} km radius`}</span>
            </div>

            {loadingStore || (!fieldsInitialized && isAuthenticated) ? (
              <div className="py-20 flex flex-col items-center justify-center text-emerald-800 space-y-2 bg-white rounded-3xl border border-slate-200">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-semibold text-gray-500">Loading inputs store...</span>
              </div>
            ) : !hasCoordinates ? (
              <div className="bg-white rounded-3xl border border-amber-200 bg-amber-50/50 p-10 text-center text-amber-900">
                <h3 className="text-base font-bold">{fieldsError || 'Select a registered field to browse nearby products and shops.'}</h3>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-gray-500 space-y-3">
                <Package className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-gray-800">No verified nearby listings found for your selected field.</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  No verified sellers or products matched {radiusFilter === 'all' ? 'nationwide' : `within ${radiusFilter} km of ${activeField?.field_name || formattedName}`}. {radiusFilter !== 'all' && 'You can expand the radius or browse nationwide listings.'}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setRadiusFilter('all');
                  }}
                  className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((p) => {
                  const isOutOfStock = p.available_quantity <= 0;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="group bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-600 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between text-xs space-y-3"
                    >
                      <div className="space-y-2.5">
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                          <img
                            src={p.image_url || p.images?.[0] || 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80'}
                            alt={p.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          {p.distanceKm != null && (
                            <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-emerald-400" />
                              {p.distanceKm} km
                            </div>
                          )}
                          {p.is_verified_seller && (
                            <div className="absolute top-2 right-2 bg-emerald-700/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-200" />
                              Verified
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                              {p.category_name}
                            </span>
                            <div className="flex items-center gap-0.5 text-amber-500 font-bold text-[11px]">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{p.rating_avg || 5.0}</span>
                            </div>
                          </div>
                          <h3 className="font-bold text-gray-900 text-sm mt-1 group-hover:text-emerald-700 transition line-clamp-1">
                            {p.title}
                          </h3>
                        </div>

                        <p className="text-gray-500 line-clamp-2 text-[11px] leading-relaxed">{p.description}</p>
                      </div>

                      <div className="pt-2 border-t border-gray-100 space-y-2">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <span className="text-base font-black text-emerald-800">₹{p.price}</span>
                            <span className="text-[11px] text-gray-500"> / {p.unit}</span>
                          </div>
                          <span className={`text-[10px] font-semibold ${isOutOfStock ? 'text-red-600' : 'text-gray-500'}`}>
                            {isOutOfStock ? 'Out of stock' : `${p.available_quantity} ${p.unit} left`}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-gray-500 text-[11px]">
                          <span className="truncate max-w-[150px] font-medium text-gray-700">{p.seller_name}</span>
                          <span className="text-emerald-700 font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                            View Details <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          4. MODALS CONTAINER (PRESERVED STORE MODALS + NEW SELLING MODALS)
          ===================================================================== */}
      {/* Existing Input Store Modals */}
      <CartDrawer />

      <CheckoutModal
        onOrderPlaced={() => {
          loadMarketplaceData();
          setShowBuyerDashboard(true);
        }}
        onViewOrders={() => setShowBuyerDashboard(true)}
      />

      <ProductDetailModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
      />

      <AddProductModal
        isOpen={showAddProductModal}
        productToEdit={editingProduct}
        onClose={() => {
          setShowAddProductModal(false);
          setEditingProduct(null);
        }}
        onProductCreated={() => {
          loadMarketplaceData();
          setEditingProduct(null);
        }}
      />

      <SuggestShopModal
        isOpen={showSuggestShopModal}
        onClose={() => setShowSuggestShopModal(false)}
        onShopSuggested={() => loadMarketplaceData()}
      />

      <SellerDashboardModal
        isOpen={showSellerDashboard}
        onClose={() => setShowSellerDashboard(false)}
        onOpenAddProduct={() => {
          setEditingProduct(null);
          setShowAddProductModal(true);
        }}
        onEditProduct={(product) => {
          setEditingProduct(product);
          setShowAddProductModal(true);
        }}
      />

      <BuyerDashboardModal
        isOpen={showBuyerDashboard}
        onClose={() => setShowBuyerDashboard(false)}
        onOpenReview={(item, orderId) => {
          setReviewModalData({ product: item, orderId });
        }}
      />

      {reviewModalData && (
        <ReviewModal
          isOpen={Boolean(reviewModalData)}
          onClose={() => setReviewModalData(null)}
          product={reviewModalData.product}
          orderId={reviewModalData.orderId}
          onReviewSubmitted={() => loadMarketplaceData()}
        />
      )}

      {showAdminModal && (
        <AdminMarketplaceModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
        />
      )}

      {/* New Farmer Selling Profit Modals */}
      <ProfitCalculatorDrawer
        isOpen={showProfitCalculator}
        onClose={() => setShowProfitCalculator(false)}
        transportSettings={transportSettings}
        onChangeSettings={(newSettings) => setTransportSettings(newSettings)}
        onResetDefaults={() =>
          setTransportSettings({
            baseFare: 120,
            ratePerKm: 12,
            loadingPerQuintal: 15,
            packagingPerKg: 0.5,
            otherCharges: 10,
          })
        }
      />

      <BuyerComparisonModal
        isOpen={showComparisonModal}
        onClose={() => setShowComparisonModal(false)}
        buyers={comparedBuyersList.length > 0 ? comparedBuyersList : discoveryData.buyers.slice(0, 3)}
        cropName={sellingCrop}
        quantity={sellingQuantity}
        unit={sellingUnit}
        onSelectEnquiry={(buyer) => {
          setEnquiryBuyer(buyer);
        }}
      />

      <SellingEnquiryModal
        isOpen={Boolean(enquiryBuyer)}
        onClose={() => setEnquiryBuyer(null)}
        buyer={enquiryBuyer}
        cropName={sellingCrop}
        quantity={sellingQuantity}
        unit={sellingUnit}
        qualityGrade={sellingQualityGrade}
        user={user}
        onSuccess={() => {
          setSellingEnquiryCount((prev) => prev + 1);
        }}
      />

      <FarmerEnquiriesModal
        isOpen={showEnquiriesModal}
        onClose={() => setShowEnquiriesModal(false)}
        farmerId={user?.id}
        user={user}
      />
    </div>
  );
};

export default MarketplacePage;
