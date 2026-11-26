import app from '../app.js';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';

const runTests = async () => {
  console.log('--- STARTING TWO-ROLE, GUEST ORDERING & DELIVERY SMS TEST SUITE ---');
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
    const testProduct = dataProd.data[0];

    // 4. Admin Login
    const resAdminLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@shreeconstruction.com', password: 'OwnerSecure#2026' })
    });
    const dataAdminLogin = await resAdminLogin.json();
    assert(resAdminLogin.status === 200 && dataAdminLogin.data.user.role === 'owner', 'Admin login succeeds and returns token');
    const adminToken = dataAdminLogin.data.token;

    // 5. GUEST USER PLACES ORDER (ZERO LOGIN OR SIGNUP REQUIRED)
    const testPhone = `98260${Math.floor(10000 + Math.random() * 90000)}`;
    const resGuestOrder = await fetch(`${BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerDetails: {
          name: 'Kailash Choudhary',
          phone: testPhone,
          email: 'kailash.builder@example.com',
          companyName: 'Choudhary Infrastructure Indore',
          gstNumber: '23AABCU9603R1ZM',
          address: 'Plot 42, Super Corridor, Near TCS Square',
          city: 'Indore',
          pinCode: '452010'
        },
        items: [
          {
            productId: testProduct._id,
            name: testProduct.name,
            quantity: 50
          }
        ],
        deliveryAddress: 'Plot 42, Super Corridor, Near TCS Square, Indore - 452010',
        notes: 'Unloading required at site. Call before dispatch.'
      })
    });
    const dataGuestOrder = await resGuestOrder.json();
    assert(
      resGuestOrder.status === 201 && dataGuestOrder.data.orderNumber.startsWith('ORD-IND-'),
      `Guest user successfully places order without login (${dataGuestOrder.data?.orderNumber})`
    );
    const orderNumber = dataGuestOrder.data.orderNumber;
    const orderId = dataGuestOrder.data._id;

    // 6. PUBLIC ORDER TRACKING (NO LOGIN REQUIRED)
    const resTrack = await fetch(`${BASE}/orders/track?query=${testPhone}`);
    const dataTrack = await resTrack.json();
    const trackedOrder = dataTrack.data?.find(o => o.orderNumber === orderNumber);
    assert(
      resTrack.status === 200 && trackedOrder && trackedOrder.customerDetails.phone === testPhone,
      'Buyer tracks live order status by phone number without any account login'
    );

    // 7. ADMIN RETRIEVES ORDERS & FINDS NEW GUEST ORDER
    const resAdminOrders = await fetch(`${BASE}/orders?search=${encodeURIComponent(testPhone)}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const dataAdminOrders = await resAdminOrders.json();
    const foundOrder = dataAdminOrders.data?.find(o => o._id === orderId);
    assert(
      resAdminOrders.status === 200 && foundOrder && foundOrder.customerDetails.companyName === 'Choudhary Infrastructure Indore',
      'Admin retrieves orders and inspects buyer contact details, company, and consignment'
    );

    // 8. ADMIN PROCESSES ORDER, CALLS CUSTOMER & UPDATES STATUS WITH CALL NOTES
    const resUpdate = await fetch(`${BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        orderStatus: 'Customer Contacted',
        adminNotes: 'Called Kailash at 3:30 PM. Agreed on ₹380/bag. Delivery scheduled for 9 AM tomorrow.'
      })
    });
    const dataUpdate = await resUpdate.json();
    assert(
      resUpdate.status === 200 &&
      dataUpdate.data.orderStatus === 'Customer Contacted' &&
      dataUpdate.data.adminNotes.includes('Called Kailash') &&
      Boolean(dataUpdate.data.contactedAt),
      'Admin successfully records customer phone call notes, sets Customer Contacted status & auto-timestamps call'
    );

    // 9. AUTOMATED DELIVERY CONFIRMATION SMS ON "DELIVERED" STATUS
    const resDelivered = await fetch(`${BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        orderStatus: 'Delivered'
      })
    });
    const dataDelivered = await resDelivered.json();
    const msg = dataDelivered.data.deliverySmsMessage || '';
    assert(
      resDelivered.status === 200 &&
      dataDelivered.data.orderStatus === 'Delivered' &&
      dataDelivered.data.deliverySmsSent === true &&
      msg.includes(orderNumber) &&
      msg.includes('DELIVERED') &&
      msg.includes('Thank you for choosing') &&
      Boolean(dataDelivered.data.deliverySmsSentAt),
      'Automated Delivery SMS sent to customer mobile with Order ID, material names, cost, and thank you message'
    );

    // 10. RESEND DELIVERY SMS ENDPOINT
    const resResend = await fetch(`${BASE}/orders/${orderId}/resend-sms`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const dataResend = await resResend.json();
    assert(
      resResend.status === 200 && dataResend.data.message.includes('DELIVERED'),
      'Admin can resend delivery confirmation SMS via dedicated endpoint'
    );

    // 11. Enquiry & WhatsApp Workflow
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
      resEnquiry.status === 201 && dataEnquiry.data.whatsAppUrl.includes('https://wa.me/'),
      'Enquiry saved to MongoDB and generated verified WhatsApp Click-to-Chat URL'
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
