import { Product, StoreSettings } from '../types/store';

export const STORE_ASSETS = {
  facade: '/assets/aistudio/Captura_de_tela_2026-12-17_184105_8fbb3337.png',
  casesWall: '/assets/aistudio/Captura_de_tela_2026-12-17_184128_dbdfe808.png',
  accessoriesWall: '/assets/aistudio/Captura_de_tela_2026-12-17_184147_f6984a0c.png',
};

export const PRODUCT_IMAGE_PRESETS = [
  { label: 'iPhone 15 Pro Max', url: '/products/iphone-15-pro-max.svg' },
  { label: 'iPhone 14 Pro', url: '/products/iphone-14-pro.svg' },
  { label: 'iPhone 13', url: '/products/iphone-13.svg' },
  { label: 'iPhone 12', url: '/products/iphone-12.svg' },
  { label: 'MacBook Air M2', url: '/products/macbook-air-m2.svg' },
  { label: 'Notebook Dell Inspiron', url: '/products/dell-inspiron-15.svg' },
  { label: 'PC Gamer Ryzen', url: '/products/pc-gamer-ryzen.svg' },
  { label: 'iPad 10ª Geração', url: '/products/ipad-10.svg' },
  { label: 'AirPods Pro 2ª Ger.', url: '/products/airpods-pro-2.svg' },
  { label: 'Kit X-One + Carregador', url: '/products/kit-xone-carregador.svg' },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  companyName: 'LG Importados',
  ownerName: 'LG Importados — Direção & Equipe',
  whatsapp: '63 98440-6922',
  landline: '',
  instagram: '@lgimportados__',
  address: 'Av. Joaquim Aires, 2065 - Centro, Porto Nacional - TO, 77500-000',
  hours: 'Seg a Sex: 08:30 às 18:30 · Sáb: 09:00 às 13:00',
  aboutText:
    'Com mais de 2.000 iPhones entregues e referência consolidada em Porto Nacional - TO, a LG Importados reúne curadoria rigorosa de aparelhos Apple novos e seminovos, informática de alto desempenho e acessórios originais como revendedor autorizado X-One e Eskilo.',
};

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'sample-iphone-15-pro-max',
    name: 'iPhone 15 Pro Max 256GB',
    brand: 'Apple',
    category: 'Celulares',
    condition: 'Novo',
    price: 7490,
    stockStatus: 'Em estoque',
    featured: true,
    active: true,
    imageUrl: '/products/iphone-15-pro-max.svg',
    description:
      'Acabamento em titânio aeroespacial, chip A17 Pro com suporte a ray tracing por hardware, botão de Ação personalizável e sistema de câmera Pro com zoom óptico de 5x. Aparelho lacrado com nota e procedência garantida na LG Importados.',
    specs: {
      storage: '256 GB NVMe',
      ram: '8 GB',
      processor: 'Apple A17 Pro (3 nm)',
      screen: '6.7" Super Retina XDR OLED 120Hz',
      camera: 'Tripla 48MP + 12MP + 12MP (Teleobjetiva 5x) · 4K Dolby Vision',
      battery: '4.441 mAh · USB-C & MagSafe',
      color: 'Titânio Natural',
      warranty: '12 meses Apple Oficial',
      includedItems: 'iPhone 15 Pro Max, Cabo USB-C trançado e documentação',
    },
  },
  {
    id: 'sample-iphone-14-pro',
    name: 'iPhone 14 Pro 128GB',
    brand: 'Apple',
    category: 'Celulares',
    condition: 'Seminovo',
    price: 4690,
    stockStatus: 'Em estoque',
    featured: true,
    active: true,
    imageUrl: '/products/iphone-14-pro.svg',
    description:
      'Seminovo padrão vitrine, rigorosamente testado em 32 pontos pela equipe da LG Importados. Bateria original acima de 88%, Face ID e True Tone 100% funcionais, sem marcas de uso.',
    specs: {
      storage: '128 GB',
      ram: '6 GB',
      processor: 'Apple A16 Bionic',
      screen: '6.1" Super Retina XDR ProMotion 120Hz',
      camera: 'Tripla 48MP + 12MP + 12MP · ProRAW e Modo Cinema 4K',
      battery: '3.200 mAh (Saúde ≥ 88%) · Lightning & MagSafe',
      color: 'Preto Espacial',
      warranty: '90 dias Loja LG Importados',
      includedItems: 'iPhone 14 Pro, Cabo USB-C para Lightning e película brinde',
    },
  },
  {
    id: 'sample-iphone-13',
    name: 'iPhone 13 128GB',
    brand: 'Apple',
    category: 'Celulares',
    condition: 'Novo',
    price: 3690,
    stockStatus: 'Em estoque',
    featured: true,
    active: true,
    imageUrl: '/products/iphone-13.svg',
    description:
      'O melhor equilíbrio entre desempenho, câmeras e autonomia de bateria. Equipado com chip A15 Bionic, Modo Cinema e tela OLED vibrante. Lacrado e pronto para retirada em Porto Nacional.',
    specs: {
      storage: '128 GB',
      ram: '4 GB',
      processor: 'Apple A15 Bionic',
      screen: '6.1" Super Retina XDR OLED',
      camera: 'Dupla 12MP (Grande-angular + Ultra-angular) · 4K HDR',
      battery: '3.240 mAh · Carregamento rápido 20W',
      color: 'Meia-noite',
      warranty: '12 meses Apple Oficial',
      includedItems: 'iPhone 13 lacrado e cabo USB-C para Lightning',
    },
  },
  {
    id: 'sample-iphone-12',
    name: 'iPhone 12 64GB',
    brand: 'Apple',
    category: 'Celulares',
    condition: 'Seminovo',
    price: 2390,
    stockStatus: 'Últimas unidades',
    featured: false,
    active: true,
    imageUrl: '/products/iphone-12.svg',
    description:
      'Excelente porta de entrada para o ecossistema Apple com design em bordas retas, 5G e tela OLED. Aparelho revisado, higienizado e testado com garantia da loja.',
    specs: {
      storage: '64 GB',
      ram: '4 GB',
      processor: 'Apple A14 Bionic',
      screen: '6.1" Super Retina XDR OLED',
      camera: 'Dupla 12MP com Modo Noite · Vídeo 4K 60fps',
      battery: '2.815 mAh (Saúde ≥ 85%)',
      color: 'Branco',
      warranty: '90 dias Loja LG Importados',
      includedItems: 'iPhone 12 e cabo USB-C para Lightning',
    },
  },
  {
    id: 'sample-macbook-air-m2',
    name: 'MacBook Air M2 13.6" 256GB',
    brand: 'Apple',
    category: 'Notebooks',
    condition: 'Novo',
    price: 7290,
    stockStatus: 'Em estoque',
    featured: true,
    active: true,
    imageUrl: '/products/macbook-air-m2.svg',
    description:
      'Design ultrafino sem ventoinha, silêncio absoluto e autonomia para o dia inteiro. Ideal para edição, estudos, programação e trabalho executivo com tela Liquid Retina de 500 nits.',
    specs: {
      storage: '256 GB SSD',
      ram: '8 GB Memória Unificada',
      processor: 'Apple M2 (8 núcleos CPU / 8 núcleos GPU)',
      screen: '13.6" Liquid Retina IPS 2560x1664',
      camera: 'FaceTime HD 1080p',
      battery: 'Até 18 horas · MagSafe 3 + 2x Thunderbolt',
      color: 'Cinza Espacial',
      warranty: '12 meses Apple Oficial',
      includedItems: 'MacBook Air M2, Adaptador USB-C 30W e cabo MagSafe 3',
    },
  },
  {
    id: 'sample-dell-inspiron-15',
    name: 'Notebook Dell Inspiron 15 i5',
    brand: 'Dell',
    category: 'Notebooks',
    condition: 'Seminovo',
    price: 2890,
    stockStatus: 'Em estoque',
    featured: false,
    active: true,
    imageUrl: '/products/dell-inspiron-15.svg',
    description:
      'Notebook revisado com SSD NVMe de alta velocidade e 16 GB de RAM para multitarefa fluida em escritório, faculdade e sistemas comerciais. Pasta térmica renovada e Windows 11 Pro configurado.',
    specs: {
      storage: '512 GB SSD NVMe',
      ram: '16 GB DDR4',
      processor: 'Intel Core i5-1135G7',
      screen: '15.6" Full HD Antirreflexo',
      camera: 'Webcam HD 720p',
      battery: '41 Wh · Autonomia média de 5h',
      color: 'Preto Carbono',
      warranty: '90 dias Loja LG Importados',
      includedItems: 'Notebook Dell Inspiron 15 e carregador original Dell',
    },
  },
  {
    id: 'sample-pc-gamer-ryzen',
    name: 'PC Gamer Ryzen 5 5600 + RTX 4060',
    brand: 'LG Custom',
    category: 'PCs',
    condition: 'Novo',
    price: 5490,
    stockStatus: 'Sob encomenda',
    featured: false,
    active: true,
    imageUrl: '/products/pc-gamer-ryzen.svg',
    description:
      'Desktop montado sob medida pela equipe técnica da LG Importados com cable management profissional, fluxo de ar otimizado e testes de estresse. Roda títulos atuais em Full HD Ultra e softwares 3D.',
    specs: {
      storage: '1 TB SSD NVMe PCIe 4.0',
      ram: '16 GB (2x8GB) DDR4 3200MHz',
      processor: 'AMD Ryzen 5 5600 + RTX 4060 8GB',
      screen: 'Compatível HDMI 2.1 / DisplayPort 1.4',
      camera: 'Não incluso (suporte a webcam USB)',
      battery: 'Fonte 650W 80 Plus Bronze PFC Ativo',
      color: 'Preto Vidro Temperado',
      warranty: '12 meses montagem e peças',
      includedItems: 'Gabinete montado, cabo de força e caixas dos componentes',
    },
  },
  {
    id: 'sample-ipad-10',
    name: 'iPad 10ª Geração 10.9" Wi-Fi 64GB',
    brand: 'Apple',
    category: 'Tablets',
    condition: 'Novo',
    price: 3190,
    stockStatus: 'Em estoque',
    featured: true,
    active: true,
    imageUrl: '/products/ipad-10.svg',
    description:
      'Tela Liquid Retina ponta a ponta de 10.9 polegadas, porta USB-C, câmera frontal posicionada na horizontal para videochamadas e chip A14 Bionic. Perfeito para estudos, leitura e trabalho em campo.',
    specs: {
      storage: '64 GB',
      ram: '4 GB',
      processor: 'Apple A14 Bionic',
      screen: '10.9" Liquid Retina IPS True Tone',
      camera: 'Traseira 12MP 4K · Frontal 12MP Ultra-angular',
      battery: 'Até 10 horas de uso · USB-C',
      color: 'Prateado',
      warranty: '12 meses Apple Oficial',
      includedItems: 'iPad 10ª Geração, Cabo USB-C e carregador 20W',
    },
  },
  {
    id: 'sample-airpods-pro-2',
    name: 'AirPods Pro (2ª Geração) USB-C',
    brand: 'Apple',
    category: 'Acessórios',
    condition: 'Novo',
    price: 1690,
    stockStatus: 'Em estoque',
    featured: false,
    active: true,
    imageUrl: '/products/airpods-pro-2.svg',
    description:
      'Cancelamento Ativo de Ruído até 2x superior, Áudio Espacial Personalizado, Modo Ambiente adaptativo e estojo MagSafe com entrada USB-C e alto-falante integrado para Busca.',
    specs: {
      storage: 'N/A',
      ram: 'Chip H2 dedicado',
      processor: 'Apple H2 (Fones) + U1 (Estojo)',
      screen: 'Indicador LED frontal + Alto-falante de busca',
      camera: 'Microfones duplos beamforming',
      battery: 'Até 6h contínuas · 30h com estojo USB-C',
      color: 'Branco',
      warranty: '12 meses Apple Oficial',
      includedItems: 'AirPods Pro 2, Estojo MagSafe USB-C, 4 pares de pontas e cabo',
    },
  },
  {
    id: 'sample-kit-xone-carregador',
    name: 'Kit Blindagem X-One Armor + Carregador Turbo 20W',
    brand: 'X-One',
    category: 'Acessórios',
    condition: 'Novo',
    price: 249,
    stockStatus: 'Em estoque',
    featured: false,
    active: true,
    imageUrl: '/products/kit-xone-carregador.svg',
    description:
      'Proteção máxima de revendedor autorizado X-One em Porto Nacional: película anti-impacto de alta transparência aplicada na loja + fonte turbo USB-C Power Delivery 20W homologada.',
    specs: {
      storage: 'N/A',
      ram: 'N/A',
      processor: 'Chip PD 3.0 Proteção contra surtos',
      screen: 'Compatível iPhone 11 ao 16 Pro Max',
      camera: 'Recorte preciso sem interferência no Face ID',
      battery: 'Saída 20W Power Delivery (50% em ~30 min)',
      color: 'Transparente / Branco',
      warranty: '6 meses garantia de loja',
      includedItems: '1 Película X-One aplicada na loja + 1 Fonte Turbo 20W USB-C',
    },
  },
];

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function sanitizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '5563984406922';
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  return `55${digits}`;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = sanitizePhoneDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsLink(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
