import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../common/Navbar';
import Footer from '../common/Footer';
import WhatsAppButton from '../common/WhatsAppButton';
import QuickEnquiryModal from '../products/QuickEnquiryModal';

export default function StoreLayout() {
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleOpenQuote = (product = null) => {
    setSelectedProduct(product);
    setQuoteModalOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar onOpenQuoteModal={() => handleOpenQuote(null)} />
      <main className="flex-1">
        <Outlet context={{ onQuickQuote: handleOpenQuote }} />
      </main>
      <Footer />
      <WhatsAppButton />
      <QuickEnquiryModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        preselectedProduct={selectedProduct}
      />
    </div>
  );
}