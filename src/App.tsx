import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  Check,
  MapPin,
  MessageCircle,
  Search,
} from 'lucide-react';
import { OperationType, db, handleFirestoreError } from './lib/firebase';
import {
  CATEGORIES,
  CartItem,
  Product,
  ProductCategory,
  ProductCondition,
  StoreSettings,
} from './types/store';
import {
  DEFAULT_STORE_SETTINGS,
  SAMPLE_PRODUCTS,
  STORE_ASSETS,
  buildWhatsAppLink,
} from './data/defaultData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { ProductCard } from './components/ProductCard';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { AboutLocationSection } from './components/AboutLocationSection';
import { AdminPanel } from './components/AdminPanel';

const CART_STORAGE_KEY = 'lg_importados_cart_v1';

function detectAdminRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    hash === '#gestao-loja' ||
    hash.startsWith('#gestao-loja/') ||
    params.get('acesso') === 'gestao-loja'
  );
}

function detectProductHash(): string | null {
  const hash = window.location.hash;
  if (hash.startsWith('#produto=')) {
    return decodeURIComponent(hash.replace('#produto=', '')).trim() || null;
  }
  return null;
}

function StorefrontApp() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(detectAdminRoute);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    detectProductHash
  );

  // Live Firestore Data
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Todos' | ProductCategory>('Todos');
  const [conditionFilter, setConditionFilter] = useState<'Todos' | ProductCondition>('Todos');

  // Cart State (persisted in localStorage)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  // Listen to hash / popstate changes for secret admin route & fullscreen product page
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(detectAdminRoute());
      setSelectedProductId(detectProductHash());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Public Firestore listeners (products active == true + store settings)
  useEffect(() => {
    const productsQuery = query(
      collection(db, 'products'),
      where('active', '==', true),
      limit(100)
    );

    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const list: Product[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        list.sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) ||
            a.name.localeCompare(b.name)
        );
        setFirestoreProducts(list);
        setProductsLoaded(true);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setStoreSettings({
            ...DEFAULT_STORE_SETTINGS,
            ...(snap.data() as Partial<StoreSettings>),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'settings/store')
    );

    return () => {
      unsubProducts();
      unsubSettings();
    };
  }, []);

  // Use Firestore catalog once populated, otherwise show the 10 initial sample products
  const catalogProducts = useMemo(() => {
    if (firestoreProducts.length > 0) return firestoreProducts;
    return SAMPLE_PRODUCTS;
  }, [firestoreProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogProducts.filter((product) => {
      if (categoryFilter !== 'Todos' && product.category !== categoryFilter) {
        return false;
      }
      if (conditionFilter !== 'Todos' && product.condition !== conditionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.specs.processor.toLowerCase().includes(q) ||
        product.specs.storage.toLowerCase().includes(q)
      );
    });
  }, [catalogProducts, searchQuery, categoryFilter, conditionFilter]);

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return catalogProducts.find((p) => p.id === selectedProductId) || null;
  }, [catalogProducts, selectedProductId]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCategory = catalogProducts.filter(
      (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category
    );
    const others = catalogProducts.filter(
      (p) => p.id !== selectedProduct.id && p.category !== selectedProduct.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [catalogProducts, selectedProduct]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  // Handlers
  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    window.history.pushState(null, '', `#produto=${encodeURIComponent(product.id)}`);
  };

  const handleBackToCatalog = () => {
    setSelectedProductId(null);
    window.history.pushState(null, '', '#catalogo');
    setTimeout(() => {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  const handleNavigateSection = (sectionId: string) => {
    setSelectedProductId(null);
    window.history.pushState(null, '', `#${sectionId}`);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 20);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: Math.min(20, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setAddedToast(product.name);
    setTimeout(() => {
      setAddedToast((current) => (current === product.name ? null : current));
    }, 2600);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleExitAdmin = () => {
    setIsAdminRoute(false);
    const cleanUrl = window.location.pathname;
    window.history.replaceState(null, '', cleanUrl);
  };

  // Render Private Admin Area ONLY when secret route is active
  if (isAdminRoute) {
    return <AdminPanel onExitAdmin={handleExitAdmin} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={handleNavigateSection}
        isProductPage={Boolean(selectedProduct)}
        onBackToCatalog={handleBackToCatalog}
      />

      {/* Fullscreen Product Detail View OR Public Storefront */}
      {selectedProduct ? (
        <ProductDetailPage
          product={selectedProduct}
          relatedProducts={relatedProducts}
          whatsapp={storeSettings.whatsapp}
          onBack={handleBackToCatalog}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
        />
      ) : (
        <main className="flex-1">
          {/* HERO SECTION */}
          <section
            id="inicio"
            className="bg-[#0A2540] text-white border-b border-slate-800"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Column: Value Proposition & CTAs */}
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                    Porto Nacional - TO · Centro
                  </p>
                  <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-balance">
                    iPhones, Eletrônicos e Acessórios Originais
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                    Referência na região com mais de 2.000 iPhones entregues. Trabalhamos com aparelhos novos e seminovos selecionados, notebooks, computadores e acessórios originais X-One e Eskilo.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigateSection('catalogo')}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0A2540] text-sm font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <span>Explorar Catálogo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={buildWhatsAppLink(
                        storeSettings.whatsapp,
                        'Olá! Vim pelo site da LG Importados e gostaria de atendimento.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-500 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Falar no WhatsApp</span>
                    </a>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-300" />
                      <span>{storeSettings.address}</span>
                    </span>
                  </div>
                </div>

                {/* Right Column: Real Store Facade Photo */}
                <div className="lg:col-span-6">
                  <div className="h-full min-h-[340px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-white/15 bg-[#071A2E] shadow-2xl">
                    <img
                      src={STORE_ASSETS.facade}
                      alt="Fachada real da loja LG Importados em Porto Nacional - TO"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Proof Strip Below Hero */}
            <div className="bg-[#071A2E] border-t border-white/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <p className="font-display text-2xl font-extrabold text-white tabular-nums">
                    +2.000
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    iPhones entregues na região
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    Novos & Seminovos
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Revisados com garantia real
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    X-One & Eskilo
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Revendedor autorizado oficial
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    Loja Física
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Centro de Porto Nacional - TO
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CATALOG SECTION */}
          <section id="catalogo" className="py-16 lg:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] uppercase">
                    Catálogo de Produtos
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    Disponíveis na Loja
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                    Sem pagamento online: adicione itens ao carrinho ou fale direto no WhatsApp com nossos consultores para confirmar reserva e formas de pagamento.
                  </p>
                </div>

                <p className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
                </p>
              </div>

              {/* Filter Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Search Input */}
                  <div className="lg:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por modelo, marca, processador ou memória..."
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0A2540]"
                    />
                  </div>

                  {/* Category Segmented Filter */}
                  <div className="lg:col-span-7 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                      {(['Todos', ...CATEGORIES] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(cat)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            categoryFilter === cat
                              ? 'bg-white text-[#0A2540] shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Condition Filter */}
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                      {(['Todos', 'Novo', 'Seminovo'] as const).map((cond) => (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => setConditionFilter(cond)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            conditionFilter === cond
                              ? 'bg-[#0A2540] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cond}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Grid */}
              {!productsLoaded && firestoreProducts.length === 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {SAMPLE_PRODUCTS.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      whatsapp={storeSettings.whatsapp}
                      onSelectProduct={handleSelectProduct}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                    />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                  <p className="font-display text-lg font-bold text-slate-900">
                    Nenhum produto encontrado com esses filtros
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Tente limpar a busca ou selecionar outra categoria.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('Todos');
                      setConditionFilter('Todos');
                    }}
                    className="mt-4 px-4 py-2 bg-[#0A2540] text-white text-xs font-semibold rounded-lg hover:bg-[#071A2E] cursor-pointer"
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      whatsapp={storeSettings.whatsapp}
                      onSelectProduct={handleSelectProduct}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ABOUT & LOCATION SECTION */}
          <AboutLocationSection settings={storeSettings} />
        </main>
      )}

      {/* PUBLIC FOOTER (Zero admin links or mentions!) */}
      <footer className="bg-[#071A2E] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <BrandLogo variant="light" />
              <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
                Celulares, eletrônicos, informática e acessórios originais X-One e Eskilo em Porto Nacional - TO.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Navegação
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('inicio')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Início
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('catalogo')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Catálogo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('sobre')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Sobre
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('localizacao')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Localização
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Atendimento
              </h3>
              <p className="mt-3 text-sm text-slate-300">{storeSettings.address}</p>
              <p className="mt-1.5 text-sm text-slate-400">{storeSettings.hours}</p>
              <a
                href={buildWhatsAppLink(
                  storeSettings.whatsapp,
                  'Olá! Vim pelo site da LG Importados e gostaria de atendimento.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-semibold text-sky-300 hover:text-sky-200"
              >
                WhatsApp: {storeSettings.whatsapp}
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {storeSettings.companyName}. Todos os direitos reservados.
            </p>
            <p>Porto Nacional — Tocantins</p>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        whatsapp={storeSettings.whatsapp}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Non-intrusive Add-to-Cart Toast */}
      {addedToast && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#0A2540] text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-3 max-w-sm">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <p className="text-xs font-medium truncate">
            <strong>{addedToast}</strong> adicionado ao carrinho.
          </p>
          <button
            type="button"
            onClick={() => {
              setAddedToast(null);
              setCartOpen(true);
            }}
            className="text-xs font-bold text-sky-300 hover:text-sky-200 whitespace-nowrap cursor-pointer"
          >
            Abrir
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
