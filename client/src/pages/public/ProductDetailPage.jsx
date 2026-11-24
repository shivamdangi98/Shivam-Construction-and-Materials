import React, { useState, useEffect } from 'react';
import { useParams, Link, useOutletContext } from 'react-router-dom';
import { 
  Truck, 
  ShieldCheck, 
  ShoppingCart, 
  MessageSquare, 
  Check, 
  AlertTriangle, 
  ArrowLeft,
  Scale
} from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { onQuickQuote } = useOutletContext();
  const { addToCart } = useCart();
  const { openWhatsApp } = useSettings();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQty, setSelectedQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${slug}`);
      if (res.success && res.data) {
        setProduct(res.data.product);
        setRelated(res.data.relatedProducts || []);
        setSelectedQty(res.data.product.minimumOrderQuantity || 1);
      }
    } catch (err) {
      setError(err.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedQty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-construction-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-3 font-semibold">Loading product specifications...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-navy-950 mb-2">Product Not Found</h2>
        <p className="text-xs text-slate-500 mb-6">{error || 'The requested product is no longer active.'}</p>
        <Link to="/products" className="px-5 py-2.5 bg-navy-900 text-white rounded-lg text-xs font-bold">
          Back to Materials Catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0 || !product.isAvailable;
  const isLowStock = product.stock > 0 && product.stock <= 20;
  const itemSubtotal = product.price * selectedQty;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-navy-900">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-navy-900">Materials</Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{product.name}</span>
      </div>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100">
            <img
              src={product.images?.[0] || 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=800&auto=format&fit=crop&q=80'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-navy-950/80 backdrop-blur-sm text-white text-xs font-bold rounded-md">
              {product.brand}
            </span>
          </div>
        </div>

        {/* Product Details & Ordering Form */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">
              {product.category?.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-1">
              {product.name}
            </h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Pricing Box */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-3xl font-black text-navy-950">₹{product.price.toLocaleString('en-IN')}</span>
              <span className="text-sm font-bold text-slate-500 ml-1.5">/ {product.unit}</span>
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="text-right">
                <span className="text-sm text-slate-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded">
                  Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          {/* Stock & MOQ Indicators */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block">Minimum Order:</span>
              <strong className="text-slate-800 text-sm">{product.minimumOrderQuantity || 1} {product.unit}</strong>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block">Stock Availability:</span>
              {isOutOfStock ? (
                <strong className="text-rose-600 text-sm">Out of Stock</strong>
              ) : isLowStock ? (
                <strong className="text-amber-600 text-sm">Low Stock ({product.stock} {product.unit})</strong>
              ) : (
                <strong className="text-emerald-600 text-sm">In Stock ({product.stock} {product.unit})</strong>
              )}
            </div>
          </div>

          {/* Quantity Selector & Calculation */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Order Quantity ({product.unit}):</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedQty(Math.max((product.minimumOrderQuantity || 1), selectedQty - 1))}
                  className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 font-bold hover:bg-slate-200"
                >
                  -
                </button>
                <input
                  type="number"
                  min={product.minimumOrderQuantity || 1}
                  max={product.stock}
                  value={selectedQty}
                  onChange={(e) => setSelectedQty(Math.max(product.minimumOrderQuantity || 1, parseInt(e.target.value) || 1))}
                  className="w-20 text-center font-bold text-sm p-1 border border-slate-300 rounded-lg"
                />
                <button
                  onClick={() => setSelectedQty(Math.min(product.stock, selectedQty + 1))}
                  className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 font-bold hover:bg-slate-200"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs font-bold p-2.5 bg-construction-50 text-construction-800 rounded-lg">
              <span>Estimated Material Total:</span>
              <span className="text-base text-navy-950 font-black">₹{itemSubtotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-md ${
                added
                  ? 'bg-emerald-600 text-white'
                  : isOutOfStock
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-navy-950 hover:bg-navy-900 text-white'
              }`}
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
              <span>{added ? 'Added to Cart' : 'Add to Shopping Cart'}</span>
            </button>

            <button
              onClick={() => onQuickQuote && onQuickQuote(product)}
              className="py-3.5 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider bg-construction-600 hover:bg-construction-500 text-white flex items-center justify-center gap-2 transition shadow-md"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Request Quote / Site Delivery</span>
            </button>
          </div>

          {/* Indore Assurance Badges */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-construction-600 shrink-0" />
              <span>Site unloading available in Vijay Nagar, Palasia, Rau, Pithampur & bypass hubs.</span>
            </div>
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-construction-600 shrink-0" />
              <span>Certified computerized weighbridge slip provided on every dispatched consignment.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {product.specifications && product.specifications.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-extrabold text-base text-navy-950 mb-4 pb-2 border-b border-slate-100">
            Technical Specifications & Grade
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs">
            {product.specifications.map((spec, index) => (
              <div key={index} className="flex justify-between py-2 border-b border-slate-50">
                <span className="font-semibold text-slate-500">{spec.key}:</span>
                <span className="font-bold text-slate-800">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}