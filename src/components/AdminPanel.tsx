import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Package,
  Plus,
  Search,
  ShieldAlert,
  Star,
  Store,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  BOOTSTRAP_DEV_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  AccessControlState,
  AdminUser,
  FIELD_LIMITS,
  Product,
  STOCK_STATUSES,
  StockStatus,
  StoreSettings,
} from '../types/store';
import {
  DEFAULT_STORE_SETTINGS,
  SAMPLE_PRODUCTS,
  formatBRL,
} from '../data/defaultData';
import { BrandLogo } from './BrandLogo';
import { ProductImage } from './ProductImage';
import { AdminProductModal } from './AdminProductModal';

interface AdminPanelProps {
  onExitAdmin: () => void;
}

type AdminTab = 'produtos' | 'loja' | 'acessos';

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingRole, setCheckingRole] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isBootstrapActive, setIsBootstrapActive] = useState(false);
  const [accessState, setAccessState] = useState<AccessControlState | null>(null);

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');
  const [products, setProducts] = useState<Product[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [storeForm, setStoreForm] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  // Product management UI
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seedingSamples, setSeedingSamples] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Store settings UI
  const [savingStore, setSavingStore] = useState(false);
  const [storeFeedback, setStoreFeedback] = useState('');

  // Access management UI
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'owner' | 'admin'>('owner');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [accessFeedback, setAccessFeedback] = useState('');
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Ownership transfer state
  const [selectedTransferUid, setSelectedTransferUid] = useState('');
  const [transferConfirmText, setTransferConfirmText] = useState('');
  const [transferring, setTransferring] = useState(false);
  const [transferCompletedMsg, setTransferCompletedMsg] = useState('');

  // 1. Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // 2. Role & Bootstrap verification
  const verifyUserAuthorization = async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAuthorized(false);
      setIsBootstrapActive(false);
      setCheckingRole(false);
      return;
    }

    if (!currentUser.emailVerified) {
      setIsAuthorized(false);
      setIsBootstrapActive(false);
      setCheckingRole(false);
      return;
    }

    setCheckingRole(true);
    try {
      let activeAdminDoc = false;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        if (adminSnap.exists()) {
          const data = adminSnap.data() as AdminUser;
          activeAdminDoc = data.active === true;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `admins/${currentUser.uid}`);
      }

      let bootstrapAllowed = false;
      if (currentUser.email === BOOTSTRAP_DEV_EMAIL) {
        try {
          const accessSnap = await getDoc(doc(db, 'settings', 'access'));
          if (!accessSnap.exists()) {
            bootstrapAllowed = true;
            setAccessState(null);
          } else {
            const state = accessSnap.data() as AccessControlState;
            setAccessState(state);
            bootstrapAllowed = state.bootstrapRevoked !== true;
          }
        } catch {
          // If permission-denied occurs here, bootstrap was revoked and user is not in /admins
          bootstrapAllowed = false;
        }
      }

      setIsBootstrapActive(bootstrapAllowed);
      setIsAuthorized(activeAdminDoc || bootstrapAllowed);
    } finally {
      setCheckingRole(false);
    }
  };

  useEffect(() => {
    if (!authReady) return;
    verifyUserAuthorization(user);
  }, [authReady, user]);

  // 3. Real-time Firestore subscriptions (only when verified admin!)
  useEffect(() => {
    if (!authReady || !user || !isAuthorized) return;

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), limit(100)),
      (snap) => {
        const items: Product[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
        setProducts(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const unsubStore = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setStoreForm({
            ...DEFAULT_STORE_SETTINGS,
            ...(snap.data() as Partial<StoreSettings>),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'settings/store')
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(50)),
      (snap) => {
        const list: AdminUser[] = snap.docs.map((d) => ({
          ...(d.data() as AdminUser),
          uid: d.id,
        }));
        setAdmins(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    const unsubAccess = onSnapshot(
      doc(db, 'settings', 'access'),
      (snap) => {
        if (snap.exists()) {
          setAccessState(snap.data() as AccessControlState);
        }
      },
      () => {
        // Ignore if revoked right during transfer
      }
    );

    return () => {
      unsubProducts();
      unsubStore();
      unsubAdmins();
      unsubAccess();
    };
  }, [authReady, user, isAuthorized]);

  const ownerCandidates = useMemo(
    () =>
      admins.filter(
        (a) =>
          a.active &&
          a.role === 'owner' &&
          a.uid !== user?.uid &&
          a.email !== BOOTSTRAP_DEV_EMAIL
      ),
    [admins, user?.uid]
  );

  useEffect(() => {
    if (ownerCandidates.length > 0 && !selectedTransferUid) {
      setSelectedTransferUid(ownerCandidates[0].uid);
    }
  }, [ownerCandidates, selectedTransferUid]);

  // --- Auth Handlers ---
  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Não foi possível entrar com o Google.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch {
      setAuthError(
        'E-mail ou senha inválidos, ou provedor E-mail/Senha não habilitado no Firebase Console.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(uid);
      setTimeout(() => setCopiedUid(null), 2200);
    } catch {
      setCopiedUid(null);
    }
  };

  // --- Product Handlers ---
  const handleImportSampleProducts = async () => {
    setSeedingSamples(true);
    try {
      const batch = writeBatch(db);
      for (const sample of SAMPLE_PRODUCTS) {
        const ref = doc(db, 'products', sample.id);
        batch.set(ref, {
          name: sample.name,
          brand: sample.brand,
          category: sample.category,
          condition: sample.condition,
          price: sample.price,
          stockStatus: sample.stockStatus,
          featured: sample.featured,
          active: sample.active,
          imageUrl: sample.imageUrl,
          description: sample.description,
          specs: sample.specs,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSeedingSamples(false);
    }
  };

  const handleSaveProduct = async (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    setSavingProduct(true);
    try {
      if (existingId) {
        await updateDoc(doc(db, 'products', existingId), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        const slug = data.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 48);
        const newId = `${slug || 'produto'}-${Date.now().toString(36)}`;
        await setDoc(doc(db, 'products', newId), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setShowProductModal(false);
      setEditingProduct(null);
    } catch (err) {
      handleFirestoreError(
        err,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `products/${existingId}` : 'products'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickUpdateProduct = async (
    productId: string,
    patch: Partial<Pick<Product, 'featured' | 'active' | 'stockStatus'>>
  ) => {
    try {
      await updateDoc(doc(db, 'products', productId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  // --- Store Settings Handler ---
  const handleSaveStoreSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    setStoreFeedback('');
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        companyName: storeForm.companyName.trim().slice(0, FIELD_LIMITS.store.companyNameMax),
        ownerName: storeForm.ownerName.trim().slice(0, FIELD_LIMITS.store.ownerNameMax),
        whatsapp: storeForm.whatsapp.trim().slice(0, FIELD_LIMITS.store.whatsappMax),
        landline: storeForm.landline.trim().slice(0, FIELD_LIMITS.store.landlineMax),
        instagram: storeForm.instagram.trim().slice(0, FIELD_LIMITS.store.instagramMax),
        address: storeForm.address.trim().slice(0, FIELD_LIMITS.store.addressMax),
        hours: storeForm.hours.trim().slice(0, FIELD_LIMITS.store.hoursMax),
        aboutText: storeForm.aboutText.trim().slice(0, FIELD_LIMITS.store.aboutTextMax),
        updatedAt: serverTimestamp(),
      });
      setStoreFeedback('Dados da loja atualizados em tempo real.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/store');
    } finally {
      setSavingStore(false);
    }
  };

  // --- Access Management Handlers ---
  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAccessFeedback('');
    const uid = newAdminUid.trim();
    if (!FIELD_LIMITS.admin.idPattern.test(uid)) {
      setAccessFeedback('UID inválido. Copie exatamente o UID exibido na tela do usuário.');
      return;
    }
    if (!newAdminEmail.trim() || !newAdminName.trim()) {
      setAccessFeedback('Preencha o e-mail e o nome do lojista.');
      return;
    }

    setSavingAdmin(true);
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: newAdminEmail.trim().slice(0, FIELD_LIMITS.admin.emailMax),
        name: newAdminName.trim().slice(0, FIELD_LIMITS.admin.nameMax),
        role: newAdminRole,
        active: true,
        addedBy: user?.uid || 'system',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setAccessFeedback('Acesso autorizado com sucesso.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `admins/${uid}`);
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (adminUid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', adminUid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${adminUid}`);
    }
  };

  const handleTransferOwnership = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !selectedTransferUid || transferConfirmText.trim().toUpperCase() !== 'TRANSFERIR') {
      return;
    }
    setTransferring(true);
    try {
      const batch = writeBatch(db);
      const targetOwner = admins.find((a) => a.uid === selectedTransferUid);
      if (targetOwner) {
        batch.update(doc(db, 'admins', selectedTransferUid), {
          role: 'owner',
          active: true,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'access'), {
        bootstrapRevoked: true,
        ownerUid: selectedTransferUid,
        updatedAt: serverTimestamp(),
      });
      const devAdminDocExists = admins.some((a) => a.uid === user.uid);
      if (devAdminDocExists) {
        batch.delete(doc(db, 'admins', user.uid));
      }
      await batch.commit();
      setTransferCompletedMsg(
        'Propriedade transferida com sucesso e acesso do desenvolvedor revogado definitivamente.'
      );
      await signOut(auth);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/access');
    } finally {
      setTransferring(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  // --- Screen 1: Loading ---
  if (!authReady || (user && checkingRole)) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-sm w-full text-center">
          <div className="w-8 h-8 border-2 border-[#0A2540] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm font-medium text-slate-700">
            Verificando credenciais da loja...
          </p>
        </div>
      </div>
    );
  }

  // --- Screen 2: Login (No Public Sign-Up!) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo variant="dark" />
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ir à loja</span>
            </button>
          </div>

          <div className="mt-6">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Gestão da Loja
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Área privada restrita a proprietários e administradores autorizados.
            </p>
          </div>

          {transferCompletedMsg && (
            <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
              {transferCompletedMsg}
            </div>
          )}

          {/* Google Sign-In */}
          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleLogin}
            className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Entrar com Google</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">ou e-mail autorizado</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="contato@lgimportados.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full px-4 py-3 bg-[#0A2540] text-white text-sm font-semibold rounded-xl hover:bg-[#071A2E] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {authBusy ? 'Entrando...' : 'Entrar com E-mail e Senha'}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-slate-500 leading-relaxed">
            Para login por E-mail/Senha, a conta deve ser criada pelo administrador no Firebase Console (Authentication) com provedor E-mail/Senha habilitado. Não há cadastro público disponível.
          </p>
        </div>
      </div>
    );
  }

  // --- Screen 3: Unverified Email Gate ---
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h1 className="font-display text-xl font-bold text-slate-900">
            Confirme seu e-mail
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Por segurança, apenas contas com e-mail verificado podem acessar o painel administrativo.
          </p>
          <p className="mt-2 text-xs font-mono text-slate-700 bg-slate-100 px-3 py-2 rounded-lg">
            {user.email}
          </p>

          {verificationSent && (
            <p className="mt-3 text-xs font-medium text-emerald-700">
              Link de verificação enviado. Confira sua caixa de entrada e clique em "Já verifiquei".
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={async () => {
                await sendEmailVerification(user);
                setVerificationSent(true);
              }}
              className="w-full py-2.5 px-4 bg-[#0A2540] text-white text-sm font-semibold rounded-lg hover:bg-[#071A2E] cursor-pointer"
            >
              Enviar e-mail de verificação
            </button>
            <button
              type="button"
              onClick={async () => {
                await user.reload();
                await verifyUserAuthorization(auth.currentUser);
              }}
              className="w-full py-2.5 px-4 border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Já verifiquei, atualizar
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Sair desta conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Screen 4: Unauthorized Account (With Copy UID Button) ---
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 text-amber-700">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="font-display text-xl font-bold text-slate-900">
              Conta ainda não autorizada
            </h1>
          </div>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Você entrou com <strong>{user.email}</strong>, mas este usuário ainda não foi incluído na lista de lojistas autorizados. Copie seu <strong>UID</strong> abaixo e envie ao proprietário ou desenvolvedor para liberar seu acesso.
          </p>

          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-semibold text-slate-500">Seu UID do Firebase</p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <code className="font-mono text-xs sm:text-sm font-semibold text-slate-900 break-all">
                {user.uid}
              </code>
              <button
                type="button"
                onClick={() => handleCopyUid(user.uid)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2540] text-white text-xs font-semibold rounded-lg hover:bg-[#071A2E] shrink-0 cursor-pointer"
              >
                {copiedUid === user.uid ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar UID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Voltar ao site público
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Trocar de conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Screen 5: Full Admin Dashboard ---
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#0A2540] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" />
            <span className="hidden sm:inline-block text-xs text-slate-300 border-l border-slate-700 pl-4">
              Painel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-block text-xs text-slate-300 truncate max-w-[220px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Ver Loja Pública
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('produtos')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'produtos'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Produtos ({products.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('loja')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'loja'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Dados da Loja</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('acessos')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'acessos'
                  ? 'bg-[#0A2540] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Acessos</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PRODUTOS */}
        {activeTab === 'produtos' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Buscar produto no banco de dados..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={seedingSamples}
                  onClick={handleImportSampleProducts}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white text-slate-800 text-sm font-semibold rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Database className="w-4 h-4 text-[#1D4ED8]" />
                  <span>
                    {seedingSamples
                      ? 'Importando...'
                      : 'Importar 10 Produtos de Exemplo'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A2540] text-white text-sm font-semibold rounded-xl hover:bg-[#071A2E] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Produto</span>
                </button>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <Package className="w-10 h-10 text-slate-400 mx-auto" />
                <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                  Nenhum produto salvo no banco ainda
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                  Clique em <strong>Importar 10 Produtos de Exemplo</strong> acima para popular o catálogo inicial no Firestore em tempo real, ou cadastre um produto do zero.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-3.5 px-4">Produto</th>
                        <th className="py-3.5 px-4">Categoria / Condição</th>
                        <th className="py-3.5 px-4 text-right">Preço</th>
                        <th className="py-3.5 px-4">Estoque</th>
                        <th className="py-3.5 px-4 text-center">Visibilidade</th>
                        <th className="py-3.5 px-4 text-center">Destaque</th>
                        <th className="py-3.5 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredProducts.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                                <ProductImage
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 truncate max-w-[230px]">
                                  {item.name}
                                </p>
                                <p className="text-xs text-slate-500">{item.brand}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {item.category} · {item.condition}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatBRL(item.price)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={item.stockStatus}
                              onChange={(e) =>
                                handleQuickUpdateProduct(item.id, {
                                  stockStatus: e.target.value as StockStatus,
                                })
                              }
                              className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0A2540]"
                            >
                              {STOCK_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickUpdateProduct(item.id, {
                                  active: !item.active,
                                })
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                                item.active
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {item.active ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Visível</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>Oculto</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickUpdateProduct(item.id, {
                                  featured: !item.featured,
                                })
                              }
                              aria-label="Alternar destaque"
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                item.featured
                                  ? 'bg-amber-50 border-amber-200 text-amber-600'
                                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              <Star
                                className="w-4 h-4"
                                fill={item.featured ? 'currentColor' : 'none'}
                              />
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(item);
                                  setShowProductModal(true);
                                }}
                                aria-label={`Editar ${item.name}`}
                                className="p-2 text-slate-600 hover:text-[#0A2540] hover:bg-slate-100 rounded-lg cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(item.id)}
                                  className="px-2.5 py-1 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700 cursor-pointer"
                                >
                                  Confirmar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Excluir ${item.name}`}
                                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DADOS DA LOJA */}
        {activeTab === 'loja' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-3xl">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Dados Públicos da Loja
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Atualize WhatsApp, telefone, endereço, horários e textos da seção Sobre sem editar código.
            </p>

            <form onSubmit={handleSaveStoreSettings} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nome da empresa *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.store.companyNameMax}
                    value={storeForm.companyName}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, companyName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nome do proprietário / direção (seção Sobre)
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.store.ownerNameMax}
                    value={storeForm.ownerName}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, ownerName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp de atendimento *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.store.whatsappMax}
                    value={storeForm.whatsapp}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, whatsapp: e.target.value })
                    }
                    placeholder="63 98440-6922"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Telefone fixo (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.store.landlineMax}
                    value={storeForm.landline}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, landline: e.target.value })
                    }
                    placeholder="(63) 3363-0000"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Instagram / Redes sociais
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.store.instagramMax}
                    value={storeForm.instagram}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, instagram: e.target.value })
                    }
                    placeholder="@lgimportados__"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Horário de funcionamento *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.store.hoursMax}
                    value={storeForm.hours}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, hours: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Endereço completo *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.store.addressMax}
                  value={storeForm.address}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, address: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Texto da seção Sobre
                </label>
                <textarea
                  rows={4}
                  maxLength={FIELD_LIMITS.store.aboutTextMax}
                  value={storeForm.aboutText}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, aboutText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540] resize-none"
                />
              </div>

              {storeFeedback && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  {storeFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={savingStore}
                className="px-5 py-2.5 bg-[#0A2540] text-white text-sm font-semibold rounded-xl hover:bg-[#071A2E] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingStore ? 'Salvando...' : 'Salvar Dados da Loja'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: ACESSOS & TRANSFERÊNCIA */}
        {activeTab === 'acessos' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Step-by-step guide + Add Authorized Account */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Passo a passo para autorizar o empresário cliente
                  </h2>
                  <ol className="mt-4 space-y-3 text-sm text-slate-600">
                    <li>
                      <strong className="text-slate-900">01.</strong> Envie ao cliente a URL privada{' '}
                      <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                        /#gestao-loja
                      </code>{' '}
                      ou{' '}
                      <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                        /?acesso=gestao-loja
                      </code>
                      .
                    </li>
                    <li>
                      <strong className="text-slate-900">02.</strong> Peça para ele entrar com a conta Google dele. Na tela de conta não autorizada, ele verá o <strong>UID</strong> com o botão <strong>Copiar UID</strong>.
                    </li>
                    <li>
                      <strong className="text-slate-900">03.</strong> Cole o UID no formulário abaixo, preencha nome e e-mail, selecione <strong>Proprietário</strong> e autorize.
                    </li>
                    <li>
                      <strong className="text-slate-900">04.</strong> Após o empresário confirmar acesso normal ao painel, use a seção <strong>Transferir Propriedade e Remover Meu Acesso</strong> para revogar definitivamente o e-mail de desenvolvedor.
                    </li>
                  </ol>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Autorizar Lojista / Administrador
                  </h3>
                  <form onSubmit={handleAddAdmin} className="mt-4 space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        UID do usuário *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.admin.uidMax}
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="Cole o UID copiado pelo usuário"
                        className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nome completo *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.admin.nameMax}
                          value={newAdminName}
                          onChange={(e) => setNewAdminName(e.target.value)}
                          placeholder="Nome do empresário"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          E-mail *
                        </label>
                        <input
                          type="email"
                          required
                          maxLength={FIELD_LIMITS.admin.emailMax}
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="dono@lgimportados.com"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nível de permissão
                      </label>
                      <select
                        value={newAdminRole}
                        onChange={(e) =>
                          setNewAdminRole(e.target.value as 'owner' | 'admin')
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                      >
                        <option value="owner">Proprietário (Acesso total)</option>
                        <option value="admin">Administrador (Gerenciar catálogo e loja)</option>
                      </select>
                    </div>

                    {accessFeedback && (
                      <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        {accessFeedback}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={savingAdmin}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A2540] text-white text-sm font-semibold rounded-xl hover:bg-[#071A2E] disabled:opacity-50 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{savingAdmin ? 'Autorizando...' : 'Autorizar Acesso'}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right: Current Authorized List + Ownership Transfer */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Lojistas Autorizados ({admins.length})
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">
                      Seu UID: {user.uid.slice(0, 10)}...
                    </span>
                  </div>

                  <div className="mt-4 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {isBootstrapActive && !admins.some((a) => a.uid === user.uid) && (
                      <div className="p-4 bg-slate-50 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900">
                            Desenvolvedor Inicial (Bootstrap Ativo)
                          </p>
                          <p className="text-xs text-slate-600 truncate">
                            {user.email}
                          </p>
                          <p className="mt-0.5 text-[11px] font-mono text-slate-500">
                            UID: {user.uid}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#1D4ED8] shrink-0">
                          Temporário
                        </span>
                      </div>
                    )}

                    {admins.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        Nenhum lojista cadastrado na coleção ainda.
                      </div>
                    ) : (
                      admins.map((admin) => (
                        <div
                          key={admin.uid}
                          className="p-4 bg-white flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">
                              {admin.name}{' '}
                              <span className="text-xs font-medium text-[#1D4ED8]">
                                · {admin.role === 'owner' ? 'Proprietário' : 'Administrador'}
                              </span>
                            </p>
                            <p className="text-xs text-slate-600 truncate">
                              {admin.email}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <code className="text-[11px] font-mono text-slate-500 truncate max-w-[200px]">
                                {admin.uid}
                              </code>
                              <button
                                type="button"
                                onClick={() => handleCopyUid(admin.uid)}
                                className="text-[11px] font-semibold text-[#0A2540] hover:underline cursor-pointer"
                              >
                                {copiedUid === admin.uid ? 'Copiado' : 'Copiar UID'}
                              </button>
                            </div>
                          </div>

                          {admin.uid !== user.uid && (
                            <button
                              type="button"
                              onClick={() => handleRemoveAdmin(admin.uid)}
                              className="px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer shrink-0"
                            >
                              Revogar
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Ownership Transfer & Revoke Developer Access */}
                {isBootstrapActive && !accessState?.bootstrapRevoked && (
                  <div className="bg-white border border-rose-200 rounded-2xl p-6">
                    <div className="flex items-start gap-3">
                      <KeyRound className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          Transferir Propriedade e Remover Meu Acesso
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          Após autorizar o empresário cliente como <strong>Proprietário</strong> e confirmar que ele acessou o painel, execute esta ação para revogar definitivamente o e-mail de desenvolvedor ({BOOTSTRAP_DEV_EMAIL}) nas regras de segurança. Esta ação é irreversível.
                        </p>
                      </div>
                    </div>

                    {ownerCandidates.length === 0 ? (
                      <p className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
                        Para transferir a propriedade, primeiro adicione a conta do empresário cliente acima com o perfil <strong>Proprietário</strong>.
                      </p>
                    ) : (
                      <form onSubmit={handleTransferOwnership} className="mt-4 space-y-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Novo Proprietário Principal
                          </label>
                          <select
                            value={selectedTransferUid}
                            onChange={(e) => setSelectedTransferUid(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                          >
                            {ownerCandidates.map((owner) => (
                              <option key={owner.uid} value={owner.uid}>
                                {owner.name} ({owner.email})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Digite <span className="font-mono">TRANSFERIR</span> para confirmar
                          </label>
                          <input
                            type="text"
                            required
                            value={transferConfirmText}
                            onChange={(e) => setTransferConfirmText(e.target.value)}
                            placeholder="TRANSFERIR"
                            className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-rose-600"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={
                            transferring ||
                            transferConfirmText.trim().toUpperCase() !== 'TRANSFERIR'
                          }
                          className="w-full px-4 py-3 bg-rose-700 text-white text-sm font-semibold rounded-xl hover:bg-rose-800 disabled:opacity-45 transition-colors cursor-pointer"
                        >
                          {transferring
                            ? 'Transferindo e revogando...'
                            : 'Transferir Propriedade e Remover Meu Acesso'}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <AdminProductModal
          initialProduct={editingProduct}
          saving={savingProduct}
          onClose={() => {
            setShowProductModal(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}
