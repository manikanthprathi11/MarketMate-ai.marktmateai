import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, Package, Plus, Trash2, X } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { ProductItem, ProductPriority } from '../types';

const PRIORITIES: ProductPriority[] = ['Hero', 'High', 'Medium'];

const EMPTY_FORM = {
  name: '',
  price: '',
  category: '',
  sellingPoints: '',
  priority: 'Hero' as ProductPriority,
};

export function ProductsPage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<'All' | ProductPriority>('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  async function loadProducts() {
    setLoading(true);
    try {
      const { products: data } = await api.getProducts();
      setProducts(data);
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Failed to load catalog',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, [workspaceVersion]);

  const filteredProducts = useMemo(() => {
    if (filterPriority === 'All') return products;
    return products.filter((p) => p.priority === filterPriority);
  }, [products, filterPriority]);

  function startEdit(item: ProductItem) {
    setEditingId(item.id);
    setError('');
    setForm({
      name: item.name,
      price: String(item.price),
      category: item.category,
      sellingPoints: item.sellingPoints,
      priority: item.priority,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setError('');
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Product or service name is required.');
      return;
    }

    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      price: Number(form.price) || 0,
      category: form.category.trim() || 'General',
      sellingPoints: form.sellingPoints.trim(),
      priority: form.priority,
    };

    try {
      if (editingId) {
        const { product } = await api.updateProduct(editingId, payload);
        setProducts((prev) => prev.map((p) => (p.id === editingId ? product : p)));
        pushToast({ type: 'success', title: 'Product Updated', description: product.name });
        setEditingId(null);
      } else {
        const { product } = await api.createProduct(payload);
        setProducts((prev) => [product, ...prev]);
        pushToast({ type: 'success', title: 'Product Added', description: product.name });
      }
      setForm(EMPTY_FORM);
      await refreshOverview();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      setError(msg);
      pushToast({ type: 'error', title: 'Action Failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item: ProductItem) {
    try {
      await api.deleteProduct(item.id);
      setProducts((prev) => prev.filter((p) => p.id !== item.id));
      if (editingId === item.id) cancelEdit();
      await refreshOverview();
      pushToast({ type: 'info', title: 'Product Deleted', description: item.name });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete item.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-label text-[#B794F4]">Step 02 · Catalog</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Products & Services
          </h1>
          <p className="text-sm text-[#A1A1B5] mt-1">
            Highlight your Hero margin-makers so Content Studio, Campaigns, and Offers promote what actually grows profit.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#121218] border border-white/[0.09] self-start sm:self-auto">
          {(['All', ...PRIORITIES] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setFilterPriority(tier)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                filterPriority === tier
                  ? 'bg-[#B794F4] text-[#0B0B10]'
                  : 'text-[#A1A1B5] hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Form */}
        <form onSubmit={handleSubmit} className="bento-card p-6 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Product' : 'Add Product or Service'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                aria-label="Cancel editing product"
                className="text-xs text-[#A1A1B5] hover:text-white inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="prodName" className="block text-xs font-semibold text-[#D0D0DE]">
              Name <span className="text-[#B794F4]">*</span>
            </label>
            <input
              id="prodName"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Jaggery Cold Brew Tonic"
              className="dark-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="prodPrice" className="block text-xs font-semibold text-[#D0D0DE]">
                Price (₹)
              </label>
              <input
                id="prodPrice"
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="240"
                className="dark-input tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prodPriority" className="block text-xs font-semibold text-[#D0D0DE]">
                Priority
              </label>
              <select
                id="prodPriority"
                value={form.priority}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priority: e.target.value as ProductPriority }))
                }
                className="dark-input"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prodCategory" className="block text-xs font-semibold text-[#D0D0DE]">
              Category
            </label>
            <input
              id="prodCategory"
              type="text"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              placeholder="e.g., Signature Beverages"
              className="dark-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prodSellingPoints" className="block text-xs font-semibold text-[#D0D0DE]">
              Key Selling Points
            </label>
            <textarea
              id="prodSellingPoints"
              rows={3}
              value={form.sellingPoints}
              onChange={(e) => setForm((f) => ({ ...f, sellingPoints: e.target.value }))}
              placeholder="What makes customers love this item? Ingredients, speed, uniqueness..."
              className="dark-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-lavender w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            {submitting
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Add to Catalog'}
          </button>
        </form>

        {/* Catalog List */}
        <div className="lg:col-span-8">
          {loading ? (
            <SkeletonLoader rows={4} />
          ) : filteredProducts.length === 0 ? (
            <div className="bento-card p-10 text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#8E8EA6]">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">No products in this view</h3>
              <p className="text-sm text-[#9898AE] max-w-md mx-auto">
                Add your top-selling items on the left or load the Sample Café Demo from the top bar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProducts.map((item) => (
                <article
                  key={item.id}
                  className="bento-card-hover p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-[#9898AE]">
                          <span>{item.category}</span>
                          <span aria-hidden="true"> · </span>
                          <span
                            className={
                              item.priority === 'Hero'
                                ? 'text-[#C4B5FD] font-semibold'
                                : item.priority === 'High'
                                  ? 'text-[#34D399] font-semibold'
                                  : 'text-[#A1A1B5]'
                            }
                          >
                            {item.priority} Priority
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1 leading-snug">
                          {item.name}
                        </h3>
                      </div>
                      <span className="text-lg font-extrabold text-white tabular-nums shrink-0">
                        {formatINR(item.price)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#A1A1B5] leading-relaxed">
                      {item.sellingPoints || 'No selling points added yet.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="btn-ghost-dark inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
