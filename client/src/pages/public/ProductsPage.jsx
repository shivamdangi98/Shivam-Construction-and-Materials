import React, { useState, useEffect } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { Filter, Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/products/ProductCard';

export default function ProductsPage() {
  const { onQuickQuote } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });

  // Filters state from query params
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const brandParam = searchParams.get('brand') || '';
  const sortParam = searchParams.get('sort') || '';
  const inStockParam = searchParams.get('inStock') || '';
  const pageParam = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products/brands')
        ]);
        if (catRes.success) setCategories(catRes.data);
        if (brandRes.success) setBrands(brandRes.data);
      } catch (err) {
        console.error('Failed to load filter metadata', err);
      }
    };
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryString = searchParams.toString();
      const res = await api.get(`/products?${queryString}&limit=12`);
      if (res.success) {
        setProducts(res.data);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Title & Breadcrumb */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">Construction Materials Catalog</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Showing {meta.total} products available for delivery in Indore & regional sites
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-6 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 font-bold text-sm text-navy-950">
              <Filter className="w-4 h-4 text-construction-600" />
              <span>Filter Catalog</span>
            </div>
            <button
              onClick={clearFilters}
              className="text-xs text-slate-500 hover:text-rose-600 flex items-center gap-1 font-semibold transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Search Box inside filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Search Keyword</label>
            <input
              type="text"
              placeholder="e.g. UltraTech, Tata, 20mm..."
              value={searchParam}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-construction-500"
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Category</label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => updateFilter('category', '')}
                className={`w-full text-left text-xs py-1 px-2 rounded-lg font-medium transition ${
                  !categoryParam ? 'bg-construction-50 text-construction-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  onClick={() => updateFilter('category', c.slug)}
                  className={`w-full text-left text-xs py-1 px-2 rounded-lg font-medium transition ${
                    categoryParam === c.slug ? 'bg-construction-50 text-construction-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Brand Filter */}
          {brands.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Brand</label>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                <button
                  onClick={() => updateFilter('brand', '')}
                  className={`w-full text-left text-xs py-1 px-2 rounded-lg font-medium transition ${
                    !brandParam ? 'bg-construction-50 text-construction-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Brands
                </button>
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => updateFilter('brand', b)}
                    className={`w-full text-left text-xs py-1 px-2 rounded-lg font-medium transition ${
                      brandParam === b ? 'bg-construction-50 text-construction-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock Filter Checkbox */}
          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={inStockParam === 'true'}
                onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : '')}
                className="w-4 h-4 text-construction-600 rounded border-slate-300 focus:ring-construction-500"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting Header */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 font-medium">
              Showing page <strong>{meta.page}</strong> of <strong>{meta.pages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Sort by:</span>
              <select
                value={sortParam}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:ring-2 focus:ring-construction-500"
              >
                <option value="">Featured / Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Product Cards */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 bg-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
              <p className="text-base font-bold text-navy-950">No construction materials matched your filter criteria.</p>
              <p className="text-xs text-slate-500">Try adjusting your keyword or reset filters to view all products.</p>
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold mt-2"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onQuickQuote={onQuickQuote}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                onClick={() => updateFilter('page', (meta.page - 1).toString())}
                disabled={meta.page <= 1}
                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 px-3">
                {meta.page} / {meta.pages}
              </span>
              <button
                onClick={() => updateFilter('page', (meta.page + 1).toString())}
                disabled={meta.page >= meta.pages}
                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}