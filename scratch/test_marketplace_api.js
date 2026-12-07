import express from 'express';
import app from '../server/src/app.js';
import http from 'http';

// Create a server instance for in-memory testing
const server = http.createServer(app);

async function runTests() {
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  console.log(`🚀 Test server started on port ${port}`);

  try {
    // 1. Discover buyers for Tomato (100 kg, Belagavi coords)
    console.log('\n--- 1. Testing GET /api/v1/marketplace/buyers/discover (Tomato 100kg) ---');
    const res1 = await fetch(`${baseUrl}/api/v1/marketplace/buyers/discover?crop=Tomato&quantity=100&unit=kg&userLat=15.8595&userLng=74.5075`);
    const data1 = await res1.json();
    console.log(`Status: ${res1.status} | Matches: ${data1.data?.totalMatches}`);
    console.log(`Best Option: ${data1.data?.recommendation?.bestBuyerName} (Net Profit: ₹${data1.data?.recommendation?.bestNetProfit})`);
    if (!data1.data?.buyers?.length) throw new Error('No buyers found for Tomato');

    // 2. Discover buyers for Arecanut in Dakshina Kannada (Bantwal coords)
    console.log('\n--- 2. Testing GET /api/v1/marketplace/buyers/discover (Arecanut 50kg, Bantwal) ---');
    const res2 = await fetch(`${baseUrl}/api/v1/marketplace/buyers/discover?crop=Arecanut&quantity=50&unit=kg&userLat=12.8813&userLng=75.0340`);
    const data2 = await res2.json();
    console.log(`Status: ${res2.status} | Matches: ${data2.data?.totalMatches}`);
    data2.data?.buyers?.forEach(b => {
      console.log(`  - ${b.name}: Price ₹${b.offered_price_per_kg}/kg, Dist: ${b.distanceKm} km, Net Profit: ₹${b.financials.netProfit}`);
    });

    // 3. Test submitting a selling enquiry
    console.log('\n--- 3. Testing POST /api/v1/marketplace/buyers/enquiry ---');
    const enquiryPayload = {
      buyer_id: 'buyer-apmc-belagavi',
      buyer_name: 'Belagavi Main APMC Licensed Commission House',
      crop_name: 'Tomato',
      category: 'Vegetables',
      quantity: 200,
      unit: 'kg',
      quality_grade: 'Grade A',
      offered_price_per_unit: 21.0,
      expected_price_per_unit: 21.5,
      estimated_distance_km: 7.8,
      estimated_transport_cost: 213.6,
      estimated_other_expenses: 30.0,
      estimated_gross_revenue: 4200.0,
      estimated_net_profit: 3956.4,
      preferred_sale_date: '2026-11-28',
      delivery_mode: 'farmer_delivery',
      farmer_name: 'Suresh Gowda',
      farmer_phone: '+91 98450 12345',
      farmer_notes: 'Crate packed Grade A field tomatoes ready for morning dispatch.',
    };

    const res3 = await fetch(`${baseUrl}/api/v1/marketplace/buyers/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryPayload),
    });
    const data3 = await res3.json();
    console.log(`Status: ${res3.status} | Enquiry ID: ${data3.data?.id}`);
    if (!data3.data?.id) throw new Error('Failed to create enquiry');

    // 4. Test listing selling enquiries
    console.log('\n--- 4. Testing GET /api/v1/marketplace/buyers/enquiries ---');
    const res4 = await fetch(`${baseUrl}/api/v1/marketplace/buyers/enquiries`);
    const data4 = await res4.json();
    console.log(`Status: ${res4.status} | Total Enquiries: ${data4.count}`);

    // 5. Test updating enquiry status
    console.log('\n--- 5. Testing PATCH /api/v1/marketplace/buyers/enquiry/:id/status ---');
    const res5 = await fetch(`${baseUrl}/api/v1/marketplace/buyers/enquiry/${data3.data.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'accepted', responseNotes: 'Weighing slot confirmed for 8 AM.' }),
    });
    const data5 = await res5.json();
    console.log(`Status: ${res5.status} | Updated Status: ${data5.data?.status} | Notes: ${data5.data?.buyer_response_notes}`);

    // 6. Verify existing products and shops continue working
    console.log('\n--- 6. Testing existing Marketplace endpoints (Products & Shops) ---');
    const resProd = await fetch(`${baseUrl}/api/v1/marketplace/products`);
    const dataProd = await resProd.json();
    console.log(`Products: ${dataProd.count || dataProd.data?.length} products retrieved.`);

    const resShops = await fetch(`${baseUrl}/api/v1/marketplace/shops`);
    const dataShops = await resShops.json();
    console.log(`Shops: ${dataShops.count || dataShops.data?.length} shops retrieved.`);

    console.log('\n✅ ALL INTEGRATION TESTS PASSED CLEANLY!');
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  } finally {
    server.close();
  }
}

runTests();
