import app from '../app.js';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';

const runTests = async () => {
  console.log('--- STARTING BACKEND INTEGRATION TEST SUITE ---');
  await connectDB();

  const server = app.listen(5099);
  const BASE = 'http://localhost:5099/api';
  let passed = 0;
  let failed = 0;

  const assert = (condition, message) => {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  };

  try {
    // 1. Health Check
    const resHealth = await fetch(`${BASE}/health`);
    const dataHealth = await resHealth.json();
    assert(resHealth.status === 200 && dataHealth.data.status === 'healthy', 'GET /api/health returns 200 healthy');

    // 2. Categories
    const resCat = await fetch(`${BASE}/categories`);
    const dataCat = await resCat.json();
    assert(resCat.status === 200 && dataCat.data.length >= 10, `GET /api/categories returned ${dataCat.data?.length} categories`);

    // 3. Products Search & Filters
    const resProd = await fetch(`${BASE}/products?category=cement&minPrice=300`);
    const dataProd = await resProd.json();
    assert(resProd.status === 200 && dataProd.data.length > 0, `GET /api/products returns filtered cement products`);

    // 4. Single Product Slug
    const resSingle = await fetch(`${BASE}/products/ultratech-super-cement-ppc`);
    const dataSingle = await resSingle.json();
    assert(resSingle.status === 200 && dataSingle.data.product.price === 375, 'GET /api/products/:slug returns correct pricing and specs');

    // 5. Auth: Customer Login
    const resCustLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@gmail.com', password: 'Customer#2026' })
    });
    const dataCustLogin = await resCustLogin.json();
    assert(resCustLogin.status === 200 && dataCustLogin.data.user.role === 'customer', 'Customer login returns valid token and role');
    const customerToken = dataCustLogin.data.token;

    // 6. Auth: Owner Login
    const resOwnerLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@shreeconstruction.com', password: 'OwnerSecure#2026' })
    });
    const dataOwnerLogin = await resOwnerLogin.json();
    assert(resOwnerLogin.status === 200 && dataOwnerLogin.data.user.role === 'owner', 'Owner login returns super-admin token');
    const ownerToken = dataOwnerLogin.data.token;

    // 7. Auth: Staff Login
    const resStaffLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'staff@shreeconstruction.com', password: 'StaffSecure#2026' })
    });
    const dataStaffLogin = await resStaffLogin.json();
    assert(resStaffLogin.status === 200 && dataStaffLogin.data.user.role === 'admin', 'Staff login returns admin token with permissions');
    const staffToken = dataStaffLogin.data.token;

    // 8. Auth: Invalid Password
    const resBadLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@gmail.com', password: 'WrongPassword' })
    });
    assert(resBadLogin.status === 401, 'Invalid password returns 401 Unauthorized');

    // 9. RBAC: Customer blocked from Owner Staff Endpoint
    const resRbacBlock = await fetch(`${BASE}/staff`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(resRbacBlock.status === 403, 'Customer token blocked from /api/staff with 403 Forbidden');

    // 10. RBAC: Owner allowed on /api/staff
    const resStaffList = await fetch(`${BASE}/staff`, {
      headers: { 'Authorization': `Bearer ${ownerToken}` }
    });
    assert(resStaffList.status === 200, 'Owner token allowed on /api/staff');

    // 11. Material Enquiry & WhatsApp Generation Workflow
    const resEnquiry = await fetch(`${BASE}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Kailash Choudhary',
        contactNumber: '9826198261',
        material: 'UltraTech Super Cement',
        brand: 'UltraTech',
        quantity: 150,
        unit: 'Bag',
        deliveryLocation: 'Plot 45, Silicon City, Rau, Indore',
        notes: 'Need morning unloading at site.'
      })
    });
    const dataEnquiry = await resEnquiry.json();
    assert(
      resEnquiry.status === 201 &&
      dataEnquiry.data.whatsAppUrl.includes('https://wa.me/') &&
      dataEnquiry.data.whatsAppUrl.includes('UltraTech'),
      'Enquiry saved to MongoDB and generated verified WhatsApp Click-to-Chat URL'
    );

    // 12. Order Placement & Price Recalculation
    const ultratechId = dataSingle.data.product._id;
    const initialStock = dataSingle.data.product.stock;

    const resOrder = await fetch(`${BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        customerDetails: {
          name: 'Sunil Patidar',
          phone: '9893011223',
          address: 'Scheme No 54, Vijay Nagar',
          city: 'Indore',
          pinCode: '452010'
        },
        items: [
          { productId: ultratechId, quantity: 20 }
        ],
        deliveryAddress: 'Scheme No 54, Vijay Nagar, Indore'
      })
    });
    const dataOrder = await resOrder.json();
    const expectedSubtotal = 375 * 20; // 7500 INR
    const expectedTotal = 7500 + 500; // < 10000 has 500 INR delivery charge
    assert(
      resOrder.status === 201 &&
      dataOrder.data.subtotal === expectedSubtotal &&
      dataOrder.data.totalAmount === expectedTotal,
      `Backend recalculated pricing accurately (subtotal: ${expectedSubtotal}, total: ${expectedTotal})`
    );

    // Verify stock deduction
    const resStockCheck = await fetch(`${BASE}/products/ultratech-super-cement-ppc`);
    const dataStockCheck = await resStockCheck.json();
    assert(
      dataStockCheck.data.product.stock === initialStock - 20,
      `Stock automatically decremented from ${initialStock} to ${dataStockCheck.data.product.stock}`
    );

    // 13. Owner Dashboard Analytics
    const resSummary = await fetch(`${BASE}/analytics/summary`, {
      headers: { 'Authorization': `Bearer ${ownerToken}` }
    });
    const dataSummary = await resSummary.json();
    assert(
      resSummary.status === 200 &&
      dataSummary.data.metrics.totalProducts >= 15 &&
      dataSummary.data.metrics.totalEnquiries >= 1 &&
      dataSummary.data.metrics.totalOrders >= 1,
      'Owner analytics summary calculates real MongoDB metrics'
    );

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    server.close();
    await mongoose.connection.close();
    console.log(`\n--- TEST SUMMARY: ${passed} PASSED, ${failed} FAILED ---`);
    process.exit(failed > 0 ? 1 : 0);
  }
};

runTests();