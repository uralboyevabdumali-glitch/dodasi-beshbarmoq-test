import { useEffect, useState, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Phone,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  UtensilsCrossed,
  Check,
  X,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchPublicMenuBySlug } from '../../services/menuService';
import { submitPublicOrder } from '../../services/orderService';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { TRANSLATIONS, getLocalizedField } from '../../lib/i18n';
import { formatCurrency } from '../../utils/formatters';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import EmptyState from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

export default function PublicMenuPage() {
  const { restaurantSlug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    tableNumber,
    setTableNumber,
    items: cartItems,
    totalItems,
    totalAmount,
    initCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState('uz');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [modalQty, setModalQty] = useState(1);

  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const tableFromUrl = searchParams.get('table') || '';

  useEffect(() => {
    initCart(restaurantSlug, tableFromUrl);
  }, [restaurantSlug, tableFromUrl, initCart]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchPublicMenuBySlug(restaurantSlug)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError('Restaurant not found');
        } else {
          setData(res);
          setLang(res.restaurant.default_language || 'uz');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load menu');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [restaurantSlug]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.uz;
  const restaurant = data?.restaurant;
  const categories = data?.categories || [];
  const menuItems = data?.items || [];

  const allowOrders = useMemo(() => {
    if (!restaurant) return false;
    const plan = restaurant.subscriptions?.[0]?.subscription_plans || restaurant.subscriptions?.subscription_plans;
    return plan ? plan.allow_orders !== false : true;
  }, [restaurant]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (activeCategory !== 'all' && item.category_id !== activeCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const name = getLocalizedField(item, 'name', lang).toLowerCase();
        const desc = getLocalizedField(item, 'description', lang).toLowerCase();
        return name.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [menuItems, activeCategory, search, lang]);

  const openItemModal = (item) => {
    setSelectedItem(item);
    setSelectedExtras([]);
    setModalQty(1);
  };

  const toggleExtra = (extra) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id)
        ? prev.filter((e) => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const handleAddToCart = () => {
    if (!selectedItem || !selectedItem.is_available) return;
    addItem(selectedItem, modalQty, selectedExtras);
    toast(`${getLocalizedField(selectedItem, 'name', lang)} added`, 'success');
    setSelectedItem(null);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      return toast('Please enter your name', 'error');
    }
    if (cartItems.length === 0) return;

    setSubmittingOrder(true);
    try {
      const result = await submitPublicOrder({
        restaurantSlug,
        tableNumber,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        notes: notes.trim(),
        items: cartItems,
      });
      clearCart();
      setCartOpen(false);
      toast(t.orderPlacedTitle, 'success');
      navigate(`/menu/${restaurantSlug}/order/${result.order_id}`);
    } catch (err) {
      toast(err.message || 'Failed to place order', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0B09] p-4">
        <div className="max-w-4xl mx-auto space-y-5">
          <Skeleton className="h-60 w-full rounded-3xl bg-white/10" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-full bg-white/10" />
            <Skeleton className="h-10 w-28 rounded-full bg-white/10" />
            <Skeleton className="h-10 w-24 rounded-full bg-white/10" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Skeleton className="h-52 rounded-3xl bg-white/10" />
            <Skeleton className="h-52 rounded-3xl bg-white/10" />
            <Skeleton className="h-52 rounded-3xl bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-[#0E0B09] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 p-6 text-white">
          <EmptyState
            icon={UtensilsCrossed}
            title={error || 'Menu unavailable'}
            description="This restaurant menu could not be loaded or is currently inactive."
          />
        </div>
      </div>
    );
  }

  const availableLangs = restaurant.languages?.length ? restaurant.languages : ['uz', 'ru', 'en'];

  return (
    <div className="relative min-h-screen bg-[#0E0B09] text-white pb-32 overflow-x-hidden">
      {/* Ambient Glowing Gradient Orbs for True Glassmorphism */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-amber-500/20 blur-[130px]" />
        <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-orange-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-yellow-500/10 blur-[120px]" />
      </div>

      {/* Hero Section */}
      <div className="relative z-10">
        <div className="relative h-56 sm:h-72 w-full overflow-hidden">
          {restaurant.cover_url ? (
            <img
              src={restaurant.cover_url}
              alt={restaurant.name}
              className="w-full h-full object-cover opacity-55 scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#2B1F16] via-[#140F0B] to-[#0E0B09]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0B09] via-[#0E0B09]/50 to-black/30" />

          {/* Floating Glass Top Bar */}
          <div className="absolute top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between z-10">
            {tableNumber ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-2xl border border-white/20 px-4 py-1.5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
                <span className="h-2 w-2 rounded-full bg-[#F5B942] shadow-[0_0_10px_#F5B942] animate-pulse" />
                {t.tableBadge} {tableNumber}
              </div>
            ) : (
              <div />
            )}

            <div className="inline-flex items-center rounded-full bg-white/10 backdrop-blur-2xl border border-white/20 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
              {availableLangs.map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase transition-all ${
                    lang === code
                      ? 'bg-gradient-to-r from-[#F5B942] to-[#D98A2B] text-[#140F0B] shadow-[0_0_14px_rgba(245,185,66,0.45)]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Frosted Glass Identity Card */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-20 relative z-10">
          <div className="rounded-3xl bg-white/[0.07] backdrop-blur-2xl border border-white/15 p-5 sm:p-6 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {restaurant.logo_url ? (
                <img
                  src={restaurant.logo_url}
                  alt={restaurant.name}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover ring-2 ring-[#F5B942]/50 shadow-xl shrink-0"
                />
              ) : (
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-[#F5B942] to-[#C87A19] text-[#140F0B] flex items-center justify-center font-display font-extrabold text-2xl shrink-0 shadow-xl">
                  {restaurant.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F8CC6B] mb-1">
                  <Sparkles className="h-3 w-3" />
                  Haqiqiy ta&apos;m avlodlardan
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {restaurant.name}
                </h1>
                {restaurant.description && (
                  <p className="mt-1.5 text-xs sm:text-sm text-white/70 leading-relaxed">
                    {restaurant.description}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs text-white/80">
              {restaurant.opening_hours && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#F5B942]" />
                  {restaurant.opening_hours}
                </span>
              )}
              {restaurant.address && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#F5B942]" />
                  {restaurant.address}
                </span>
              )}
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B942]/15 border border-[#F5B942]/35 px-3 py-1.5 text-[#F8CC6B] hover:bg-[#F5B942]/25 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {restaurant.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Glassmorphic Search & Category Dock */}
      <div className="sticky top-0 z-20 mt-4 bg-[#0E0B09]/75 backdrop-blur-2xl border-y border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-white/50 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-2xl border border-white/15 bg-white/[0.07] backdrop-blur-xl pl-11 pr-10 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#F5B942]/40 focus:border-[#F5B942]/60 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategory === 'all'
                  ? 'bg-gradient-to-r from-[#F5B942] to-[#D98A2B] text-[#140F0B] shadow-[0_0_20px_rgba(245,185,66,0.35)]'
                  : 'bg-white/[0.07] text-white/75 border border-white/10 hover:bg-white/[0.12] hover:text-white'
              }`}
            >
              {t.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? 'bg-gradient-to-r from-[#F5B942] to-[#D98A2B] text-[#140F0B] shadow-[0_0_20px_rgba(245,185,66,0.35)]'
                    : 'bg-white/[0.07] text-white/75 border border-white/10 hover:bg-white/[0.12] hover:text-white'
                }`}
              >
                {getLocalizedField(cat, 'name', lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Glassmorphic Dish Grid (Default: Photo + Name + Price ONLY) */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-8 text-center">
            <p className="text-sm font-semibold text-white">{t.noResults}</p>
            <p className="text-xs text-white/60 mt-1">{t.noResultsDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
            {filteredItems.map((item) => {
              const name = getLocalizedField(item, 'name', lang);
              return (
                <motion.div
                  key={item.id}
                  layout
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openItemModal(item)}
                  className={`group cursor-pointer rounded-3xl bg-white/[0.07] hover:bg-white/[0.12] backdrop-blur-2xl border border-white/15 hover:border-[#F5B942]/50 overflow-hidden shadow-[0_10px_32px_rgba(0,0,0,0.35)] transition-all flex flex-col ${
                    !item.is_available ? 'opacity-55' : ''
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full bg-black/30 overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/30">
                        <UtensilsCrossed className="h-8 w-8" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                    {item.is_popular && (
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md border border-[#F5B942]/45 text-[#F8CC6B] px-2.5 py-1 text-[10px] font-semibold tracking-wide">
                        <Sparkles className="h-2.5 w-2.5" />
                        {t.popular}
                      </span>
                    )}

                    {!item.is_available && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-red-600/90 text-white px-2.5 py-0.5 text-[10px] font-semibold">
                        {t.unavailable}
                      </span>
                    )}
                  </div>

                  {/* Minimal Card Body: Name & Price ONLY */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                    <h3 className="font-display font-semibold text-sm sm:text-[15px] text-white group-hover:text-[#F8CC6B] transition-colors line-clamp-2 leading-snug">
                      {name}
                    </h3>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-[#F8CC6B]">
                        {formatCurrency(item.price, restaurant.currency)}
                      </span>
                      {allowOrders && item.is_available && (
                        <span className="h-8 w-8 rounded-full bg-white/10 border border-white/15 group-hover:bg-gradient-to-r group-hover:from-[#F5B942] group-hover:to-[#D98A2B] group-hover:text-[#140F0B] group-hover:border-transparent text-white flex items-center justify-center transition-all shrink-0">
                          <Plus className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Glass Cart Bar */}
      <AnimatePresence>
        {allowOrders && totalItems > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-4 right-4 z-30 max-w-4xl mx-auto"
          >
            <button
              onClick={() => setCartOpen(true)}
              className="w-full bg-white/15 hover:bg-white/20 backdrop-blur-2xl text-white rounded-2xl px-5 py-3.5 shadow-[0_16px_48px_rgba(0,0,0,0.55)] border border-white/25 flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-xl bg-gradient-to-r from-[#F5B942] to-[#D98A2B] text-[#140F0B] flex items-center justify-center text-xs font-extrabold shadow-[0_0_14px_rgba(245,185,66,0.4)]">
                  {totalItems}
                </span>
                <span className="text-sm font-semibold">{t.viewOrder}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#F8CC6B]">
                  {formatCurrency(totalAmount, restaurant.currency)}
                </span>
                <ChevronRight className="h-4 w-4 text-white/70" />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Food Detail Modal (Full Info Revealed On Click) */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        maxWidth="max-w-md"
      >
        {selectedItem && (
          <div className="space-y-4 text-gray-900">
            {selectedItem.image_url && (
              <div className="relative rounded-2xl overflow-hidden bg-gray-100">
                <img
                  src={selectedItem.image_url}
                  alt={getLocalizedField(selectedItem, 'name', lang)}
                  className="w-full h-56 object-cover"
                />
                {selectedItem.is_popular && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md text-[#F8CC6B] px-3 py-1 text-xs font-semibold">
                    <Sparkles className="h-3 w-3" />
                    {t.popular}
                  </span>
                )}
              </div>
            )}

            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-bold text-gray-900">
                  {getLocalizedField(selectedItem, 'name', lang)}
                </h3>
                <span className="text-base font-extrabold text-amber-700 shrink-0">
                  {formatCurrency(selectedItem.price, restaurant.currency)}
                </span>
              </div>

              {getLocalizedField(selectedItem, 'description', lang) && (
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  {getLocalizedField(selectedItem, 'description', lang)}
                </p>
              )}

              {selectedItem.prep_time_minutes > 0 && (
                <p className="text-xs text-gray-500 mt-2.5 inline-flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  ~{selectedItem.prep_time_minutes} {t.prepTime}
                </p>
              )}
            </div>

            {selectedItem.menu_item_extras?.filter((e) => e.is_available).length > 0 && (
              <div className="pt-3 border-t border-gray-100">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                  {t.addExtras}
                </h4>
                <div className="space-y-2">
                  {selectedItem.menu_item_extras
                    .filter((e) => e.is_available)
                    .map((extra) => {
                      const checked = selectedExtras.some((e) => e.id === extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => toggleExtra(extra)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                            checked
                              ? 'border-gray-900 bg-gray-50'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`h-4 w-4 rounded flex items-center justify-center border ${
                                checked
                                  ? 'bg-gray-900 border-gray-900 text-white'
                                  : 'border-gray-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span className="font-medium text-gray-900">
                              {getLocalizedField(extra, 'name', lang)}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-amber-700">
                            +{formatCurrency(extra.price, restaurant.currency)}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {allowOrders && (
              <div className="pt-3 border-t border-gray-100 flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-1">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-gray-900 hover:bg-white transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{modalQty}</span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-gray-900 hover:bg-white transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  disabled={!selectedItem.is_available}
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#140F0B] hover:bg-black rounded-xl"
                >
                  {selectedItem.is_available ? (
                    <>
                      <span>{t.addToOrder}</span>
                      <span>
                        •{' '}
                        {formatCurrency(
                          (Number(selectedItem.price) +
                            selectedExtras.reduce((s, e) => s + Number(e.price || 0), 0)) *
                            modalQty,
                          restaurant.currency
                        )}
                      </span>
                    </>
                  ) : (
                    t.unavailable
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Cart & Checkout Modal */}
      <Modal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={t.yourOrder}
        subtitle={tableNumber ? `${t.tableBadge} ${tableNumber}` : restaurant.name}
        maxWidth="max-w-lg"
      >
        {cartItems.length === 0 ? (
          <EmptyState icon={ShoppingBag} title={t.emptyCart} description={t.emptyCartDesc} />
        ) : (
          <form onSubmit={handleCheckout} className="space-y-5 text-gray-900">
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-3 py-2.5 border-b border-gray-100 last:border-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {getLocalizedField(item.menuItem, 'name', lang)}
                    </p>
                    {item.selectedExtras?.length > 0 && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        + {item.selectedExtras.map((e) => getLocalizedField(e, 'name', lang)).join(', ')}
                      </p>
                    )}
                    <p className="text-xs font-bold text-amber-700 mt-1">
                      {formatCurrency(item.unitPrice * item.quantity, restaurant.currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, -1)}
                      className="h-7 w-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, 1)}
                      className="h-7 w-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="h-7 w-7 rounded-lg text-gray-400 hover:text-red-600 flex items-center justify-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2 border-t border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t.customerName}
                  placeholder={t.customerNamePlaceholder}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
                <Input
                  label={t.tableNumber}
                  placeholder="e.g. 5"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                />
              </div>
              <Input
                label={t.customerPhone}
                placeholder={t.customerPhonePlaceholder}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
              <Input
                label={t.orderNotes}
                placeholder={t.orderNotesPlaceholder}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-200 p-3.5 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">{t.total}</span>
              <span className="text-lg font-extrabold text-gray-900">
                {formatCurrency(totalAmount, restaurant.currency)}
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submittingOrder}
              className="w-full bg-[#140F0B] hover:bg-black rounded-xl"
            >
              {submittingOrder ? t.placingOrder : t.placeOrder}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}