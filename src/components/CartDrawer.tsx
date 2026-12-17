import { useState } from 'react';
import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types/store';
import { buildWhatsAppLink, formatBRL } from '../data/defaultData';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  whatsapp: string;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  whatsapp,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const buildOrderMessage = () => {
    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. *${item.product.name}* (${item.product.condition}) — ${item.quantity}x ${formatBRL(
          item.product.price
        )} = ${formatBRL(item.product.price * item.quantity)}`
    );

    const header = customerName.trim()
      ? `Olá! Me chamo *${customerName.trim()}* e gostaria de finalizar este pedido na LG Importados:`
      : `Olá! Gostaria de finalizar este pedido na LG Importados:`;

    const noteLine = notes.trim() ? `\n\nObservações: ${notes.trim()}` : '';

    return `${header}\n\n${lines.join('\n')}\n\n*Total estimado (${totalCount} ${
      totalCount === 1 ? 'item' : 'itens'
    }): ${formatBRL(subtotal)}*${noteLine}\n\nAguardo confirmação de disponibilidade e formas de pagamento na loja.`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho de orçamento"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-slate-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0A2540]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Seu Carrinho
            </h2>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              ({totalCount})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carrinho"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-display text-base font-bold text-slate-900">
                Seu carrinho está vazio
              </p>
              <p className="mt-1.5 text-sm text-slate-500 max-w-xs">
                Adicione celulares, notebooks ou acessórios do catálogo para enviar tudo em um único atendimento no WhatsApp.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="p-4 flex gap-3.5 bg-white">
                    <div className="w-20 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                      <ProductImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remover ${product.name}`}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {product.brand} · {product.condition}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-md bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label="Diminuir"
                            className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-l-md cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label="Aumentar"
                            className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-r-md cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="font-display text-sm font-bold text-[#0A2540] tabular-nums">
                          {formatBRL(product.price * quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-3">
                <div>
                  <label
                    htmlFor="cart-customer-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Seu nome (opcional)
                  </label>
                  <input
                    id="cart-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Maria Clara"
                    maxLength={80}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cart-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Observações (opcional)
                  </label>
                  <textarea
                    id="cart-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Gostaria de parcelar ou incluir película X-One"
                    maxLength={240}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0A2540] resize-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-600">Total estimado</span>
              <span className="font-display text-2xl font-extrabold text-[#0A2540] tabular-nums">
                {formatBRL(subtotal)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={buildWhatsAppLink(whatsapp, buildOrderMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#071A2E] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Pedido no WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClearCart}
                className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Limpar carrinho
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
