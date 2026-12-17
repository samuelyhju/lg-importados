import { FormEvent, useState } from 'react';
import { X, Save } from 'lucide-react';
import {
  CATEGORIES,
  CONDITIONS,
  FIELD_LIMITS,
  Product,
  ProductCategory,
  ProductCondition,
  STOCK_STATUSES,
  StockStatus,
} from '../types/store';
import { PRODUCT_IMAGE_PRESETS } from '../data/defaultData';
import { ProductImage } from './ProductImage';

interface AdminProductModalProps {
  initialProduct?: Product | null;
  saving: boolean;
  onClose: () => void;
  onSave: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
}

const emptySpecs = {
  storage: '',
  ram: '',
  processor: '',
  screen: '',
  camera: '',
  battery: '',
  color: '',
  warranty: '',
  includedItems: '',
};

export function AdminProductModal({
  initialProduct,
  saving,
  onClose,
  onSave,
}: AdminProductModalProps) {
  const [name, setName] = useState(initialProduct?.name ?? '');
  const [brand, setBrand] = useState(initialProduct?.brand ?? '');
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? 'Celulares'
  );
  const [condition, setCondition] = useState<ProductCondition>(
    initialProduct?.condition ?? 'Novo'
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ''
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    initialProduct?.stockStatus ?? 'Em estoque'
  );
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl ?? PRODUCT_IMAGE_PRESETS[0].url
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [specs, setSpecs] = useState(initialProduct?.specs ?? emptySpecs);
  const [error, setError] = useState('');

  const handleSpecChange = (key: keyof typeof emptySpecs, value: string) => {
    setSpecs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedPrice = Number(price.replace(',', '.'));
    if (name.trim().length < FIELD_LIMITS.product.nameMin) {
      setError('Informe o nome do produto (mínimo 2 caracteres).');
      return;
    }
    if (brand.trim().length < FIELD_LIMITS.product.brandMin) {
      setError('Informe a marca do produto.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > FIELD_LIMITS.product.priceMax) {
      setError('Informe um preço válido em reais.');
      return;
    }
    if (!imageUrl.trim()) {
      setError('Informe a URL da imagem ou selecione uma ilustração.');
      return;
    }
    if (!description.trim()) {
      setError('Informe a descrição do produto.');
      return;
    }

    await onSave(
      {
        name: name.trim().slice(0, FIELD_LIMITS.product.nameMax),
        brand: brand.trim().slice(0, FIELD_LIMITS.product.brandMax),
        category,
        condition,
        price: parsedPrice,
        stockStatus,
        featured,
        active,
        imageUrl: imageUrl.trim().slice(0, FIELD_LIMITS.product.imageUrlMax),
        description: description.trim().slice(0, FIELD_LIMITS.product.descriptionMax),
        specs: {
          storage: (specs.storage.trim() || '—').slice(0, FIELD_LIMITS.product.specs.storage),
          ram: (specs.ram.trim() || '—').slice(0, FIELD_LIMITS.product.specs.ram),
          processor: (specs.processor.trim() || '—').slice(0, FIELD_LIMITS.product.specs.processor),
          screen: (specs.screen.trim() || '—').slice(0, FIELD_LIMITS.product.specs.screen),
          camera: (specs.camera.trim() || '—').slice(0, FIELD_LIMITS.product.specs.camera),
          battery: (specs.battery.trim() || '—').slice(0, FIELD_LIMITS.product.specs.battery),
          color: (specs.color.trim() || '—').slice(0, FIELD_LIMITS.product.specs.color),
          warranty: (specs.warranty.trim() || '—').slice(0, FIELD_LIMITS.product.specs.warranty),
          includedItems: (specs.includedItems.trim() || '—').slice(
            0,
            FIELD_LIMITS.product.specs.includedItems
          ),
        },
      },
      initialProduct?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {initialProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form id="product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Basic Info */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              Informações Principais
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome do produto *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.product.nameMax}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: iPhone 15 Pro Max 256GB"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Marca *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.product.brandMax}
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ex: Apple, Dell, X-One"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Categoria *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Condição *
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as ProductCondition)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preço (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={FIELD_LIMITS.product.priceMax}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="4690.00"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status de Estoque
                </label>
                <select
                  value={stockStatus}
                  onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                >
                  {STOCK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-5">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="w-4 h-4 accent-[#0A2540]"
                  />
                  <span>Exibir no site público</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#0A2540]"
                  />
                  <span>Marcar como Destaque</span>
                </label>
              </div>
            </div>
          </div>

          {/* Image Selection */}
          <div className="pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-8 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  URL da imagem do produto *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.product.imageUrlMax}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... ou /products/iphone-15-pro-max.svg"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ou escolha uma imagem pronta da loja
                </label>
                <select
                  value={
                    PRODUCT_IMAGE_PRESETS.some((p) => p.url === imageUrl)
                      ? imageUrl
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) setImageUrl(e.target.value);
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                >
                  <option value="">Selecionar ilustração...</option>
                  {PRODUCT_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-4 aspect-[4/3] rounded-xl border border-slate-200 bg-slate-100 overflow-hidden">
              <ProductImage
                src={imageUrl}
                alt={name || 'Prévia'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Description */}
          <div className="pt-5 border-t border-slate-200">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descrição completa *
            </label>
            <textarea
              rows={3}
              required
              maxLength={FIELD_LIMITS.product.descriptionMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes do aparelho, estado de conservação, diferenciais..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540] resize-none"
            />
          </div>

          {/* Technical Specifications */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              Ficha Técnica Completa
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Armazenamento
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.storage}
                  value={specs.storage}
                  onChange={(e) => handleSpecChange('storage', e.target.value)}
                  placeholder="Ex: 256 GB"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Memória RAM
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.ram}
                  value={specs.ram}
                  onChange={(e) => handleSpecChange('ram', e.target.value)}
                  placeholder="Ex: 8 GB"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Processador
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.processor}
                  value={specs.processor}
                  onChange={(e) => handleSpecChange('processor', e.target.value)}
                  placeholder="Ex: Apple A17 Pro"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tela
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.screen}
                  value={specs.screen}
                  onChange={(e) => handleSpecChange('screen', e.target.value)}
                  placeholder='Ex: 6.7" OLED 120Hz'
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Câmera / Vídeo
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.camera}
                  value={specs.camera}
                  onChange={(e) => handleSpecChange('camera', e.target.value)}
                  placeholder="Ex: Tripla 48MP + 4K"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bateria / Energia
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.battery}
                  value={specs.battery}
                  onChange={(e) => handleSpecChange('battery', e.target.value)}
                  placeholder="Ex: 4.441 mAh · USB-C"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cor
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.color}
                  value={specs.color}
                  onChange={(e) => handleSpecChange('color', e.target.value)}
                  placeholder="Ex: Titânio Natural"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Garantia
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.warranty}
                  value={specs.warranty}
                  onChange={(e) => handleSpecChange('warranty', e.target.value)}
                  placeholder="Ex: 12 meses Apple Oficial"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Itens Inclusos
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.product.specs.includedItems}
                  value={specs.includedItems}
                  onChange={(e) => handleSpecChange('includedItems', e.target.value)}
                  placeholder="Ex: Aparelho, cabo USB-C e caixa"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="product-form"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A2540] text-white text-sm font-semibold rounded-lg hover:bg-[#071A2E] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Salvando...' : 'Salvar Produto'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
