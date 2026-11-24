import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, MessageSquare, Check, AlertTriangle } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product, onQuickQuote }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, product.minimumOrderQuantity || 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const isLowStock = product.stock > 0 && product.stock <= 20;
  const isOutOfStock = product.stock <= 0 || !product.isAvailable;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group">
      <div className="relative aspect-video bg-slate-100 overflow-hidden">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=600&auto=format&fit=crop&q=80'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-navy-950/80 backdrop-blur-sm text-white text-[11px] font-bold rounded">
          {product.brand}
        </span>
        {isOutOfStock ? (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold uppercase rounded">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold uppercase rounded flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Low Stock
          </span>
        ) : null}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
            {product.category?.name || 'Building Material'}
          </div>
          <Link
            to={`/product/${product.slug}`}
            className="font-bold text-slate-900 text-base hover:text-construction-600 transition line-clamp-1"
            title={product.name}
          >
            {product.name}
          </Link>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span className="text-lg font-extrabold text-navy-950">₹{product.price.toLocaleString('en-IN')}</span>
              <span className="text-xs text-slate-500 ml-1 font-semibold">/ {product.unit}</span>
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-500 mb-3 flex items-center justify-between">
            <span>Min Order: <strong className="text-slate-700">{product.minimumOrderQuantity || 1} {product.unit}</strong></span>
            <span className="text-emerald-600 font-semibold">Ready for Site Dispatch</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`py-2 px-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                added
                  ? 'bg-emerald-600 text-white'
                  : isOutOfStock
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-navy-900 hover:bg-navy-800 text-white'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              onClick={() => onQuickQuote && onQuickQuote(product)}
              className="py-2 px-2 rounded-lg font-bold text-xs bg-construction-50 hover:bg-construction-100 text-construction-700 border border-construction-200 flex items-center justify-center gap-1 transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Quote</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}