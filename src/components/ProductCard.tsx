import { MessageCircle, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Product } from '../types/store';
import { buildWhatsAppLink, formatBRL } from '../data/defaultData';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  whatsapp: string;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  whatsapp,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const isOutOfStock = product.stockStatus === 'Esgotado';

  const whatsappMessage = `Olá! Tenho interesse no produto *${product.name}* (${product.condition}) no valor de ${formatBRL(product.price)}. Gostaria de confirmar a disponibilidade e condições na LG Importados.`;

  const stockDisplay = () => {
    switch (product.stockStatus) {
      case 'Em estoque':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Em estoque</span>
          </span>
        );
      case 'Últimas unidades':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Últimas unidades</span>
          </span>
        );
      case 'Sob encomenda':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Sob encomenda</span>
          </span>
        );
      case 'Esgotado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Esgotado</span>
          </span>
        );
    }
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Product Image Trigger */}
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A2540]"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Content */}
      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata line */}
        <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500">
          <div className="flex items-center gap-1 sm:gap-1.5 truncate">
            <span className="font-semibold text-slate-700">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{product.category}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="font-medium text-slate-800">{product.condition}</span>
          </div>
          {product.featured && (
            <span className="hidden sm:inline text-[11px] font-semibold text-[#1D4ED8] shrink-0">
              Destaque
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="mt-1.5 sm:mt-2 font-display text-sm sm:text-base font-bold text-slate-900 leading-snug">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer line-clamp-2"
          >
            {product.name}
          </button>
        </h3>

        {/* Price & Stock */}
        <div className="mt-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-2">
          <p className="font-display text-base sm:text-lg lg:text-xl font-extrabold text-[#0A2540] tabular-nums">
            {formatBRL(product.price)}
          </p>
          {stockDisplay()}
        </div>

        {/* Summarized Specs */}
        <dl className="mt-3 sm:mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 sm:gap-y-2 text-[11px] sm:text-xs">
          <div className="min-w-0">
            <dt className="text-slate-400">Armazenamento</dt>
            <dd className="font-medium text-slate-700 truncate" title={product.specs.storage}>
              {product.specs.storage || '—'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-slate-400">Memória RAM</dt>
            <dd className="font-medium text-slate-700 truncate" title={product.specs.ram}>
              {product.specs.ram || '—'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-slate-400">Processador</dt>
            <dd className="font-medium text-slate-700 truncate" title={product.specs.processor}>
              {product.specs.processor || '—'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-slate-400">Tela</dt>
            <dd className="font-medium text-slate-700 truncate" title={product.specs.screen}>
              {product.specs.screen || '—'}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="mt-auto pt-3.5 sm:pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 sm:py-2.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-800 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Carrinho</span>
          </button>

          <a
            href={buildWhatsAppLink(whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 sm:py-2.5 rounded-lg text-xs font-semibold bg-[#0A2540] text-white hover:bg-[#071A2E] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
