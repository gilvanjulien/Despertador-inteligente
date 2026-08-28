import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Share2,
  Check,
  Tag,
  DollarSign,
  Package,
  Search,
  Filter,
} from 'lucide-react';
import { ShoppingItem, ShoppingCategory } from '../types';

interface ShoppingListModuleProps {
  items: ShoppingItem[];
  onUpdateItems: (items: ShoppingItem[]) => void;
}

const CATEGORIES: ShoppingCategory[] = [
  'Hortifrúti',
  'Mercearia',
  'Carnes & Peixes',
  'Laticínios & Frios',
  'Padaria',
  'Bebidas',
  'Limpeza & Higiene',
  'Outros',
];

export const ShoppingListModule: React.FC<ShoppingListModuleProps> = ({
  items,
  onUpdateItems,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ShoppingCategory>('Mercearia');
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState('un');
  const [price, setPrice] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [isAddingOpen, setIsAddingOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Financial calculations
  const totalItemsCount = items.length;
  const inCartItems = items.filter((i) => i.checked);
  const pendingItems = items.filter((i) => !i.checked);

  const totalEstimatedCost = items.reduce((acc, i) => acc + (i.price || 0) * (i.quantity || 1), 0);
  const totalInCartCost = inCartItems.reduce((acc, i) => acc + (i.price || 0) * (i.quantity || 1), 0);
  const totalRemainingCost = totalEstimatedCost - totalInCartCost;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedPrice = price ? parseFloat(price.replace(',', '.')) || 0 : 0;
    const newItem: ShoppingItem = {
      id: `shop_${Date.now()}`,
      name: name.trim(),
      category,
      quantity: Math.max(0.1, Number(quantity) || 1),
      unit,
      price: parsedPrice,
      notes: notes.trim() || undefined,
      checked: false,
      createdAt: Date.now(),
    };

    onUpdateItems([newItem, ...items]);
    setName('');
    setPrice('');
    setNotes('');
    setQuantity(1);
    setIsAddingOpen(false);
  };

  const handleToggleItem = (id: string) => {
    const updated = items.map((i) => {
      if (i.id === id) {
        return { ...i, checked: !i.checked };
      }
      return i;
    });
    onUpdateItems(updated);

    // If all items are now checked, launch celebratory confetti!
    const remainingAfter = updated.filter((i) => !i.checked);
    if (remainingAfter.length === 0 && updated.length > 0) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  const handleDeleteItem = (id: string) => {
    onUpdateItems(items.filter((i) => i.id !== id));
  };

  const handleClearBought = () => {
    if (window.confirm('Deseja remover todos os itens já colocados no carrinho?')) {
      onUpdateItems(items.filter((i) => !i.checked));
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Tem certeza de que deseja zerar toda a lista de compras?')) {
      onUpdateItems([]);
    }
  };

  const handleShareWhatsApp = () => {
    let text = `🛒 *MINHA LISTA DE COMPRAS:*\n\n`;

    const groups: Partial<Record<ShoppingCategory, ShoppingItem[]>> = {};
    items.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category]!.push(item);
    });

    Object.entries(groups).forEach(([cat, catItems]) => {
      text += `*${cat}:*\n`;
      catItems.forEach((i) => {
        const mark = i.checked ? '✅' : '⬜';
        const priceStr = i.price > 0 ? `(R$ ${(i.price * i.quantity).toFixed(2)})` : '';
        text += `${mark} ${i.name} - ${i.quantity} ${i.unit} ${priceStr}\n`;
      });
      text += `\n`;
    });

    text += `💰 *Total Estimado:* R$ ${totalEstimatedCost.toFixed(2)}\n`;
    text += `🛒 *Gasto no Carrinho:* R$ ${totalInCartCost.toFixed(2)}`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 3000);
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    });
  };

  const filteredItems = items.filter((item) => {
    if (selectedCategoryFilter !== 'all' && item.category !== selectedCategoryFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        (item.notes && item.notes.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hero header & Summary Metrics */}
      <section
        id="card-shopping-hero"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Módulo 4: Lista de Compras com Preço & Quantidade</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Compras Inteligentes & Orçamento
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Adicione itens com quantidade, unidade e valor unitário para não esquecer nada no supermercado e
              manter o total de gastos sob controle durante o mês.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="btn-open-add-shopping"
              type="button"
              onClick={() => setIsAddingOpen(!isAddingOpen)}
              className="px-5 py-3.5 rounded-2xl bg-violet-500 hover:bg-violet-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Adicionar Item</span>
            </button>

            <button
              id="btn-share-shopping"
              type="button"
              onClick={handleShareWhatsApp}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              title="Compartilhar lista no WhatsApp / Copiar texto"
            >
              <Share2 className="w-5 h-5 text-emerald-400" />
            </button>
          </div>
        </div>

        {/* Real-time Summary Cards */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3.5">
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-violet-400" />
              <span>Itens na Lista</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white">{totalItemsCount}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {inCartItems.length} comprados ({pendingItems.length} a comprar)
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3.5">
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-sky-400" />
              <span>Total Estimado</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              R$ {totalEstimatedCost.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Valor previsto total</div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3.5">
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>No Carrinho</span>
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              R$ {totalInCartCost.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Já colocado no carrinho</div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3.5">
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Saldo a Comprar</span>
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400">
              R$ {totalRemainingCost.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Falta gastar</div>
          </div>
        </div>

        {copiedNotification && (
          <div className="mt-3 p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-center gap-2">
            <Check className="w-4 h-4" />
            <span>Lista copiada com sucesso e pronta para colar no WhatsApp!</span>
          </div>
        )}
      </section>

      {/* Add Item Form */}
      {isAddingOpen && (
        <form
          onSubmit={handleAddItem}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-violet-500" />
              <span>Adicionar Produto à Lista</span>
            </h3>
            <span className="text-xs text-slate-400">Com cálculo automático de subtotal</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Item Name */}
            <div className="sm:col-span-6">
              <label htmlFor="input-item-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nome do Produto *
              </label>
              <input
                id="input-item-name"
                type="text"
                required
                placeholder="Ex: Café em grãos, Arroz, Detergente..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            {/* Category */}
            <div className="sm:col-span-6">
              <label htmlFor="select-item-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Categoria
              </label>
              <select
                id="select-item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ShoppingCategory)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div className="sm:col-span-3">
              <label htmlFor="input-item-qty" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Quantidade
              </label>
              <input
                id="input-item-qty"
                type="number"
                min="0.1"
                step="any"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-bold font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            {/* Unit */}
            <div className="sm:col-span-3">
              <label htmlFor="select-item-unit" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Unidade
              </label>
              <select
                id="select-item-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="un">un (unidade)</option>
                <option value="kg">kg (quilos)</option>
                <option value="g">g (gramas)</option>
                <option value="L">L (litros)</option>
                <option value="pct">pct (pacote)</option>
                <option value="cx">cx (caixa)</option>
                <option value="garrafa">garrafa</option>
              </select>
            </div>

            {/* Unit Price */}
            <div className="sm:col-span-3">
              <label htmlFor="input-item-price" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Preço Unitário (R$)
              </label>
              <input
                id="input-item-price"
                type="text"
                placeholder="Ex: 14.50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-bold font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            {/* Subtotal preview */}
            <div className="sm:col-span-3 flex flex-col justify-end">
              <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 block uppercase">Subtotal</span>
                <span className="text-sm font-bold text-violet-600 dark:text-violet-400 font-mono">
                  R$ {((parseFloat(price.replace(',', '.')) || 0) * (Number(quantity) || 1)).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Notes */}
            <div className="sm:col-span-12">
              <input
                type="text"
                placeholder="Observação (ex: marca preferida ou para o plantão de amanhã)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddingOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-violet-500 hover:bg-violet-400 text-slate-950 rounded-xl cursor-pointer shadow-sm"
            >
              Adicionar à Lista
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedCategoryFilter === 'all'
                ? 'bg-violet-500 text-slate-950 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-violet-400'
            }`}
          >
            Todas ({items.length})
          </button>

          {CATEGORIES.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedCategoryFilter === cat
                    ? 'bg-violet-500 text-slate-950 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-violet-400'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-shopping"
            type="text"
            placeholder="Buscar itens..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Shopping Items List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
            <ShoppingCart className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">Sua lista está vazia ou nenhum item corresponde ao filtro.</p>
            <button
              onClick={() => setIsAddingOpen(true)}
              className="mt-3 text-xs text-violet-600 dark:text-violet-400 font-bold hover:underline cursor-pointer"
            >
              + Adicionar produto à lista
            </button>
          </div>
        ) : (
          filteredItems.map((item) => {
            const itemTotal = (item.price || 0) * (item.quantity || 1);

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 bg-white dark:bg-slate-900 ${
                  item.checked
                    ? 'border-slate-200 dark:border-slate-800/60 opacity-60 bg-slate-50/50 dark:bg-slate-900/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  {/* Cart Checkbox */}
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center transition cursor-pointer shrink-0 ${
                      item.checked
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-violet-500'
                    }`}
                    title={item.checked ? 'No carrinho (clique para desmarcar)' : 'Marcar como comprado'}
                  >
                    {item.checked && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`text-sm font-semibold truncate ${
                          item.checked
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.name}
                      </span>

                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {item.category}
                      </span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-400 mb-1 line-clamp-1">{item.notes}</p>
                    )}

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {item.quantity} {item.unit}
                      </span>

                      {item.price > 0 && (
                        <span>
                          R$ {item.price.toFixed(2)} / {item.unit}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div
                      className={`text-base font-bold font-mono ${
                        item.checked ? 'text-emerald-500 line-through' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      R$ {itemTotal.toFixed(2)}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {item.checked ? 'No Carrinho' : 'A Comprar'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Remover produto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer list actions */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div className="text-slate-500 dark:text-slate-400">
            Mostrando {filteredItems.length} de {items.length} itens
          </div>

          <div className="flex items-center gap-2">
            {inCartItems.length > 0 && (
              <button
                type="button"
                onClick={handleClearBought}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              >
                Limpar Comprados ({inCartItems.length})
              </button>
            )}

            <button
              type="button"
              onClick={handleClearAll}
              className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
            >
              Zerar Toda Lista
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
