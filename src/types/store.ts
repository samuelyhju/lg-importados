export type ProductCategory = 'Celulares' | 'Notebooks' | 'PCs' | 'Tablets' | 'Acessórios';
export type ProductCondition = 'Novo' | 'Seminovo';
export type StockStatus = 'Em estoque' | 'Últimas unidades' | 'Sob encomenda' | 'Esgotado';

export interface ProductSpecs {
  storage: string;
  ram: string;
  processor: string;
  screen: string;
  camera: string;
  battery: string;
  color: string;
  warranty: string;
  includedItems: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  condition: ProductCondition;
  price: number;
  stockStatus: StockStatus;
  featured: boolean;
  active: boolean;
  imageUrl: string;
  description: string;
  specs: ProductSpecs;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  companyName: string;
  ownerName: string;
  whatsapp: string;
  landline: string;
  instagram: string;
  address: string;
  hours: string;
  aboutText: string;
  updatedAt?: unknown;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'admin';
  active: boolean;
  addedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AccessControlState {
  bootstrapRevoked: boolean;
  ownerUid: string;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export const CATEGORIES: ProductCategory[] = [
  'Celulares',
  'Notebooks',
  'PCs',
  'Tablets',
  'Acessórios',
];

export const CONDITIONS: ProductCondition[] = ['Novo', 'Seminovo'];

export const STOCK_STATUSES: StockStatus[] = [
  'Em estoque',
  'Últimas unidades',
  'Sob encomenda',
  'Esgotado',
];

// Validation limits synchronized with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  product: {
    nameMin: 2,
    nameMax: 140,
    brandMin: 1,
    brandMax: 60,
    priceMax: 1000000,
    imageUrlMax: 500,
    descriptionMax: 2000,
    specs: {
      storage: 120,
      ram: 120,
      processor: 120,
      screen: 140,
      camera: 160,
      battery: 120,
      color: 80,
      warranty: 120,
      includedItems: 300,
    },
  },
  store: {
    companyNameMin: 2,
    companyNameMax: 100,
    ownerNameMax: 100,
    whatsappMin: 8,
    whatsappMax: 30,
    landlineMax: 30,
    instagramMax: 80,
    addressMin: 5,
    addressMax: 250,
    hoursMin: 3,
    hoursMax: 200,
    aboutTextMax: 2000,
  },
  admin: {
    idPattern: /^[a-zA-Z0-9_-]+$/,
    uidMax: 128,
    emailMax: 160,
    nameMax: 100,
  },
} as const;
