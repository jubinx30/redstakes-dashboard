import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  MapPin,
  Trophy,
  CheckCircle2,
  Activity,
  Sparkles,
  Radio,
  Sun,
  Moon,
  Sliders,
  ShieldCheck,
  Shield,
  CreditCard,
  Search,
  MoreVertical,
  MoreHorizontal,
  X,
  Pencil,
  Eye,
  Trash2,
  Upload,
  Link2,
  Check,
  Tag,
  LayoutGrid,
  List,
  Download,
  Package,
} from 'lucide-react';
import { ImpactRadarSVG } from '../charts/Charts';
import { RSG_CLUB_TIERS, RSG_POLICIES } from '../../data/dashboardData';

export function ProShopView({
  products,
  searchQuery,
  onOpenAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const fileInputRef = useRef(null);

  const categories = ['All', 'Studios', 'Monitors', 'Bays', 'Gear'];
  const effectiveSearch = (localSearch || searchQuery).trim().toLowerCase();

  const getItemCode = (p, idx) => {
    if (p.itemCode) return p.itemCode;
    const prefix = p.category ? p.category.slice(0, 3).toUpperCase() : 'RSG';
    return `RSG-${prefix}-${String(idx + 1).padStart(2, '0')}`;
  };

  const getItemNum = (p, idx) => p.itemNumber || `#${String(idx + 1).padStart(3, '0')}`;

  const filtered = products
    .map((p, idx) => ({
      ...p,
      _itemNum: getItemNum(p, idx),
      _itemCode: getItemCode(p, idx),
      _gallery: p.gallery && p.gallery.length > 0 ? p.gallery : [p.image],
    }))
    .filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchStock =
        stockFilter === 'All' ||
        (stockFilter === 'In Stock' && p.stock > 5) ||
        (stockFilter === 'Low Stock' && p.stock <= 5);
      const matchSearch =
        !effectiveSearch ||
        p.title.toLowerCase().includes(effectiveSearch) ||
        p.tagline.toLowerCase().includes(effectiveSearch) ||
        p.category.toLowerCase().includes(effectiveSearch) ||
        p._itemNum.toLowerCase().includes(effectiveSearch) ||
        p._itemCode.toLowerCase().includes(effectiveSearch);
      return matchCat && matchStock && matchSearch;
    });

  const openDrawer = (product, startInEditMode = false) => {
    setOpenMenuId(null);
    setSelectedProduct(product);
    setEditForm({
      ...product,
      itemNumber: product._itemNum,
      itemCode: product._itemCode,
      gallery: product._gallery,
    });
    setImageUrlInput('');
    setIsEditing(startInEditMode);
  };

  const closeDrawer = () => {
    setSelectedProduct(null);
    setIsEditing(false);
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url || !editForm) return;
    setEditForm((prev) => ({
      ...prev,
      image: prev.gallery?.length ? prev.image : url,
      gallery: [...(prev.gallery || []), url],
    }));
    setImageUrlInput('');
  };

  const handleUploadFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editForm) return;
    const newUrls = files.map((file) => URL.createObjectURL(file));
    setEditForm((prev) => ({
      ...prev,
      image: prev.gallery?.length ? prev.image : newUrls[0],
      gallery: [...(prev.gallery || []), ...newUrls],
    }));
    e.target.value = '';
  };

  const handleRemoveGalleryImage = (idxToRemove) => {
    setEditForm((prev) => {
      const nextGallery = (prev.gallery || []).filter((_, i) => i !== idxToRemove);
      return {
        ...prev,
        gallery: nextGallery,
        image: nextGallery[0] || '/images/shop/pro-studio-club.png',
      };
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm) return;
    const primaryImage = (editForm.gallery && editForm.gallery[0]) || editForm.image;
    const { _itemNum, _itemCode, _gallery, ...cleanForm } = editForm;
    const updated = {
      ...cleanForm,
      image: primaryImage,
      price: Number(editForm.price) || 0,
      stock: Number(editForm.stock) || 0,
    };
    onUpdateProduct(updated);
    setSelectedProduct({
      ...updated,
      _itemNum: updated.itemNumber || _itemNum,
      _itemCode: updated.itemCode || _itemCode,
      _gallery: updated.gallery || _gallery || [primaryImage],
    });
    setIsEditing(false);
  };

  const handleDelete = (productId) => {
    setOpenMenuId(null);
    setSelectedIds((prev) => prev.filter((id) => id !== productId));
    if (selectedProduct?.id === productId) {
      closeDrawer();
    }
    onDeleteProduct(productId);
  };

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filtered.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filtered.map((p) => p.id)])));
    }
  };

  const toggleSelectOne = (productId) => {
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleExportCsv = () => {
    const rowsToExport =
      selectedIds.length > 0 ? filtered.filter((p) => selectedIds.includes(p.id)) : filtered;
    const headers = ['Item #', 'Title', 'Category', 'Item Code', 'Price', 'Stock', 'Status'];
    const csvLines = [
      headers.join(','),
      ...rowsToExport.map((p) =>
        [
          p._itemNum,
          `"${String(p.title || '').replace(/"/g, '""')}"`,
          p.category,
          p._itemCode,
          Number(p.price || 0).toFixed(2),
          p.stock >= 500 ? 'Unlimited' : p.stock,
          p.stock <= 5 ? 'Low Stock' : 'Active',
        ].join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'red-stakes-products.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderActionMenu = (product, positionClass = 'top-9') => (
    <>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenMenuId(null);
        }}
        className="fixed inset-0 z-30"
      />
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute right-0 ${positionClass} z-40 w-44 rounded-xl bg-[var(--bg-card-solid)] border border-[var(--border-strong)] shadow-2xl py-1.5 text-left`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDrawer(product, false);
          }}
          className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          View Details
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDrawer(product, true);
          }}
          className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          Edit Product
        </button>
        <div className="my-1 border-t border-[var(--border-subtle)]" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(product.id);
          }}
          className="w-full px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 flex items-center gap-2.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
           
          </div>
        </div>
      </div>

      {/* Search, Filters, View Toggle & Export Bar */}
      <div className="glass-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <button
            type="button"
            onClick={toggleSelectAll}
            disabled={filtered.length === 0}
            className={`inline-flex items-center gap-2 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              allFilteredSelected
                ? 'text-[var(--text-primary)] bg-black/5 dark:bg-white/10'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <input
              type="checkbox"
              checked={allFilteredSelected}
              readOnly
              tabIndex={-1}
              className="w-4 h-4 rounded border-[var(--border-strong)] accent-red-600 pointer-events-none"
            />
            <span>{selectedIds.length > 0 ? `${selectedIds.length} selected` : 'Select all'}</span>
          </button>

          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by product name, SKU, item #..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2 rounded-xl glass-elevated text-sm font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl glass-elevated text-sm font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="All">All Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock (≤ 5)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl glass-elevated border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="List view"
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="glass-btn glass-btn-secondary px-3.5 py-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>

          <button
            type="button"
            onClick={onOpenAddProduct}
            className="glass-btn glass-btn-primary px-4 py-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Select All Bar (matching reference card layout) */}
    

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">No matching products found</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Try adjusting your search query, category, or stock status filter.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* 5-Column Product Card Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filtered.map((product) => {
            const isSelected = selectedIds.includes(product.id);
            const isLowStock = product.stock <= 5;

            return (
              <div
                key={product.id}
                onClick={() => openDrawer(product)}
                className={`glass-card rounded-2xl p-3.5 flex flex-col justify-between cursor-pointer hover:border-[var(--border-strong)] transition-all relative ${
                  isSelected ? 'ring-2 ring-red-500/60 border-red-500/40' : ''
                }`}
              >
                {/* Top Controls: Checkbox + Status + 3-Dot Menu */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleSelectOne(product.id)}
                      aria-label={`Select ${product.title}`}
                      className="w-4 h-4 rounded border-[var(--border-strong)] accent-red-600 cursor-pointer"
                    />

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase border ${
                          isLowStock
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                        }`}
                      >
                        {isLowStock ? 'LOW STOCK' : 'ACTIVE'}
                      </span>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === product.id ? null : product.id);
                          }}
                          className="p-1 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                          aria-label="Product actions"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>

                        {openMenuId === product.id && renderActionMenu(product, 'top-8')}
                      </div>
                    </div>
                  </div>

                  {/* Product Image Container */}
                  <div className="relative h-40 rounded-xl bg-white/95 dark:bg-black/25 border border-[var(--border-subtle)] overflow-hidden mb-3">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                      {product.badge && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold tracking-wide uppercase shadow-sm">
                          {product.badge}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold tracking-wide uppercase shadow-sm">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  {/* Title & SKU */}
                  <h3 className="font-semibold text-sm text-[var(--text-primary)] line-clamp-2 leading-snug">
                    {product.title}
                  </h3>
                  <div className="text-[11px] font-mono-tech text-[var(--text-muted)] mt-1 truncate">
                    SKU: {product._itemCode} • {product._itemNum}
                  </div>
                </div>

                {/* Price & Stock Footer */}
                <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-base font-bold font-mono-tech text-[var(--text-primary)]">
                      ${Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {product.sensorBadge}
                    </div>
                  </div>

                  <div
                    className={`text-xs font-semibold whitespace-nowrap ${
                      isLowStock
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {product.stock >= 500 ? 'Unlimited' : `${product.stock} in stock`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Tabular View */
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-3 px-4">ITEM #</th>
                  <th className="py-3 px-4">PRODUCT NAME</th>
                  <th className="py-3 px-4">CATEGORY</th>
                  <th className="py-3 px-4">ITEM CODE</th>
                  <th className="py-3 px-4">PRICE</th>
                  <th className="py-3 px-4">INVENTORY STOCK</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm sm:text-[15px]">
                {filtered.map((product, idx) => (
                  <tr
                    key={product.id}
                    onClick={() => openDrawer(product)}
                    className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono-tech font-semibold text-[var(--text-secondary)] whitespace-nowrap">
                      {product._itemNum}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[240px]">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-10 h-10 rounded-lg object-cover border border-[var(--border-subtle)] bg-black/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--text-primary)] truncate">
                            {product.title}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] truncate">
                            {product.tagline} • {product.sensorBadge}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                      {product.category}
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                      {product._itemCode}
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech font-bold text-[var(--text-primary)] whitespace-nowrap">
                      ${Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap">
                      {product.stock >= 500 ? 'Unlimited' : `${product.stock} ${product.stock === 1 ? 'unit' : 'units'}`}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${product.stock <= 5
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                          }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {product.stock <= 5 ? 'Low Stock' : 'Active'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === product.id ? null : product.id);
                          }}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                          aria-label="Product actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {openMenuId === product.id &&
                          renderActionMenu(
                            product,
                            filtered.length > 3 && idx >= filtered.length - 2 ? 'bottom-10' : 'top-10'
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Right Slide-Over Drawer for Product Inspection & Editing */}
      {selectedProduct && (
        <SideDrawer
          badge={isEditing ? null : `ITEM ${selectedProduct._itemNum}`}
          subtitleBadge={
            isEditing
              ? `Item ${selectedProduct._itemNum}`
              : `${selectedProduct.category} • ${selectedProduct._itemCode}`
          }
          title={isEditing ? 'Edit Product' : selectedProduct.title}
          subtitle={
            isEditing
              ? `Update details for Item ${selectedProduct._itemNum}: ${selectedProduct.title}`
              : undefined
          }
          onClose={closeDrawer}
          footer={
            !isEditing || !editForm ? (
              <>
                <button
                  key="close-product-btn"
                  type="button"
                  onClick={closeDrawer}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Close
                </button>
                <button
                  key="edit-product-btn"
                  type="button"
                  onClick={() => openDrawer(selectedProduct, true)}
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Product
                </button>
              </>
            ) : (
              <>
                <button
                  key="cancel-edit-product-btn"
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  key="save-product-btn"
                  type="submit"
                  form="edit-product-form"
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  SAVE PRODUCT
                </button>
              </>
            )
          }
        >
          {!isEditing || !editForm ? (
            <>
              {/* Product Image Card */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden relative">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.title}
                  className="w-full h-80 object-cover"
                />
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/85 text-white text-xs font-semibold">
                  {selectedProduct.badge}
                </span>
              </div>

              {/* Price & Sensor Banner */}
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
                    PRO SHOP LISTED PRICE
                  </div>
                  <div className="text-2xl font-bold font-mono-tech text-[var(--text-primary)] mt-0.5">
                    ${Number(selectedProduct.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
                    SENSOR / EDITION
                  </div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {selectedProduct.sensorBadge}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedProduct.deliveryStatus}
                  </div>
                </div>
              </div>

              {/* Specs Dossier */}
              <div className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                <div className="px-4 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                    STUDIO &amp; HARDWARE DOSSIER
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    Active
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-subtle)] text-sm">
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      ITEM NUMBER
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--text-primary)]">
                      {selectedProduct._itemNum}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      ITEM CODE
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--text-primary)]">
                      {selectedProduct._itemCode}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      TAGLINE
                    </span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedProduct.tagline}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      STOCK UNITS
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--text-primary)]">
                      {selectedProduct.stock >= 500 ? 'Unlimited' : selectedProduct.stock}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      REQUIREMENTS
                    </span>
                    <span className="text-[var(--text-secondary)] text-right">
                      {selectedProduct.requirements}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <form id="edit-product-form" onSubmit={handleSaveEdit} className="space-y-5">
              {/* Product Images & Gallery Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                    PRODUCT IMAGES &amp; GALLERY ({(editForm.gallery || []).length})
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {(editForm.gallery || []).length} Photo{(editForm.gallery || []).length === 1 ? '' : 's'} Uploaded
                  </span>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--text-secondary)] font-medium">
                      Gallery Photos (First image is Primary Cover)
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadFiles}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="glass-btn glass-btn-primary px-3 py-1.5 text-xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload More
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {(editForm.gallery || []).map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="relative aspect-square rounded-xl border border-[var(--border-subtle)] bg-white overflow-hidden group"
                      >
                        <img
                          src={imgUrl}
                          alt={`Gallery ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/90 text-white text-[10px] font-bold">
                            PRIMARY
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(idx)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/90 text-red-600 shadow hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-red-500/50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Photo</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)] mb-1.5">
                      <Link2 className="w-3.5 h-3.5" />
                      OR ADD IMAGE VIA DIRECT WEB LINK
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://.../studio-photo.jpg"
                        className="flex-1 px-3 py-1.5 rounded-xl glass-card text-xs text-[var(--text-primary)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="glass-btn glass-btn-secondary px-3 py-1.5 text-xs shrink-0"
                      >
                        + Add Link
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Information Section */}
              <div className="space-y-3 pt-1">
                <div className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                  PRODUCT INFORMATION
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    PRODUCT NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      TAGLINE
                    </label>
                    <input
                      type="text"
                      value={editForm.tagline || ''}
                      onChange={(e) => setEditForm({ ...editForm, tagline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      BADGE LABEL
                    </label>
                    <input
                      type="text"
                      value={editForm.badge || ''}
                      onChange={(e) => setEditForm({ ...editForm, badge: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      ITEM NUMBER *
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.itemNumber || ''}
                      onChange={(e) => setEditForm({ ...editForm, itemNumber: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      ITEM CODE
                    </label>
                    <input
                      type="text"
                      value={editForm.itemCode || ''}
                      onChange={(e) => setEditForm({ ...editForm, itemCode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      CATEGORY *
                    </label>
                    <select
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    >
                      <option value="Studios">Studios</option>
                      <option value="Monitors">Monitors</option>
                      <option value="Bays">Bays</option>
                      <option value="Gear">Gear</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      PRICE (USD) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editForm.price}
                      onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      INVENTORY STOCK *
                    </label>
                    <input
                      type="number"
                      required
                      value={editForm.stock}
                      onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                      SENSOR / SPEC
                    </label>
                    <input
                      type="text"
                      value={editForm.sensorBadge || ''}
                      onChange={(e) => setEditForm({ ...editForm, sensorBadge: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    DELIVERY STATUS
                  </label>
                  <input
                    type="text"
                    value={editForm.deliveryStatus || ''}
                    onChange={(e) => setEditForm({ ...editForm, deliveryStatus: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    SPACE &amp; SYSTEM REQUIREMENTS
                  </label>
                  <input
                    type="text"
                    value={editForm.requirements || ''}
                    onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
            </form>
          )}
        </SideDrawer>
      )}
    </div>
  );
}

export function SideDrawer({ badge, subtitleBadge, title, subtitle, onClose, children, footer }) {
  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[662px] h-full bg-[var(--bg-card-solid)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col justify-between overflow-hidden"
      >
        <div
          className="px-6 py-5 text-white flex items-start justify-between gap-4 shrink-0"
          style={{
            background:
              'radial-gradient(circle at 15% 20%, rgba(220, 38, 38, 0.35) 0%, transparent 55%), linear-gradient(135deg, #121722 0%, #1f2634 100%)',
          }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {badge && (
                <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-bold font-mono-tech">
                  {badge}
                </span>
              )}
              {subtitleBadge && <span className="text-slate-300">{subtitleBadge}</span>}
            </div>
            <h3 className="text-lg font-bold text-white mt-2 leading-snug">{title}</h3>
            {subtitle && <p className="text-xs text-slate-300 mt-0.5 truncate">{subtitle}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card-solid)] flex items-center justify-between gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export function CoursesClubView({
  courses,
  clubEvents,
  bays = [],
  onOpenAddCourse,
  onOpenAddEvent,
  onUpdateCourse,
  onUpdateClubEvent,
}) {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedBayId, setSelectedBayId] = useState(bays[0]?.id || 'BAY-01');
  const [launchedNotice, setLaunchedNotice] = useState('');
  const [editingCourse, setEditingCourse] = useState(false);
  const [courseForm, setCourseForm] = useState(null);

  const [selectedEvent, setSelectedEvent] = useState(null);

  const openCourseDrawer = (course) => {
    setSelectedCourse(course);
    setCourseForm({ ...course });
    setEditingCourse(false);
    setLaunchedNotice('');
  };

  const handleLaunchCourse = () => {
    if (!selectedCourse) return;
    const updated = { ...selectedCourse, plays: (selectedCourse.plays || 0) + 1 };
    onUpdateCourse?.(updated);
    setSelectedCourse(updated);
    setLaunchedNotice(`Launched on ${selectedBayId} • LiDAR 4K loaded`);
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    if (!courseForm) return;
    const updated = { ...courseForm, par: Number(courseForm.par) || 72 };
    onUpdateCourse?.(updated);
    setSelectedCourse(updated);
    setEditingCourse(false);
  };

  return (
    <div className="space-y-6">
      {/* RSG Club Lifetime Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-red-500">
        <div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/25">
            RSG CLUB LIFETIME • ZERO ANNUAL FEES
          </span>
          <h2 className="text-lg font-bold text-[var(--text-primary)] mt-2">
            4K LiDAR Courses &amp; Live Wager Club Platform
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            All 36+ flagship courses, 4 driving ranges, weekly wager matches, and charity tournaments — $750 one-time or included free in Club Edition Studios.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-2xl font-bold font-mono-tech text-emerald-400">$750</div>
            <div className="text-xs text-[var(--text-muted)]">Lifetime License</div>
          </div>
        </div>
      </div>

      {/* RSG Club Core vs. Premium/Lifetime Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {RSG_CLUB_TIERS.map((tier, idx) => (
          <div
            key={tier.id}
            className={`glass-card rounded-2xl p-5 border-t-2 ${idx === 1 ? 'border-t-emerald-400' : 'border-t-slate-400/50'
              }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="text-base font-bold text-[var(--text-primary)]">{tier.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{tier.sublabel}</div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-mono-tech font-bold border shrink-0 ${idx === 1
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                  : 'bg-slate-500/15 text-[var(--text-secondary)] border-slate-500/25'
                  }`}
              >
                {tier.priceLabel}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-secondary)]">
              {tier.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Courses Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            4K LiDAR Course Library ({courses.length})
          </h3>
          <button
            onClick={onOpenAddCourse}
            className="glass-btn glass-btn-primary px-3.5 py-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Course
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div
              key={course.id}
              onClick={() => openCourseDrawer(course)}
              className="glass-card glass-card-hover rounded-2xl overflow-hidden cursor-pointer"
            >
              <div className="relative h-40">
                <img
                  src={course.image}
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 backdrop-blur-md">
                  {course.badge}
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-base font-bold text-white">{course.name}</div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="w-3 h-3 text-red-400" />
                    {course.location}
                  </div>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between text-sm">
                <div className="space-y-0.5">
                  <div className="text-[var(--text-secondary)] font-semibold">
                    Par {course.par} • {course.yardage}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {course.difficulty}
                  </div>
                </div>
                <div className="text-right font-mono-tech">
                  <div className="font-bold text-[var(--text-primary)]">
                    {course.plays.toLocaleString()}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">Total Rounds</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Club Events */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Active RSG Club Events ({clubEvents.length})
          </h3>
          <button
            onClick={onOpenAddEvent}
            className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-sm"
          >
            <Plus className="w-3.5 h-3.5 text-red-400" />
            Add Club Event
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {clubEvents.map((ev) => (
            <div
              key={ev.id}
              onClick={() => setSelectedEvent(ev)}
              className="p-4 rounded-xl glass-elevated hover:border-[var(--border-strong)] transition-all flex items-center justify-between gap-3 cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  {ev.title}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  {ev.course} • {ev.meta}
                </div>
                <div className="text-xs text-emerald-400 font-semibold mt-1">
                  Lead: {ev.lead} • {ev.players} players
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-base font-bold font-mono-tech text-amber-400">
                  {ev.prizePool}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Ends in {ev.timeRemaining}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Course Detail & Bay Launch Drawer */}
      {selectedCourse && (
        <SideDrawer
          badge={selectedCourse.badge}
          subtitleBadge={selectedCourse.location}
          title={selectedCourse.name}
          subtitle={`Par ${selectedCourse.par} • ${selectedCourse.yardage} • ${selectedCourse.difficulty}`}
          onClose={() => setSelectedCourse(null)}
          footer={
            !editingCourse ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCourseForm({ ...selectedCourse });
                    setEditingCourse(true);
                  }}
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Course
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditingCourse(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="edit-course-form"
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Course
                </button>
              </>
            )
          }
        >
          {!editingCourse ? (
            <>
              <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)]">
                <img
                  src={selectedCourse.image}
                  alt={selectedCourse.name}
                  className="w-full h-72 object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl glass-elevated">
                  <div className="text-xs text-[var(--text-muted)]">PAR</div>
                  <div className="text-lg font-bold font-mono-tech">{selectedCourse.par}</div>
                </div>
                <div className="p-3 rounded-xl glass-elevated">
                  <div className="text-xs text-[var(--text-muted)]">YARDAGE</div>
                  <div className="text-lg font-bold font-mono-tech">{selectedCourse.yardage}</div>
                </div>
                <div className="p-3 rounded-xl glass-elevated">
                  <div className="text-xs text-[var(--text-muted)]">ROUNDS</div>
                  <div className="text-lg font-bold font-mono-tech">
                    {selectedCourse.plays.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  LAUNCH COURSE ON STUDIO BAY
                </div>
                <select
                  value={selectedBayId}
                  onChange={(e) => setSelectedBayId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-card text-sm text-[var(--text-primary)] focus:outline-none"
                >
                  {bays.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} — {b.name} ({b.status})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleLaunchCourse}
                  className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
                >
                  <Radio className="w-4 h-4" />
                  Push to {selectedBayId}
                </button>
                {launchedNotice && (
                  <div className="text-xs font-semibold text-emerald-500 text-center">
                    {launchedNotice}
                  </div>
                )}
              </div>
            </>
          ) : (
            <form id="edit-course-form" onSubmit={handleSaveCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={courseForm.location}
                  onChange={(e) => setCourseForm({ ...courseForm, location: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Par
                  </label>
                  <input
                    type="number"
                    required
                    value={courseForm.par}
                    onChange={(e) => setCourseForm({ ...courseForm, par: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Yardage
                  </label>
                  <input
                    type="text"
                    required
                    value={courseForm.yardage}
                    onChange={(e) => setCourseForm({ ...courseForm, yardage: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Difficulty
                </label>
                <input
                  type="text"
                  value={courseForm.difficulty}
                  onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </form>
          )}
        </SideDrawer>
      )}

      {/* Club Event Management Drawer */}
      {selectedEvent && (
        <SideDrawer
          badge={selectedEvent.status || 'Live'}
          subtitleBadge={selectedEvent.course}
          title={selectedEvent.title}
          subtitle={selectedEvent.meta}
          onClose={() => setSelectedEvent(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">PRIZE POOL</div>
              <div className="text-xl font-bold font-mono-tech text-amber-400 mt-1">
                {selectedEvent.prizePool}
              </div>
            </div>
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">ENTRANTS</div>
              <div className="text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
                {selectedEvent.players}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Current Leader</span>
              <span className="font-bold text-emerald-400">{selectedEvent.lead}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Time Remaining</span>
              <span className="font-mono-tech font-semibold">{selectedEvent.timeRemaining}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                const updated = {
                  ...selectedEvent,
                  players: selectedEvent.players + 1,
                };
                onUpdateClubEvent?.(updated);
                setSelectedEvent(updated);
              }}
              className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
            >
              <Plus className="w-4 h-4" />
              Register New Entrant (+1 Player)
            </button>
            <button
              type="button"
              onClick={() => {
                const nextStatus = selectedEvent.status === 'Paused' ? 'Live' : 'Paused';
                const updated = { ...selectedEvent, status: nextStatus };
                onUpdateClubEvent?.(updated);
                setSelectedEvent(updated);
              }}
              className="w-full glass-btn glass-btn-secondary py-2.5 text-sm"
            >
              {selectedEvent.status === 'Paused' ? 'Resume Event' : 'Pause Event'}
            </button>
          </div>
        </SideDrawer>
      )}
    </div>
  );
}

export function OrdersView({
  orders,
  searchQuery,
  onToggleOrderStatus,
  onSetOrderStatus,
  onOpenRecordSettlement,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [receiptSent, setReceiptSent] = useState(false);
  const statuses = ['All', 'Paid', 'Pending', 'In Production'];

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'All' || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.product.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleStatusChange = (orderId, nextStatus) => {
    if (onSetOrderStatus) {
      onSetOrderStatus(orderId, nextStatus);
    } else {
      onToggleOrderStatus(orderId);
    }
    setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold cursor-pointer ${statusFilter === st ? 'glass-btn-primary' : 'glass-btn-secondary'
                }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          onClick={onOpenRecordSettlement}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm"
        >
          <CreditCard className="w-4 h-4" />
          Record Studio Settlement
        </button>
      </div>

      <div className="glass-card rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <th className="py-3 pr-4">ORDER #</th>
              <th className="py-3 pr-4">GOLFER / BUYER</th>
              <th className="py-3 pr-4">PRODUCT / PACKAGE</th>
              <th className="py-3 pr-4">METHOD</th>
              <th className="py-3 pr-4">AMOUNT</th>
              <th className="py-3 pr-4">STATUS</th>
              <th className="py-3 pr-4">DATE</th>
              <th className="py-3 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-sm sm:text-[15px]">
            {filtered.map((order) => (
              <tr
                key={order.id}
                onClick={() => {
                  setSelectedOrder(order);
                  setReceiptSent(false);
                }}
                className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <td className="py-3.5 pr-4 font-mono-tech font-semibold whitespace-nowrap">
                  {order.id}
                </td>
                <td className="py-3.5 pr-4 whitespace-nowrap">
                  <div className="font-semibold text-[var(--text-primary)]">{order.customer}</div>
                  <div className="text-xs text-[var(--text-muted)]">{order.email}</div>
                </td>
                <td className="py-3.5 pr-4 text-[var(--text-secondary)] max-w-[240px] truncate">
                  {order.product}
                </td>
                <td className="py-3.5 pr-4 text-[var(--text-muted)] whitespace-nowrap">
                  {order.paymentMethod}
                </td>
                <td className="py-3.5 pr-4 font-mono-tech font-bold text-[var(--text-primary)] whitespace-nowrap">
                  ${Number(order.amount).toLocaleString()}
                </td>
                <td className="py-3.5 pr-4 whitespace-nowrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${order.status === 'Paid'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                      : order.status === 'In Production'
                        ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25'
                        : 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                      }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="py-3.5 pr-4 font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                  {order.date}
                </td>
                <td className="py-3.5 text-right whitespace-nowrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleOrderStatus(order.id);
                    }}
                    className="glass-btn glass-btn-secondary px-3 py-1 text-xs"
                  >
                    {order.status === 'Paid' ? 'Reopen' : 'Mark Paid'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <SideDrawer
          badge={selectedOrder.status}
          subtitleBadge={selectedOrder.date}
          title={selectedOrder.id}
          subtitle={selectedOrder.customer}
          onClose={() => setSelectedOrder(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase text-[var(--text-muted)]">
                SETTLEMENT AMOUNT
              </div>
              <div className="text-2xl font-bold font-mono-tech text-[var(--text-primary)] mt-0.5">
                ${Number(selectedOrder.amount).toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold uppercase text-[var(--text-muted)]">METHOD</div>
              <div className="text-sm font-semibold text-[var(--text-primary)] mt-1">
                {selectedOrder.paymentMethod}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] text-sm">
            <div className="px-4 py-3 flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Buyer</span>
              <span className="font-semibold text-right">{selectedOrder.customer}</span>
            </div>
            <div className="px-4 py-3 flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Email</span>
              <span className="text-right">{selectedOrder.email}</span>
            </div>
            <div className="px-4 py-3 flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Package</span>
              <span className="font-semibold text-right">{selectedOrder.product}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              UPDATE SETTLEMENT STATUS
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['Paid', 'In Production', 'Pending'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, st)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold cursor-pointer ${selectedOrder.status === st ? 'glass-btn-primary' : 'glass-btn-secondary'
                    }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setReceiptSent(true)}
              className="w-full glass-btn glass-btn-secondary py-2.5 text-sm mt-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {receiptSent
                ? `Receipt Sent to ${selectedOrder.email}`
                : 'Email Settlement Receipt'}
            </button>
          </div>
        </SideDrawer>
      )}
    </div>
  );
}

export function TelemetryView({ telemetryShots, bays, onUpdateBay }) {
  const clubKeys = Object.keys(telemetryShots);
  const [selectedClub, setSelectedClub] = useState(clubKeys[0]);
  const [selectedBay, setSelectedBay] = useState(null);
  const [calibratedMsg, setCalibratedMsg] = useState('');
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [flaggedMetric, setFlaggedMetric] = useState(false);
  const shot = telemetryShots[selectedClub];

  const handleBayUpdate = (patch) => {
    if (!selectedBay) return;
    const updated = { ...selectedBay, ...patch };
    onUpdateBay?.(updated);
    setSelectedBay(updated);
  };

  return (
    <div className="space-y-6">
      {/* Studio Bays Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {bays.map((bay) => (
          <div
            key={bay.id}
            onClick={() => {
              setSelectedBay(bay);
              setCalibratedMsg('');
            }}
            className="glass-card glass-card-hover rounded-2xl p-4 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono-tech text-sm font-bold text-red-400">
                {bay.id}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold border ${bay.status === 'Active Session'
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                  : bay.status === 'Calibrating'
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                    : 'bg-slate-500/15 text-[var(--text-muted)] border-slate-500/25'
                  }`}
              >
                {bay.status}
              </span>
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{bay.name}</div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              {bay.sensor} • {bay.lighting}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-2 pt-2 border-t border-[var(--border-subtle)]">
              Golfer: <span className="font-semibold">{bay.golfer}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Club Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {clubKeys.map((key) => (
            <button
              key={key}
              onClick={() => setSelectedClub(key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${selectedClub === key ? 'glass-btn-primary' : 'glass-btn-secondary'
                }`}
            >
              {telemetryShots[key].club}
            </button>
          ))}
        </div>
        <div className="text-sm font-mono-tech text-[var(--text-muted)]">
          Shot #{shot.shotNumber} • {shot.shaft}
        </div>
      </div>

      {/* Telemetry Metrics + Impact Radar & AI Coach */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                FLIGHT TELEMETRY
              </div>
              <div className="text-2xl font-bold font-mono-tech text-[var(--text-primary)] mt-0.5">
                {shot.carryYardage} YD CARRY{' '}
                <span className="text-base font-normal text-emerald-400">
                  ({shot.totalYardage} YD TOTAL)
                </span>
              </div>
            </div>
            <div className="flex gap-4 text-sm font-mono-tech">
              <div>
                <span className="text-[var(--text-muted)] block text-xs">APEX</span>
                <span className="font-bold">{shot.apex}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block text-xs">CURVE</span>
                <span className="font-bold text-cyan-400">{shot.curvature}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block text-xs">OFFLINE</span>
                <span className="font-bold">{shot.offline}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {shot.metrics.map((m) => (
              <div
                key={m.id}
                onClick={() => {
                  setSelectedMetric(m);
                  setFlaggedMetric(false);
                }}
                className="p-3.5 rounded-xl glass-elevated hover:border-[var(--border-strong)] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--text-muted)]">
                  <span>{m.label}</span>
                  <span className="text-emerald-400">{m.status}</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1 font-mono-tech">
                  <span className="text-xl font-bold text-[var(--text-primary)]">
                    {m.value}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">{m.unit}</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-emerald-400"
                    style={{ width: `${m.percentage}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  Tour Baseline: {m.baseline}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Impact Radar + AI Coach */}
        <div className="lg:col-span-4 space-y-5">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                CLUBFACE IMPACT RADAR
              </span>
              <Activity className="w-4 h-4 text-red-400" />
            </div>
            <ImpactRadarSVG
              offsetX={shot.impactRadar.offsetX}
              offsetY={shot.impactRadar.offsetY}
            />
            <div className="text-center text-sm font-semibold text-emerald-400 mt-2">
              {shot.impactRadar.point}
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <div className="text-[var(--text-muted)]">Dyn Loft</div>
                <div className="font-mono-tech font-bold">{shot.impactRadar.dynamicLoft}</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Face</div>
                <div className="font-mono-tech font-bold">{shot.impactRadar.faceAngle}</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Path</div>
                <div className="font-mono-tech font-bold">{shot.impactRadar.clubPath}</div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <Sparkles className="w-4 h-4 text-amber-400" />
                RSG AI COACH
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-sm font-mono-tech font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                {shot.aiCoach.score} Efficiency
              </span>
            </div>
            <div className="text-sm font-semibold text-red-400 mb-1">
              Drill: {shot.aiCoach.recommendation} ({shot.aiCoach.duration})
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {shot.aiCoach.analysis}
            </p>
          </div>
        </div>
      </div>

      {/* Bay Control & Calibration Drawer */}
      {selectedBay && (
        <SideDrawer
          badge={selectedBay.id}
          subtitleBadge={selectedBay.sensor}
          title={selectedBay.name}
          subtitle={`Current Golfer: ${selectedBay.golfer}`}
          onClose={() => setSelectedBay(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedBay(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              BAY SESSION STATUS
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['Active Session', 'Calibrating', 'Available'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleBayUpdate({ status: st })}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold cursor-pointer ${selectedBay.status === st ? 'glass-btn-primary' : 'glass-btn-secondary'
                    }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              BAY LIGHTING PRESET
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['DAYLIGHT 100%', 'DUSK 60%', 'NIGHT STADIUM'].map((lt) => (
                <button
                  key={lt}
                  type="button"
                  onClick={() => handleBayUpdate({ lighting: lt })}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold cursor-pointer ${selectedBay.lighting === lt ? 'glass-btn-primary' : 'glass-btn-secondary'
                    }`}
                >
                  {lt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
              ASSIGNED GOLFER
            </label>
            <input
              type="text"
              value={selectedBay.golfer}
              onChange={(e) => handleBayUpdate({ golfer: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              handleBayUpdate({ status: 'Active Session' });
              setCalibratedMsg('3,200 FPS Dual-Vision cameras aligned within 0.02°');
            }}
            className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
          >
            <Radio className="w-4 h-4" />
            Run Optical Sensor Calibration
          </button>
          {calibratedMsg && (
            <div className="text-xs font-semibold text-emerald-500 text-center">
              {calibratedMsg}
            </div>
          )}
        </SideDrawer>
      )}

      {/* Telemetry Metric Detail Drawer */}
      {selectedMetric && (
        <SideDrawer
          badge={selectedMetric.status}
          subtitleBadge={shot.club}
          title={selectedMetric.label}
          subtitle={`Shot #${shot.shotNumber} • ${shot.shaft}`}
          onClose={() => setSelectedMetric(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedMetric(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">CAPTURED VALUE</div>
              <div className="text-2xl font-bold font-mono-tech mt-1">
                {selectedMetric.value} {selectedMetric.unit}
              </div>
            </div>
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">PGA TOUR BASELINE</div>
              <div className="text-2xl font-bold font-mono-tech text-emerald-400 mt-1">
                {selectedMetric.baseline}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl glass-elevated space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Tour Window Efficiency</span>
              <span className="text-emerald-400">{selectedMetric.percentage}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-500 to-emerald-400"
                style={{ width: `${selectedMetric.percentage}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlaggedMetric(true)}
            className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {flaggedMetric
              ? 'Flagged for Coach Nick Bradley Review'
              : 'Send Metric to Coach Nick Bradley'}
          </button>
        </SideDrawer>
      )}
    </div>
  );
}

export function PlayersView({
  players,
  onOpenAddPlayer,
  onUpdatePlayer,
  onDeletePlayer,
}) {
  const [roleTab, setRoleTab] = useState('All');
  const [roleDropdown, setRoleDropdown] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [editingPlayer, setEditingPlayer] = useState(false);
  const [playerForm, setPlayerForm] = useState(null);

  const countGolfers = players.filter((p) => p.role === 'Golfer / Club').length;
  const countOwners = players.filter((p) => p.role === 'Studio Owner').length;
  const countStaff = players.filter((p) => p.role === 'Admin' || p.role === 'Coach').length;

  const roleTabs = [
    { id: 'All', label: `All Members (${players.length})` },
    { id: 'Golfer / Club', label: `Golfers & Club (${countGolfers})` },
    { id: 'Studio Owner', label: `Studio Owners (${countOwners})` },
    { id: 'Staff', label: `Coaches & Admins (${countStaff})` },
  ];

  const getRoleBadgeStyle = (role) => {
    if (role === 'Admin') {
      return 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/25';
    }
    if (role === 'Coach') {
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/25';
    }
    if (role === 'Studio Owner') {
      return 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/25';
    }
    return 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/25';
  };

  const filtered = players.filter((p) => {
    const matchTab =
      roleTab === 'All' ||
      (roleTab === 'Staff' ? p.role === 'Admin' || p.role === 'Coach' : p.role === roleTab);
    const matchDrop = roleDropdown === 'All' || p.role === roleDropdown;
    const matchStatus = statusFilter === 'All' || (p.status || 'Active') === statusFilter;
    const q = localSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.handle.toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.role || '').toLowerCase().includes(q) ||
      p.homeStudio.toLowerCase().includes(q);
    return matchTab && matchDrop && matchStatus && matchQ;
  });

  const openPlayerDrawer = (p, startInEdit = false) => {
    setOpenMenuId(null);
    setSelectedPlayer(p);
    setPlayerForm({ ...p, role: p.role || 'Golfer / Club', status: p.status || 'Active' });
    setEditingPlayer(startInEdit);
  };

  const handleSavePlayer = (e) => {
    e.preventDefault();
    if (!playerForm) return;
    onUpdatePlayer?.(playerForm);
    setSelectedPlayer(playerForm);
    setEditingPlayer(false);
  };

  const handleToggleAccountStatus = (p) => {
    setOpenMenuId(null);
    const nextStatus = (p.status || 'Active') === 'Active' ? 'Suspended' : 'Active';
    const updated = { ...p, status: nextStatus };
    onUpdatePlayer?.(updated);
    if (selectedPlayer?.id === p.id) setSelectedPlayer(updated);
  };

  return (
    <div className="space-y-5">
      {/* Header matching Highlander Users & Collectors */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            Players &amp; Members
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Manage RSG golfers, studio owners, club members, coaches, and administrative staff roles.
          </p>
        </div>
        <button
          onClick={onOpenAddPlayer}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Player / Member
        </button>
      </div>

      {/* Role Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {roleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setRoleTab(tab.id);
              setRoleDropdown('All');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${roleTab === tab.id ? 'glass-btn-primary' : 'glass-btn-secondary'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {/* Search & Role / Status Dropdowns */}
        <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by name, handle, email, role, or home bay..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl glass-elevated text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={roleDropdown}
            onChange={(e) => setRoleDropdown(e.target.value)}
            className="px-3.5 py-2 rounded-xl glass-elevated text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="All">All Roles</option>
            <option value="Golfer / Club">Golfer / Club Only</option>
            <option value="Studio Owner">Studio Owners Only</option>
            <option value="Coach">Coaches Only</option>
            <option value="Admin">Admins Only</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl glass-elevated text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                <th className="py-3 px-4">PLAYER / MEMBER</th>
                <th className="py-3 px-4">EMAIL</th>
                <th className="py-3 px-4">ROLE</th>
                <th className="py-3 px-4">HCP / BAY</th>
                <th className="py-3 px-4">JOINED</th>
                <th className="py-3 px-4">ACCOUNT STATUS</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {filtered.map((p) => {
                const initials = p.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const acctStatus = p.status || 'Active';
                return (
                  <tr
                    key={p.id}
                    onClick={() => openPlayerDrawer(p, false)}
                    className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-red-500/15 border border-red-500/25 text-red-500 font-bold text-xs flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">{p.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {p.handle} • {p.tier}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {p.email || `${p.handle.replace('@', '')}@rsgclub.io`}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRoleBadgeStyle(
                          p.role || 'Golfer / Club'
                        )}`}
                      >
                        <Shield className="w-3 h-3" />
                        {p.role || 'Golfer / Club'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono-tech font-bold text-emerald-500 text-xs">
                        HCP {p.handicap}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate max-w-[180px]">
                        {p.homeStudio}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {p.joinedDate || 'Nov 2026'}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${acctStatus === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                          : 'bg-red-500/15 text-red-500 border-red-500/25'
                          }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {acctStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === p.id ? null : p.id);
                        }}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                        aria-label="Member actions"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openMenuId === p.id && (
                        <>
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(null);
                            }}
                            className="fixed inset-0 z-30"
                          />
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-4 top-11 z-40 w-48 rounded-xl bg-[var(--bg-card-solid)] border border-[var(--border-strong)] shadow-2xl py-1.5 text-left"
                          >
                            <button
                              type="button"
                              onClick={() => openPlayerDrawer(p, false)}
                              className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                              View Profile
                            </button>
                            <button
                              type="button"
                              onClick={() => openPlayerDrawer(p, true)}
                              className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                              Edit Role &amp; Member
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleAccountStatus(p)}
                              className="w-full px-3.5 py-2 text-xs font-medium text-amber-500 hover:bg-amber-500/10 flex items-center gap-2.5 cursor-pointer"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              {acctStatus === 'Active' ? 'Suspend Account' : 'Activate Account'}
                            </button>
                            {onDeletePlayer && (
                              <>
                                <div className="my-1 border-t border-[var(--border-subtle)]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    if (selectedPlayer?.id === p.id) setSelectedPlayer(null);
                                    onDeletePlayer(p.id);
                                  }}
                                  className="w-full px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Remove Member
                                </button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Portaled Role-Based Member Profile & Edit Drawer */}
      {selectedPlayer && (
        <SideDrawer
          badge={selectedPlayer.role || 'Golfer / Club'}
          subtitleBadge={`HCP ${selectedPlayer.handicap} • ${selectedPlayer.handle}`}
          title={selectedPlayer.name}
          subtitle={`${selectedPlayer.tier} • ${selectedPlayer.email || ''}`}
          onClose={() => setSelectedPlayer(null)}
          footer={
            !editingPlayer || !playerForm ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedPlayer(null)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlayerForm({
                      ...selectedPlayer,
                      role: selectedPlayer.role || 'Golfer / Club',
                      status: selectedPlayer.status || 'Active',
                    });
                    setEditingPlayer(true);
                  }}
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Role &amp; Member
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditingPlayer(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="edit-player-form"
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Member
                </button>
              </>
            )
          }
        >
          {!editingPlayer || !playerForm ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl glass-elevated">
                  <div className="text-xs text-[var(--text-muted)]">ASSIGNED ROLE</div>
                  <div className="text-base font-bold text-[var(--text-primary)] mt-1">
                    {selectedPlayer.role || 'Golfer / Club'}
                  </div>
                </div>
                <div className="p-4 rounded-xl glass-elevated">
                  <div className="text-xs text-[var(--text-muted)]">ACCOUNT STATUS</div>
                  <div
                    className={`text-base font-bold mt-1 ${(selectedPlayer.status || 'Active') === 'Active'
                      ? 'text-emerald-500'
                      : 'text-red-500'
                      }`}
                  >
                    {selectedPlayer.status || 'Active'}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] text-sm">
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Email</span>
                  <span className="font-medium text-right">
                    {selectedPlayer.email || `${selectedPlayer.handle.replace('@', '')}@rsgclub.io`}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Home Studio Bay</span>
                  <span className="font-semibold text-right">{selectedPlayer.homeStudio}</span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Bag Specs</span>
                  <span className="font-semibold text-right">{selectedPlayer.bagSummary}</span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">Total Telemetry Shots</span>
                  <span className="font-mono-tech font-bold text-right">
                    {selectedPlayer.totalShots}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[var(--text-muted)]">RSG Club Lifetime</span>
                  <span className="font-semibold text-emerald-500">
                    {selectedPlayer.lifetimeSoftware ? 'Active (Zero Fees)' : 'Standard'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <form id="edit-player-form" onSubmit={handleSavePlayer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Role *
                  </label>
                  <select
                    value={playerForm.role}
                    onChange={(e) => setPlayerForm({ ...playerForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Golfer / Club">Golfer / Club</option>
                    <option value="Studio Owner">Studio Owner</option>
                    <option value="Coach">Coach</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Account Status
                  </label>
                  <select
                    value={playerForm.status}
                    onChange={(e) => setPlayerForm({ ...playerForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Handicap
                  </label>
                  <input
                    type="text"
                    value={playerForm.handicap}
                    onChange={(e) => setPlayerForm({ ...playerForm, handicap: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                    Membership Tier
                  </label>
                  <input
                    type="text"
                    value={playerForm.tier}
                    onChange={(e) => setPlayerForm({ ...playerForm, tier: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Home Studio Bay
                </label>
                <input
                  type="text"
                  value={playerForm.homeStudio}
                  onChange={(e) => setPlayerForm({ ...playerForm, homeStudio: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Bag Specs
                </label>
                <input
                  type="text"
                  value={playerForm.bagSummary}
                  onChange={(e) => setPlayerForm({ ...playerForm, bagSummary: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </form>
          )}
        </SideDrawer>
      )}
    </div>
  );
}

export function ArenaView({
  leaderboard,
  clubEvents,
  onOpenAddTournament,
  onUpdateClubEvent,
}) {
  const [selectedRow, setSelectedRow] = useState(null);
  const [verifiedScorecard, setVerifiedScorecard] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
              RSG Ocean Links Arena Leaderboard
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
            Live Stakes
          </span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <th className="py-2.5 pr-3">RANK</th>
              <th className="py-2.5 pr-3">PLAYER</th>
              <th className="py-2.5 pr-3">SCORE</th>
              <th className="py-2.5 pr-3">THRU</th>
              <th className="py-2.5 text-right">PRIZE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-sm sm:text-[15px]">
            {leaderboard.map((row) => (
              <tr
                key={row.rank}
                onClick={() => {
                  setSelectedRow(row);
                  setVerifiedScorecard(false);
                }}
                className={`cursor-pointer transition-colors ${row.isUser
                  ? 'bg-red-500/10 hover:bg-red-500/15'
                  : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.03]'
                  }`}
              >
                <td className="py-3 pr-3 font-mono-tech font-bold">#{row.rank}</td>
                <td className="py-3 pr-3 font-semibold text-[var(--text-primary)]">
                  {row.name}{' '}
                  <span className="text-xs text-[var(--text-muted)]">({row.country})</span>
                </td>
                <td className="py-3 pr-3 font-mono-tech font-bold text-emerald-400">
                  {row.score} ({row.total})
                </td>
                <td className="py-3 pr-3 font-mono-tech text-[var(--text-muted)]">{row.thru}</td>
                <td className="py-3 text-right font-mono-tech font-semibold text-amber-400">
                  {row.prize}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Tournament Schedule
          </h2>
          <button
            onClick={onOpenAddTournament}
            className="glass-btn glass-btn-primary px-3.5 py-1.5 text-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Tournament
          </button>
        </div>
        {clubEvents.map((ev) => (
          <div
            key={ev.id}
            onClick={() => setSelectedTournament(ev)}
            className="p-3.5 rounded-xl glass-elevated hover:border-[var(--border-strong)] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--text-primary)]">{ev.title}</span>
              <span className="text-sm font-mono-tech font-bold text-amber-400">
                {ev.prizePool}
              </span>
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              {ev.course} • {ev.players} entrants • Ends in {ev.timeRemaining}
            </div>
          </div>
        ))}
      </div>

      {/* Leaderboard Player Scorecard Drawer */}
      {selectedRow && (
        <SideDrawer
          badge={`RANK #${selectedRow.rank}`}
          subtitleBadge={selectedRow.country}
          title={selectedRow.name}
          subtitle={`Score ${selectedRow.score} (${selectedRow.total}) • Thru ${selectedRow.thru}`}
          onClose={() => setSelectedRow(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedRow(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">TOURNAMENT SCORE</div>
              <div className="text-2xl font-bold font-mono-tech text-emerald-400 mt-1">
                {selectedRow.score} ({selectedRow.total})
              </div>
            </div>
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">PROJECTED PAYOUT</div>
              <div className="text-xl font-bold font-mono-tech text-amber-400 mt-1">
                {selectedRow.prize}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVerifiedScorecard(true)}
            className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            {verifiedScorecard
              ? 'Scorecard & 3,200 FPS Telemetry Verified'
              : 'Verify Telemetry Scorecard'}
          </button>
        </SideDrawer>
      )}

      {/* Tournament Management Drawer */}
      {selectedTournament && (
        <SideDrawer
          badge={selectedTournament.status || 'Live'}
          subtitleBadge={selectedTournament.course}
          title={selectedTournament.title}
          subtitle={selectedTournament.meta}
          onClose={() => setSelectedTournament(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedTournament(null)}
              className="glass-btn glass-btn-secondary px-4 py-2 text-sm ml-auto"
            >
              Close
            </button>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">PRIZE POOL</div>
              <div className="text-xl font-bold font-mono-tech text-amber-400 mt-1">
                {selectedTournament.prizePool}
              </div>
            </div>
            <div className="p-4 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">ENTRANTS</div>
              <div className="text-xl font-bold font-mono-tech mt-1">
                {selectedTournament.players}
              </div>
            </div>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                const updated = {
                  ...selectedTournament,
                  players: selectedTournament.players + 1,
                };
                onUpdateClubEvent?.(updated);
                setSelectedTournament(updated);
              }}
              className="w-full glass-btn glass-btn-primary py-2.5 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Tournament Entrant (+1)
            </button>
            <button
              type="button"
              onClick={() => {
                const nextStatus =
                  selectedTournament.status === 'Paused' ? 'Live' : 'Paused';
                const updated = { ...selectedTournament, status: nextStatus };
                onUpdateClubEvent?.(updated);
                setSelectedTournament(updated);
              }}
              className="w-full glass-btn glass-btn-secondary py-2.5 text-sm"
            >
              {selectedTournament.status === 'Paused'
                ? 'Resume Tournament'
                : 'Pause Tournament'}
            </button>
          </div>
        </SideDrawer>
      )}
    </div>
  );
}

export function InquiriesView({ inquiries, onToggleInquiryStatus }) {
  return (
    <div className="space-y-3">
      {inquiries.map((inq) => (
        <div
          key={inq.id}
          className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-sm font-bold text-red-400">{inq.id}</span>
              <span className="text-base font-bold text-[var(--text-primary)]">{inq.sender}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold glass-elevated text-[var(--text-secondary)]">
                {inq.channel}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold border ${inq.status === 'Unread'
                  ? 'bg-red-500/15 text-red-400 border-red-500/25'
                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                  }`}
              >
                {inq.status}
              </span>
            </div>
            <div className="text-sm font-semibold text-[var(--text-secondary)]">
              {inq.subject}
            </div>
            <p className="text-sm text-[var(--text-muted)]">{inq.preview}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-[var(--text-muted)]">{inq.time}</span>
            <button
              onClick={() => onToggleInquiryStatus(inq.id)}
              className="glass-btn glass-btn-secondary px-3.5 py-2 text-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {inq.status === 'Unread' ? 'Mark Resolved' : 'Reopen'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SettingsView({ theme, onToggleTheme, adminUser }) {
  const [sensorFps, setSensorFps] = useState('3,200 FPS Dual-Vision');
  const [lighting, setLighting] = useState('DUSK 60%');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-red-400" />
          <h2 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Studio Sensor &amp; Display Calibration
          </h2>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
            Overhead Optical Capture Rate
          </label>
          <div className="flex flex-wrap gap-2">
            {['1,000 FPS Standard', '3,200 FPS Dual-Vision'].map((opt) => (
              <button
                key={opt}
                onClick={() => setSensorFps(opt)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold cursor-pointer ${sensorFps === opt ? 'glass-btn-primary' : 'glass-btn-secondary'
                  }`}
              >
                <Radio className="w-3.5 h-3.5 inline mr-1.5" />
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
            Default Bay Lighting Preset
          </label>
          <div className="flex flex-wrap gap-2">
            {['DUSK 60%', 'DAYLIGHT 100%', 'NIGHT STADIUM'].map((preset) => (
              <button
                key={preset}
                onClick={() => setLighting(preset)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold cursor-pointer ${lighting === preset ? 'glass-btn-primary' : 'glass-btn-secondary'
                  }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
            Dashboard Appearance
          </label>
          <button
            onClick={onToggleTheme}
            className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                Switch to Daylight Glass Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-700" />
                Switch to RSG Dark Cockpit Mode
              </>
            )}
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h2 className="text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Admin Console Identity
          </h2>
        </div>
        <div className="flex items-center gap-4 p-4 rounded-xl glass-elevated">
          <img
            src={adminUser.avatar}
            alt={adminUser.name}
            className="w-14 h-14 rounded-full object-cover border-2 border-red-500/50"
          />
          <div>
            <div className="text-base font-bold text-[var(--text-primary)]">{adminUser.name}</div>
            <div className="text-sm text-red-400 font-semibold">{adminUser.role}</div>
            <div className="text-sm text-[var(--text-muted)] mt-0.5">{adminUser.email}</div>
            <div className="text-sm text-[var(--text-muted)]">{adminUser.studio}</div>
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            RSG Storefront, HQ &amp; Guarantee Policies
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            <div className="p-3 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">HQ &amp; Manufacturing</div>
              <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                {RSG_POLICIES.origin}
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                {RSG_POLICIES.hqAddress}
              </div>
            </div>
            <div className="p-3 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">Customer Guarantee</div>
              <div className="font-semibold text-emerald-400 mt-0.5">
                {RSG_POLICIES.guarantee}
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Avg. Rating: {RSG_POLICIES.avgRating}
              </div>
            </div>
            <div className="sm:col-span-2 p-3 rounded-xl glass-elevated">
              <div className="text-xs text-[var(--text-muted)]">Community &amp; Service Discount</div>
              <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                {RSG_POLICIES.heroDiscount}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CouponsView({
  coupons,
  searchQuery,
  onOpenAddCoupon,
  onToggleCouponStatus,
  onDeleteCoupon,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const q = (searchQuery || '').trim().toLowerCase();

  const filtered = coupons.filter((c) => {
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchQ =
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.appliesTo.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Active', 'Paused', 'Expired'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold cursor-pointer ${statusFilter === st ? 'glass-btn-primary' : 'glass-btn-secondary'
                }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          onClick={onOpenAddCoupon}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Create Coupon
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                <th className="py-3 px-4">CODE</th>
                <th className="py-3 px-4">CAMPAIGN</th>
                <th className="py-3 px-4">DISCOUNT</th>
                <th className="py-3 px-4">APPLIES TO</th>
                <th className="py-3 px-4">REDEMPTIONS</th>
                <th className="py-3 px-4">EXPIRES</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs sm:text-[13px]">
              {filtered.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono-tech font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                      <Tag className="w-3 h-3" />
                      {coupon.code}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">
                    {coupon.title}
                  </td>
                  <td className="py-3 px-4 font-mono-tech font-bold text-emerald-400 whitespace-nowrap">
                    {coupon.discountType === 'Percentage'
                      ? `${coupon.discountValue}% OFF`
                      : `$${coupon.discountValue} OFF`}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    {coupon.appliesTo}
                  </td>
                  <td className="py-3 px-4 font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                    {coupon.uses} / {coupon.maxUses}
                  </td>
                  <td className="py-3 px-4 font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                    {coupon.expires}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${coupon.status === 'Active'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                        : coupon.status === 'Paused'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                          : 'bg-slate-500/15 text-[var(--text-muted)] border-slate-500/25'
                        }`}
                    >
                      {coupon.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => onToggleCouponStatus(coupon.id)}
                        className="glass-btn glass-btn-secondary px-2.5 py-1 text-[11px]"
                      >
                        {coupon.status === 'Active' ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        onClick={() => onDeleteCoupon(coupon.id)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        title="Delete coupon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PaymentsView({
  orders,
  searchQuery,
  onToggleOrderStatus,
  onOpenRecordSettlement,
}) {
  const [methodFilter, setMethodFilter] = useState('All');
  const q = (searchQuery || '').trim().toLowerCase();

  const methods = ['All', 'Bank Wire', 'Affirm Financing', 'Card', 'Apple Pay'];

  const filtered = orders.filter((o) => {
    const matchMethod =
      methodFilter === 'All' ||
      (methodFilter === 'Card'
        ? o.paymentMethod.toLowerCase().includes('card')
        : o.paymentMethod === methodFilter);
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.paymentMethod.toLowerCase().includes(q);
    return matchMethod && matchQ;
  });

  const paidTotal = orders
    .filter((o) => o.status === 'Paid')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const pendingTotal = orders
    .filter((o) => o.status !== 'Paid')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const affirmTotal = orders
    .filter((o) => o.paymentMethod === 'Affirm Financing')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);

  return (
    <div className="space-y-4">
      {/* Payment Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            SETTLED (PAID)
          </div>
          <div className="text-2xl font-bold font-mono-tech text-emerald-400 mt-1">
            ${paidTotal.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            Cleared Wire, Card &amp; Apple Pay
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            PENDING / IN PRODUCTION
          </div>
          <div className="text-2xl font-bold font-mono-tech text-amber-400 mt-1">
            ${pendingTotal.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            Awaiting wire clearance or build completion
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            AFFIRM FINANCING VOLUME
          </div>
          <div className="text-2xl font-bold font-mono-tech text-cyan-400 mt-1">
            ${affirmTotal.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            Monthly studio installment plans
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {methods.map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold cursor-pointer ${methodFilter === m ? 'glass-btn-primary' : 'glass-btn-secondary'
                }`}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          onClick={onOpenRecordSettlement}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm"
        >
          <CreditCard className="w-4 h-4" />
          Record Payment
        </button>
      </div>

      {/* Ledger Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                <th className="py-3 px-4">TRANSACTION / ORDER #</th>
                <th className="py-3 px-4">PAYER</th>
                <th className="py-3 px-4">PAYMENT METHOD</th>
                <th className="py-3 px-4">AMOUNT</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4">DATE</th>
                <th className="py-3 px-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs sm:text-[13px]">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-4 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-semibold text-[var(--text-primary)]">{order.customer}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{order.email}</div>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                    {order.paymentMethod}
                  </td>
                  <td className="py-3 px-4 font-mono-tech font-bold text-[var(--text-primary)] whitespace-nowrap">
                    ${Number(order.amount).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${order.status === 'Paid'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                        : order.status === 'In Production'
                          ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25'
                          : 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                        }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                    {order.date}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => onToggleOrderStatus(order.id)}
                      className="glass-btn glass-btn-secondary px-2.5 py-1 text-[11px]"
                    >
                      {order.status === 'Paid' ? 'Mark Pending' : 'Mark Settled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
