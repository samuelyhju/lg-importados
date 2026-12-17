import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Product } from '../types/store';
import { buildWhatsAppLink, formatBRL } from '../data/defaultData';
import { ProductImage } from './ProductImage';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  whatsapp: string;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  whatsapp,
  onBack,
  onSelectProduct,
  onAddToCart,
}: ProductDetailPageProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [product.id]);

  const isOutOfStock = product.stockStatus === 'Esgotado';
  const totalValue = product.price * quantity;

  const whatsappMessage = `Olá! Gostaria de comprar pela LG Importados:\n\n• Produto: *${product.name}*\n• Condição: ${product.condition}\n• Quantidade: ${quantity}x\n• Valor unitário: ${formatBRL(product.price)}\n• Total estimado: ${formatBRL(totalValue)}\n\nPodem confirmar disponibilidade para retirada/entrega?`;

  const specRows = [
    { label: 'Armazenamento', value: product.specs.storage },
    { label: 'Memória RAM', value: product.specs.ram },
    { label: 'Processador', value: product.specs.processor },
    { label: 'Tela', value: product.specs.screen },
    { label: 'Câmera / Vídeo', value: product.specs.camera },
    { label: 'Bateria / Energia', value: product.specs.battery },
    { label: 'Cor', value: product.specs.color },
    { label: 'Garantia', value: product.specs.warranty },
    { label: 'Itens Inclusos', value: product.specs.includedItems },
  ];

  const renderStockStatus = () => {
    switch (product.stockStatus) {
      case 'Em estoque':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            <span>Em estoque — Pronta entrega</span>
          </span>
        );
      case 'Últimas unidades':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
            <AlertCircle className="w-4 h-4" />
            <span>Últimas unidades disponíveis</span>
          </span>
        );
      case 'Sob encomenda':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700">
            <Clock className="w-4 h-4" />
            <span>Sob encomenda (consulte prazo)</span>
          </span>
        );
      case 'Esgotado':
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700">
            <AlertCircle className="w-4 h-4" />
            <span>Produto esgotado no momento</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2540] hover:text-[#1D4ED8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao catálogo</span>
          </button>

          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Catálogo</span>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800 font-medium truncate max-w-[240px]">
              {product.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Fullscreen E-Commerce PDP */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Large Product Showcase */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="aspect-[4/3] w-full bg-slate-100">
                <ProductImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0A2540]">{product.condition}</span>
            </div>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              {product.name}
            </h1>

            <div className="mt-4 pb-5 border-b border-slate-200">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A2540] tabular-nums">
                {formatBRL(product.price)}
              </p>
              <div className="mt-2">{renderStockStatus()}</div>
            </div>

            {/* Quantity & Purchase Actions */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Quantidade</span>
                <div className="inline-flex items-center border border-slate-300 rounded-lg bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="p-2.5 text-slate-700 hover:bg-slate-200 rounded-l-lg transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-mono font-semibold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Aumentar quantidade"
                    className="p-2.5 text-slate-700 hover:bg-slate-200 rounded-r-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => onAddToCart(product, quantity)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-[#0A2540] text-[#0A2540] bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>+ Carrinho</span>
                </button>

                <a
                  href={buildWhatsAppLink(whatsapp, whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-[#0A2540] text-white hover:bg-[#071A2E] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Comprar no WhatsApp</span>
                </a>
              </div>

              <div className="pt-3 flex items-start gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#0A2540] shrink-0 mt-0.5" />
                <span>
                  Atendimento direto sem pagamento online. Retire na loja física em Porto Nacional - TO ou combine entrega com nossa equipe pelo WhatsApp.
                </span>
              </div>
            </div>

            {/* Full Description */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <h2 className="font-display text-base font-bold text-slate-900">
                Descrição do produto
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>
        </div>

        {/* Full Technical Specifications Table */}
        <section className="mt-12 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Ficha Técnica Completa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Especificações verificadas pela equipe técnica da LG Importados.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-slate-200 text-sm">
                {specRows.map((row, idx) => (
                  <tr
                    key={row.label}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                  >
                    <th className="py-3.5 px-6 font-semibold text-slate-700 w-44 sm:w-64 align-top">
                      {row.label}
                    </th>
                    <td className="py-3.5 px-6 text-slate-800 font-medium">
                      {row.value || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Produtos relacionados
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Outras opções disponíveis no catálogo da LG Importados.
                </p>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="text-sm font-semibold text-[#0A2540] hover:underline cursor-pointer"
              >
                Ver todos
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  whatsapp={whatsapp}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={(p) => onAddToCart(p, 1)}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
