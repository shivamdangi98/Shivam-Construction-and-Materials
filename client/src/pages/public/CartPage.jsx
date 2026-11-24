import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, Truck, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal, deliveryCharges, totalAmount } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-navy-950">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Browse our building materials catalog to add cement, TMT steel, sand, or bricks for direct site dispatch.
        </p>
        <Link
          to="/products"
          className="inline-block mt-4 px-6 py-3 bg-construction-600 hover:bg-construction-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition"
        >
          Explore Materials
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">Shopping Cart</h1>
          <p className="text-xs text-slate-500 mt-1">Review materials and quantities before submitting order request</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-slate-500 hover:text-rose-600 font-semibold transition"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {cartItems.map((item) => {
            const product = item.product;
            const itemTotal = product.price * item.quantity;
            return (
              <div key={product._id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={product.images?.[0] || 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=200&auto=format&fit=crop&q=80'}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">{product.brand}</span>
                    <h3 className="font-bold text-sm text-navy-950">{product.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ₹{product.price.toLocaleString('en-IN')} / {product.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  {/* Quantity controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(product._id, item.quantity - 1)}
                      className="w-7 h-7 rounded bg-slate-100 text-xs font-bold hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-xs font-bold">{item.quantity} {product.unit}</span>
                    <button
                      onClick={() => updateQuantity(product._id, item.quantity + 1)}
                      className="w-7 h-7 rounded bg-slate-100 text-xs font-bold hover:bg-slate-200"
                    >
                      +
                    </button>
                  </div>

                  {/* Total */}
                  <div className="text-right min-w-[90px]">
                    <span className="block font-black text-sm text-navy-950">₹{itemTotal.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="text-slate-400 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-navy-950 pb-3 border-b border-slate-100">
            Order Estimation
          </h3>

          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Materials Subtotal:</span>
              <strong className="text-navy-950 font-bold">₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>

            <div className="flex justify-between items-center">
              <span>Delivery & Freight (Indore):</span>
              {deliveryCharges === 0 ? (
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  FREE (Order &gt; ₹10k)
                </span>
              ) : (
                <strong className="text-navy-950 font-bold">₹{deliveryCharges}</strong>
              )}
            </div>

            <p className="text-[11px] text-slate-400 italic">
              * Final unloading charges depend on crane/labor requirement at the unloading site.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
            <span className="text-sm font-bold text-slate-800">Total Payable:</span>
            <span className="text-2xl font-black text-navy-950">₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            to="/products"
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}