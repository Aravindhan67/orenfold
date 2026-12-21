import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/client.js';
import { formatPrice } from '../utils/currency.js';

const CATEGORIES = ['Outerwear', 'Tops', 'Knitwear', 'Bottoms', 'Dresses', 'Accessories'];
const IMAGE_PRESETS = [
  '/images/prod-wool-overcoat.jpg',
  '/images/prod-wool-overcoat-charcoal.jpg',
  '/images/prod-wool-overcoat-espresso.jpg',
  '/images/prod-wool-overcoat-alt.jpg',
  '/images/prod-trench-coat.jpg',
  '/images/prod-linen-overshirt.jpg',
  '/images/prod-linen-overshirt-olive.jpg',
  '/images/prod-linen-overshirt-charcoal.jpg',
  '/images/prod-canvas-jacket.jpg',
  '/images/prod-canvas-jacket-olive.jpg',
  '/images/prod-heavy-tee-bone.jpg',
  '/images/prod-heavy-tee-charcoal.jpg',
  '/images/prod-poplin-shirt.jpg',
  '/images/prod-poplin-shirt-white.jpg',
  '/images/prod-oxford-shirt.jpg',
  '/images/prod-oxford-shirt-blue.jpg',
  '/images/prod-merino-knit.jpg',
  '/images/prod-merino-knit-espresso.jpg',
  '/images/prod-hoodie-taupe.jpg',
  '/images/prod-quarter-zip.jpg',
  '/images/prod-quarter-zip-navy.jpg',
  '/images/prod-cardigan-charcoal.jpg',
  '/images/prod-pleated-trouser.jpg',
  '/images/prod-pleated-trouser-charcoal.jpg',
  '/images/prod-cargo-pant.jpg',
  '/images/prod-cargo-pant-sandstone.jpg',
  '/images/prod-selvedge-denim.jpg',
  '/images/prod-selvedge-denim-black.jpg',
  '/images/prod-linen-pant.jpg',
  '/images/prod-knit-dress.jpg',
  '/images/prod-knit-dress-black.jpg',
  '/images/prod-poplin-dress.jpg',
  '/images/prod-poplin-dress-espresso.jpg',
  '/images/prod-linen-dress.jpg',
  '/images/prod-shift-dress.jpg',
  '/images/prod-canvas-tote.jpg',
  '/images/prod-leather-belt.jpg',
  '/images/prod-leather-belt-black.jpg',
  '/images/prod-wool-scarf.jpg',
  '/images/prod-twill-cap.jpg',
  '/images/prod-twill-cap-charcoal.jpg',
];

const EMPTY_FORM = {
  name: '',
  category: 'Tops',
  gender: 'Unisex',
  price: 2499,
  stock: 25,
  shortDescription: '',
  fabric: '100% Organic Cotton · 260gsm',
  image: '/images/prod-heavy-tee-bone.jpg',
  badge: '',
  featured: false,
  bestseller: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');

  async function refresh() {
    setLoading(true);
    try {
      const res = await api.getProducts();
      setProducts(res.products);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const filtered = products.filter((p) => {
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.fabric.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category,
      gender: product.gender,
      price: product.price,
      stock: product.stock,
      shortDescription: product.shortDescription,
      fabric: product.fabric,
      image: product.images?.[0] || IMAGE_PRESETS[0],
      badge: product.badge || '',
      featured: Boolean(product.featured),
      bestseller: Boolean(product.bestseller),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      name: form.name,
      category: form.category,
      gender: form.gender,
      price: Number(form.price),
      stock: Number(form.stock),
      shortDescription: form.shortDescription,
      description: form.shortDescription,
      fabric: form.fabric,
      badge: form.badge,
      featured: Boolean(form.featured),
      bestseller: Boolean(form.bestseller),
      images: [form.image],
      sizes: form.category === 'Accessories' ? ['One Size'] : ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: 'Studio Default', hex: '#5F5A52', image: form.image }],
    };

    if (editingId) {
      await api.updateProduct(editingId, payload);
      setMessage('Garment updated.');
    } else {
      await api.createProduct(payload);
      setMessage('New garment added to catalog.');
    }
    setModalOpen(false);
    await refresh();
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Remove "${name}" from the storefront catalog?`)) return;
    await api.deleteProduct(id);
    setMessage('Garment deleted.');
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em]">Products</h1>
          <p className="text-[14px] text-[var(--muted)] mt-1">
            Add, edit, or manage stock across {products.length} garments.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="h-10 px-5 bg-[#3a4638] hover:bg-[#2d372b] text-white rounded-sm text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add garment
        </button>
      </div>

      {message && (
        <div className="px-4 py-2.5 bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] text-[13.5px] rounded-sm flex items-center justify-between">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center h-10 px-3 bg-white border border-[var(--line-strong)] rounded-sm">
          <Search className="w-4 h-4 text-[var(--muted)] mr-2 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, category, or fabric…"
            className="flex-1 min-w-0 bg-transparent text-[14px] outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[14px]"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-[var(--muted)] py-8">Loading catalog…</p>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {filtered.map((product) => (
              <div
                key={product._id}
                className="p-4 bg-white border border-[var(--line)] rounded-sm space-y-3"
              >
                <div className="flex gap-3">
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-14 aspect-[3/4] object-cover rounded-sm bg-[var(--surface)] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[15px] leading-snug">{product.name}</p>
                    <p className="text-[12.5px] text-[var(--muted)] mt-0.5">
                      {product.category} · {product.gender}
                    </p>
                    <p className="text-[14px] mt-1 tabular-nums">
                      <span className="font-semibold">{formatPrice(product.price)}</span>
                      <span className="text-[var(--muted)]"> · Stock {product.stock}</span>
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="h-9 px-3 border border-[var(--line-strong)] rounded-sm text-[13px] inline-flex items-center justify-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product._id, product.name)}
                    className="h-9 px-3 border border-[var(--clay)]/40 text-[var(--clay)] rounded-sm text-[13px] inline-flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-[var(--line)] rounded-sm overflow-x-auto">
            <table className="w-full text-[14px] min-w-[720px]">
              <thead className="bg-[var(--surface)]/70 text-left text-[var(--muted)] border-b border-[var(--line)]">
                <tr>
                  <th className="py-3 px-4 font-medium">Garment</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Price</th>
                  <th className="py-3 px-4 font-medium">Stock</th>
                  <th className="py-3 px-4 font-medium">Tags</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filtered.map((product) => (
                  <tr key={product._id} className="hover:bg-[var(--bg)]/70 transition-colors">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="w-10 aspect-[3/4] object-cover rounded-sm bg-[var(--surface)]"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--ink)]">{product.name}</p>
                        <p className="text-[12px] text-[var(--muted)] truncate max-w-[240px]">
                          {product.fabric}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[var(--muted)]">
                      {product.category} · {product.gender}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-medium">{formatPrice(product.price)}</td>
                    <td className="py-3 px-4 tabular-nums">
                      <span
                        className={`px-2 py-0.5 rounded-sm text-[12px] font-medium ${
                          product.stock <= 20
                            ? 'bg-[var(--clay)]/10 text-[var(--clay)]'
                            : 'bg-[var(--surface)] text-[var(--ink)]'
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[12px] text-[var(--muted)]">
                      {[product.featured && 'Featured', product.bestseller && 'Staple', product.badge]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="h-8 px-3 border border-[var(--line-strong)] rounded-sm text-[12.5px] inline-flex items-center gap-1 hover:bg-[var(--surface)]"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product._id, product.name)}
                        className="h-8 px-3 border border-[var(--clay)]/40 text-[var(--clay)] rounded-sm text-[12.5px] inline-flex items-center gap-1 hover:bg-[var(--clay)]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-[2px]">
          <form
            onSubmit={handleSave}
            className="w-full max-w-[560px] bg-white border border-[var(--line)] rounded-sm p-4 sm:p-6 space-y-4 max-h-[92svh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <h2 className="text-[18px] font-medium">
                {editingId ? 'Edit garment' : 'Add new garment'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--surface)] rounded-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium mb-1">Garment name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Department</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                >
                  <option value="Unisex">Unisex</option>
                  <option value="Women">Women</option>
                  <option value="Men">Men</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Price (INR ₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Stock count</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium mb-1">Fabric details</label>
                <input
                  value={form.fabric}
                  onChange={(e) => setForm((f) => ({ ...f, fabric: e.target.value }))}
                  className="w-full h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium mb-1">Short description</label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
                  className="w-full p-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium mb-1">Studio photograph</label>
                <div className="flex items-center gap-3">
                  <img
                    src={form.image}
                    alt="Selected preview"
                    className="w-10 aspect-[3/4] object-cover rounded-sm border border-[var(--line)]"
                  />
                  <select
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    className="flex-1 h-10 px-3 border border-[var(--line-strong)] rounded-sm text-[14px]"
                  >
                    {IMAGE_PRESETS.map((src) => (
                      <option key={src} value={src}>
                        {src.replace('/images/', '')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1 text-[13.5px]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="accent-[#3a4638]"
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) => setForm((f) => ({ ...f, bestseller: e.target.checked }))}
                    className="accent-[#3a4638]"
                  />
                  Core Staple / Bestseller
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[var(--line)]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 px-4 border border-[var(--line-strong)] rounded-sm text-[14px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 bg-[#3a4638] hover:bg-[#2d372b] text-white rounded-sm text-[14px] font-medium"
              >
                {editingId ? 'Save changes' : 'Publish garment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
