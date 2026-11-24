import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { 
  Truck, 
  ShieldCheck, 
  Clock, 
  Scale, 
  Building2, 
  ArrowRight, 
  PhoneCall, 
  MessageSquare, 
  CheckCircle2, 
  ChevronRight
} from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/products/ProductCard';
import { useSettings } from '../../context/SettingsContext';

export default function HomePage() {
  const { onQuickQuote } = useOutletContext();
  const { settings, openWhatsApp } = useSettings();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?isFeatured=true&limit=8')
        ]);
        if (catRes.success) setCategories(catRes.data);
        if (prodRes.success) setFeaturedProducts(prodRes.data);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-navy-950 text-white overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900 border border-navy-800 text-xs font-bold text-construction-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Indore #1 Construction Supply Hub</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Build Stronger with <span className="text-construction-500">Certified Materials</span> at Wholesale Rates.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Direct dispatch of UltraTech & Ambuja Cement, Tata Tiscon 550D TMT Steel, Narmada River Sand, Bricks & Blue Metal Gitti to your project site in Indore.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/products"
                className="px-6 py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-lg transition flex items-center gap-2 text-sm uppercase tracking-wider"
              >
                <span>Explore Materials</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => onQuickQuote()}
                className="px-6 py-3.5 bg-navy-900 hover:bg-navy-800 text-slate-200 border border-slate-700 font-bold rounded-xl transition flex items-center gap-2 text-sm"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Get Instant Quote</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-navy-900 text-slate-300 text-xs sm:text-sm">
              <div>
                <strong className="block text-xl sm:text-2xl font-black text-white">24 Hours</strong>
                <span className="text-slate-400 text-xs">Site Delivery in Indore</span>
              </div>
              <div>
                <strong className="block text-xl sm:text-2xl font-black text-white">100% BIS</strong>
                <span className="text-slate-400 text-xs">Manufacturer Certified</span>
              </div>
              <div>
                <strong className="block text-xl sm:text-2xl font-black text-white">Weighbridge</strong>
                <span className="text-slate-400 text-xs">Verified Weight Slips</span>
              </div>
            </div>
          </div>

          {/* Quick Quote Card on Hero */}
          <div className="lg:col-span-5 bg-white text-navy-950 p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-construction-100 text-construction-700 flex items-center justify-center font-bold">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg">Direct Site Dispatch</h3>
                <p className="text-xs text-slate-500">Fast quotes for Indore contractors & builders</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-700 block mb-1">Today Wholesale Rates (Indore):</span>
                <ul className="space-y-1 text-slate-600">
                  <li className="flex justify-between">
                    <span>UltraTech Super Cement:</span>
                    <strong className="text-navy-950">₹375 / Bag</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Tata Tiscon 550D Rebar:</span>
                    <strong className="text-navy-950">₹64,500 / Tonne</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Natural Narmada Sand:</span>
                    <strong className="text-navy-950">₹52 / CFT</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Red Kiln Clay Bricks:</span>
                    <strong className="text-navy-950">₹8.50 / Piece</strong>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onQuickQuote()}
                className="w-full py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-sm transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Submit Site Enquiry</span>
              </button>

              <button
                onClick={() => openWhatsApp('Hello, please send the latest wholesale rate card for Indore sites.')}
                className="w-full py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-emerald-200 transition"
              >
                <span>WhatsApp: {settings.whatsappNumber}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">Material Categories</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-1">Explore Construction Essentials</h2>
          </div>
          <Link to="/categories" className="text-sm font-bold text-construction-600 hover:text-construction-700 flex items-center gap-1">
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="group bg-white p-4 rounded-xl border border-slate-200 hover:border-construction-400 hover:shadow-md transition text-center flex flex-col items-center justify-between"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden mb-3 bg-slate-100 group-hover:scale-105 transition">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=200&auto=format&fit=crop&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-sm text-slate-800 group-hover:text-construction-600 transition">
                {cat.name}
              </h3>
              <span className="text-[11px] text-slate-400 mt-1">Explore Stock</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Construction Materials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">Top In-Demand</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-1">Featured Site Materials</h2>
          </div>
          <Link to="/products" className="text-sm font-bold text-construction-600 hover:text-construction-700 flex items-center gap-1">
            <span>Browse Full Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 bg-slate-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickQuote={onQuickQuote}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Us */}
      <section className="bg-slate-100 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-construction-600">The Shree Ram Advantage</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 mt-1">Why Indore Builders Rely on Us</h2>
            <p className="text-sm text-slate-600 mt-2">
              We eliminate supply chain delays, poor quality materials, and arbitrary price spikes with transparent trade practices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start">
              <div className="w-12 h-12 rounded-xl bg-construction-100 text-construction-600 flex items-center justify-center mb-4">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-navy-950 mb-2">Guaranteed 24-Hour Dispatch</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated fleet serving Vijay Nagar, Rau, Super Corridor, Pithampur, and all Indore bypass locations with prompt transit.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start">
              <div className="w-12 h-12 rounded-xl bg-navy-100 text-navy-900 flex items-center justify-center mb-4">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-navy-950 mb-2">Weighbridge Authenticity</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every load of TMT steel, sand, and aggregate leaves our yard with an authorized computerized weighbridge slip.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-navy-950 mb-2">Direct Mill Tie-Ups</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Primary distributors for UltraTech, Tata Tiscon, Ambuja, and Astral pipes. 100% authentic manufacturer test certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ready to order CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-navy-800">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <span className="px-3 py-1 bg-construction-500/20 text-construction-400 text-xs font-bold uppercase tracking-wider rounded-full">
              Bulk Contractor Discounts Available
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              Have a commercial or residential project starting in Indore?
            </h2>
            <p className="text-sm text-slate-300">
              Send us your bill of quantities (BOQ) or material schedule. Our dispatch desk will deliver competitive project pricing within 30 minutes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => onQuickQuote()}
              className="px-6 py-3.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-lg transition text-center text-sm"
            >
              Request Quote on WhatsApp
            </button>
            <a
              href={`tel:${settings.phone}`}
              className="px-6 py-3.5 bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 font-bold rounded-xl transition text-center text-sm flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-construction-400" />
              <span>Call Dispatch Desk</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}