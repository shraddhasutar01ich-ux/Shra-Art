"use client";

import React, { useMemo, useState } from "react";
import { Edit3, FolderTree, Plus, Trash2, Upload, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";

interface AdminProductsTabProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  id: 0,
  name: "",
  sku: "",
  short_description: "",
  description: "",
  category_id: 1,
  subcategory_id: 1,
  price_inr: 999,
  discount_price_inr: "" as string | number,
  stock: 15,
  imagesText: "/images/products/cat-bouquet.jpg",
  sizesText: "Standard, Deluxe",
  colorsText: "Blush Pink, Lavender Mist, Cream Ivory",
  occasionsText: "Birthday, Anniversary, Valentine's Day",
  is_customizable: true,
  allow_photo_upload: true,
  custom_prompt_label: "Name / Message on Gift",
  is_best_seller: false,
  is_new_arrival: true,
  is_featured: false,
  is_active: true,
  prep_days: 2,
};

export function AdminProductsTab({ products, categories, onRefresh }: AdminProductsTabProps) {
  const { showToast } = useStore();
  const [subTab, setSubTab] = useState<"products" | "categories">("products");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Subcategory creator state
  const [newSubCatId, setNewSubCatId] = useState<number>(categories[0]?.id || 1);
  const [newSubName, setNewSubName] = useState("");
  const [newSubDesc, setNewSubDesc] = useState("");

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === Number(form.category_id)) || categories[0],
    [categories, form.category_id]
  );

  const openCreateModal = () => {
    const firstCat = categories[0];
    setForm({
      ...EMPTY_FORM,
      category_id: firstCat?.id || 1,
      subcategory_id: firstCat?.subcategories?.[0]?.id || 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      short_description: p.short_description,
      description: p.description,
      category_id: p.category_id,
      subcategory_id: p.subcategory_id,
      price_inr: p.price_inr,
      discount_price_inr: p.discount_price_inr ?? "",
      stock: p.stock,
      imagesText: p.images.join(", "),
      sizesText: p.sizes.join(", "),
      colorsText: p.colors.join(", "),
      occasionsText: p.occasions.join(", "),
      is_customizable: p.is_customizable,
      allow_photo_upload: p.allow_photo_upload,
      custom_prompt_label: p.custom_prompt_label,
      is_best_seller: p.is_best_seller,
      is_new_arrival: p.is_new_arrival,
      is_featured: p.is_featured,
      is_active: p.is_active,
      prep_days: p.prep_days,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || "Upload failed", "error");
        return;
      }
      setForm((prev) => ({
        ...prev,
        imagesText: prev.imagesText ? `${data.url}, ${prev.imagesText}` : data.url!,
      }));
      showToast("Product image uploaded!");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const splitCsv = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    const payload = {
      name: form.name,
      sku: form.sku,
      short_description: form.short_description,
      description: form.description,
      category_id: Number(form.category_id),
      subcategory_id: Number(form.subcategory_id),
      price_inr: Number(form.price_inr),
      discount_price_inr:
        form.discount_price_inr !== "" && Number(form.discount_price_inr) > 0
          ? Number(form.discount_price_inr)
          : null,
      stock: Number(form.stock),
      images: splitCsv(form.imagesText),
      sizes: splitCsv(form.sizesText),
      colors: splitCsv(form.colorsText),
      occasions: splitCsv(form.occasionsText),
      is_customizable: form.is_customizable,
      allow_photo_upload: form.allow_photo_upload,
      custom_prompt_label: form.custom_prompt_label,
      is_best_seller: form.is_best_seller,
      is_new_arrival: form.is_new_arrival,
      is_featured: form.is_featured,
      is_active: form.is_active,
      prep_days: Number(form.prep_days),
    };

    try {
      const url = form.id ? `/api/admin/products/${form.id}` : "/api/admin/products";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error || "Could not save product", "error");
        return;
      }
      setModalOpen(false);
      await onRefresh();
      showToast(form.id ? "Product updated!" : "New product added!");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      showToast(`Deleted "${name}"`, "info");
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/subcategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_id: Number(newSubCatId),
        name: newSubName,
        description: newSubDesc,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(d.error || "Failed to add subcategory", "error");
      return;
    }
    setNewSubName("");
    setNewSubDesc("");
    await onRefresh();
    showToast("Subcategory added!");
  };

  const handleDeleteSubcategory = async (id: number) => {
    const res = await fetch(`/api/admin/subcategories/${id}`, { method: "DELETE" });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(d.error || "Cannot delete subcategory", "error");
      return;
    }
    await onRefresh();
    showToast("Subcategory removed", "info");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("products")}
            className={`rounded-full px-5 py-2 text-xs font-semibold border ${
              subTab === "products"
                ? "bg-blush-600 text-white border-blush-600"
                : "bg-white text-ink-secondary border-blush-200"
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("categories")}
            className={`rounded-full px-5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 ${
              subTab === "categories"
                ? "bg-blush-600 text-white border-blush-600"
                : "bg-white text-ink-secondary border-blush-200"
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" /> Categories &amp; Subcategories (
            {categories.length})
          </button>
        </div>

        {subTab === "products" && (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-berry rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </button>
        )}
      </div>

      {subTab === "products" ? (
        <div className="bg-white rounded-3xl border border-blush-200/70 shadow-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-50 border-b border-blush-200/60 text-ink-muted uppercase">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price / Discount</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Badges</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blush-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-cream-50/70">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover border border-blush-100 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-ink">{p.name}</p>
                        <p className="text-[11px] text-ink-muted">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-ink">{p.category_name}</p>
                    <p className="text-[11px] text-ink-muted">{p.subcategory_name}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-blush-600">
                      {formatINR(p.discount_price_inr || p.price_inr)}
                    </p>
                    {p.discount_price_inr && (
                      <p className="text-[11px] text-ink-muted line-through">
                        {formatINR(p.price_inr)}
                      </p>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        p.stock <= 5
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {p.stock} left
                    </span>
                  </td>
                  <td className="p-4 space-x-1">
                    {p.is_best_seller && (
                      <span className="px-2 py-0.5 rounded-full bg-blush-100 text-blush-600 font-semibold">
                        Best
                      </span>
                    )}
                    {p.is_customizable && (
                      <span className="px-2 py-0.5 rounded-full bg-lavender-100 text-ink font-semibold">
                        Custom
                      </span>
                    )}
                    {!p.is_active && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blush-50 text-blush-600 font-semibold hover:bg-blush-100"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      className="inline-flex items-center p-1.5 rounded-full text-ink-muted hover:text-red-600"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-3xl p-5 border border-blush-200/70 shadow-card space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">{cat.name}</h3>
                      <p className="text-xs text-ink-muted">
                        {cat.subcategories?.length || 0} subcategories • {cat.product_count ?? 0}{" "}
                        products
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(cat.subcategories || []).map((sub) => (
                    <span
                      key={sub.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-50 border border-blush-200 text-xs text-ink"
                    >
                      {sub.name}
                      <button
                        type="button"
                        onClick={() => handleDeleteSubcategory(sub.id)}
                        className="text-ink-muted hover:text-red-600"
                        title="Remove subcategory (if empty)"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddSubcategory}
            className="lg:col-span-4 bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-3 self-start"
          >
            <h3 className="font-display text-2xl font-bold text-ink">Add Subcategory</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Parent Category</label>
              <select
                value={newSubCatId}
                onChange={(e) => setNewSubCatId(Number(e.target.value))}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Subcategory Name *</label>
              <input
                required
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
                placeholder="e.g., Dried Lavender Bouquets"
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Short Description</label>
              <textarea
                rows={2}
                value={newSubDesc}
                onChange={(e) => setNewSubDesc(e.target.value)}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-sm"
              />
            </div>
            <button type="submit" className="btn-berry w-full rounded-full py-2.5 text-xs font-semibold">
              Create Subcategory
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-blush-200 shadow-glow space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-3xl font-bold text-ink">
                {form.id ? "Edit Handmade Gift" : "Add New Handmade Gift"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full bg-blush-50 text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Product Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Category *</label>
                <select
                  value={form.category_id}
                  onChange={(e) => {
                    const catId = Number(e.target.value);
                    const catObj = categories.find((c) => c.id === catId);
                    setForm({
                      ...form,
                      category_id: catId,
                      subcategory_id: catObj?.subcategories?.[0]?.id || form.subcategory_id,
                    });
                  }}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Subcategory *</label>
                <select
                  value={form.subcategory_id}
                  onChange={(e) => setForm({ ...form, subcategory_id: Number(e.target.value) })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
                >
                  {(activeCategory?.subcategories || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Price (₹) *</label>
                <input
                  required
                  type="number"
                  value={form.price_inr}
                  onChange={(e) => setForm({ ...form, price_inr: Number(e.target.value) })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Discount Price (₹ optional)</label>
                <input
                  type="number"
                  value={form.discount_price_inr}
                  onChange={(e) => setForm({ ...form, discount_price_inr: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Stock Quantity *</label>
                <input
                  required
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">SKU</label>
                <input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="SA-GIFT-01"
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Short Description</label>
                <input
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold">Product Image URLs (comma-separated) *</label>
                  <label className="btn-blush cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  required
                  value={form.imagesText}
                  onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Sizes (comma-separated)</label>
                <input
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Colors (comma-separated)</label>
                <input
                  value={form.colorsText}
                  onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Occasions (comma-separated)</label>
                <input
                  value={form.occasionsText}
                  onChange={(e) => setForm({ ...form, occasionsText: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Customization Prompt Label</label>
                <input
                  value={form.custom_prompt_label}
                  onChange={(e) => setForm({ ...form, custom_prompt_label: e.target.value })}
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                {[
                  { key: "is_customizable" as const, label: "Allow Text Customization" },
                  { key: "allow_photo_upload" as const, label: "Allow Customer Photo Upload" },
                  { key: "is_best_seller" as const, label: "Best Seller" },
                  { key: "is_new_arrival" as const, label: "New Arrival" },
                  { key: "is_featured" as const, label: "Featured" },
                  { key: "is_active" as const, label: "Visible in Store" },
                ].map((chk) => (
                  <label key={chk.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[chk.key]}
                      onChange={(e) => setForm({ ...form, [chk.key]: e.target.checked })}
                      className="accent-[#8B3A52]"
                    />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-blush-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-blush rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-berry rounded-full px-6 py-2.5 text-xs font-semibold"
              >
                {saving ? "Saving..." : form.id ? "Update Product" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
