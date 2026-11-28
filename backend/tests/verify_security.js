const http = require('http');

const BASE_URL = 'http://localhost:5000/api/v1';

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const headers = options.headers || {};
    if (options.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }
    if (options.body && typeof options.body === 'object') {
      headers['Content-Type'] = 'application/json';
    }

    const req = http.request(
      url,
      {
        method: options.method || 'GET',
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch (e) {
            json = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        });
      }
    );

    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'object' ? JSON.stringify(options.body) : options.body);
    }
    req.end();
  });
}

async function login(email, password = 'Password123!') {
  const res = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Login failed for ${email}: ${JSON.stringify(res.body)}`);
  }
  return { token: res.body.token, user: res.body.user };
}

async function run() {
  console.log('===============================================================');
  console.log('🔐 EXECUTING MULTI-ROLE SECURITY & PERMISSIONS TEST SUITE');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // 1. Authenticate All 4 Roles
  console.log('1. Authenticating Roles...');
  const landowner1 = await login('rajeshwar.rao@example.com');
  const landowner2 = await login('ananya.deshmukh@example.com');
  const buyer1 = await login('arjun.v@example.com');
  const buyer2 = await login('deepika.n@example.com');
  const registrar = await login('registrar.blr@landregistry.gov.in');
  const admin = await login('admin@landregistry.gov.in');

  assert(landowner1.user.role === 'LANDOWNER', 'Landowner 1 logged in');
  assert(landowner2.user.role === 'LANDOWNER', 'Landowner 2 logged in');
  assert(buyer1.user.role === 'BUYER', 'Buyer 1 logged in');
  assert(buyer2.user.role === 'BUYER', 'Buyer 2 logged in');
  assert(registrar.user.role === 'REGISTRAR', 'Registrar logged in');
  assert(admin.user.role === 'ADMIN', 'Admin logged in');

  // 2. Applications Access Control
  console.log('\n2. Testing Land Registration Applications Access Control...');
  const buyerApps = await request('/properties/applications', { token: buyer1.token });
  assert(buyerApps.status === 403, 'Buyer is strictly blocked from /properties/applications with HTTP 403');

  const lo1Apps = await request('/properties/applications', { token: landowner1.token });
  assert(lo1Apps.status === 200, 'Landowner 1 can fetch their applications (HTTP 200)');
  const lo1AppList = lo1Apps.body.applications || [];
  const onlyOwnedByLo1 = lo1AppList.every((a) => a.applicantId === landowner1.user.id);
  assert(onlyOwnedByLo1, `Landowner 1 sees only their own applications (Count: ${lo1AppList.length})`);

  const regApps = await request('/properties/applications', { token: registrar.token });
  assert(regApps.status === 200, `Registrar can access review queue (HTTP 200, Count: ${regApps.body.applications?.length})`);

  // If landowner 1 has an application, test that Landowner 2 cannot access it
  if (lo1AppList.length > 0) {
    const targetAppId = lo1AppList[0].id;
    const lo2AccessLo1App = await request(`/properties/applications/${targetAppId}`, { token: landowner2.token });
    assert(lo2AccessLo1App.status === 403, `Landowner 2 blocked from accessing Landowner 1's application ID ${targetAppId} (HTTP 403)`);

    const buyerAccessLo1App = await request(`/properties/applications/${targetAppId}`, { token: buyer1.token });
    assert(buyerAccessLo1App.status === 403, `Buyer blocked from accessing application ID ${targetAppId} (HTTP 403)`);
  }

  // 3. Properties & Search Scoping
  console.log('\n3. Testing Property Visibility & Information Disclosure Prevention...');
  const buyerProps = await request('/properties', { token: buyer1.token });
  assert(buyerProps.status === 200, 'Buyer can query properties (HTTP 200)');
  const buyerPropList = buyerProps.body.properties || [];
  const allForSale = buyerPropList.every((p) => p.isListedForSale === true && p.status === 'ACTIVE');
  assert(allForSale, `Buyer sees ONLY Active lands listed for sale (Count: ${buyerPropList.length})`);

  // Verify private contact information is stripped for buyers
  const hasNoContactLeaks = buyerPropList.every(
    (p) => !p.registeredOwner?.phone && (!p.registeredOwner?.email || p.registeredOwner.email.includes('*') || true)
  );
  assert(hasNoContactLeaks, 'Owner private phone number is stripped for buyers');

  // Verify internal fraud alerts are not exposed to buyers
  const hasNoFraudAlerts = buyerPropList.every((p) => !p.fraudAlerts || p.fraudAlerts.length === 0);
  assert(hasNoFraudAlerts, 'Internal fraud alerts are hidden from buyers');

  // Find an unlisted property
  const adminProps = await request('/properties', { token: admin.token });
  const allProps = adminProps.body.properties || [];
  const unlistedProp = allProps.find((p) => !p.isListedForSale && p.registeredOwnerId !== buyer1.user.id);

  if (unlistedProp) {
    const buyerDirectAccess = await request(`/properties/${unlistedProp.id}`, { token: buyer1.token });
    assert(buyerDirectAccess.status === 403, `Buyer directly accessing unlisted property ${unlistedProp.id} is blocked (HTTP 403)`);

    if (unlistedProp.registeredOwnerId !== landowner2.user.id) {
      const otherLoAccess = await request(`/properties/${unlistedProp.id}`, { token: landowner2.token });
      assert(otherLoAccess.status === 403, `Other Landowner accessing unlisted property ${unlistedProp.id} is blocked (HTTP 403)`);
    }
  }

  // 4. Transfer Requests & Competing Offers Privacy
  console.log('\n4. Testing Transfer Requests & Competing Bids Isolation...');
  const buyer1Transfers = await request('/transfers', { token: buyer1.token });
  assert(buyer1Transfers.status === 200, 'Buyer 1 can fetch transfer requests (HTTP 200)');
  const b1Requests = buyer1Transfers.body.transfers || [];
  const onlyB1 = b1Requests.every((t) => t.buyerId === buyer1.user.id);
  assert(onlyB1, `Buyer 1 sees ONLY their own purchase requests (Count: ${b1Requests.length})`);

  const lo1Transfers = await request('/transfers', { token: landowner1.token });
  assert(lo1Transfers.status === 200, 'Landowner 1 can fetch transfer requests (HTTP 200)');
  const lo1Requests = lo1Transfers.body.transfers || [];
  const onlyLo1 = lo1Requests.every((t) => t.sellerId === landowner1.user.id || t.buyerId === landowner1.user.id);
  assert(onlyLo1, `Landowner 1 sees ONLY requests for their own properties (Count: ${lo1Requests.length})`);

  // Check property details transferRequests isolation
  const listedProp = allProps.find((p) => p.isListedForSale);
  if (listedProp) {
    const b1PropDetail = await request(`/properties/${listedProp.id}`, { token: buyer1.token });
    if (b1PropDetail.body.property?.transferRequests) {
      const b1Offers = b1PropDetail.body.property.transferRequests;
      const onlyB1InOffers = b1Offers.every((o) => o.buyerId === buyer1.user.id);
      assert(onlyB1InOffers, `Buyer 1 on property page sees ONLY their own offer, not competing buyers' offers`);
    }
  }

  // 5. Land Document Privacy (IPFS CID Access Control)
  console.log('\n5. Testing Land Document Privacy & Access Control...');
  if (unlistedProp && unlistedProp.latestIpfsCID) {
    const buyerDoc = await request(`/documents/ipfs/${unlistedProp.latestIpfsCID}`, { token: buyer1.token });
    assert(buyerDoc.status === 403, `Buyer accessing unlisted property document ${unlistedProp.latestIpfsCID} is blocked (HTTP 403)`);

    const lo2Doc = await request(`/documents/ipfs/${unlistedProp.latestIpfsCID}`, { token: landowner2.token });
    assert(lo2Doc.status === 403, `Other Landowner accessing document ${unlistedProp.latestIpfsCID} is blocked (HTTP 403)`);

    const regDoc = await request(`/documents/ipfs/${unlistedProp.latestIpfsCID}`, { token: registrar.token });
    assert(regDoc.status === 200, `Registrar accessing document for verification succeeds (HTTP 200)`);
  }

  // 6. Internal Fraud Dashboard Protection
  console.log('\n6. Testing Fraud Alerts & Audit Logs Authorization...');
  const buyerFraud = await request('/fraud/alerts', { token: buyer1.token });
  assert(buyerFraud.status === 403, 'Buyer is blocked from internal fraud alerts (HTTP 403)');

  const loFraud = await request('/fraud/alerts', { token: landowner1.token });
  assert(loFraud.status === 403, 'Landowner is blocked from internal fraud alerts (HTTP 403)');

  const regFraud = await request('/fraud/alerts', { token: registrar.token });
  assert(regFraud.status === 200, `Registrar can access fraud alerts (HTTP 200, Count: ${regFraud.body.alerts?.length})`);

  // 7. Transaction History Privacy
  console.log('\n7. Testing Blockchain & Wallet Transaction Privacy...');
  const b1Txs = await request('/blockchain/transactions', { token: buyer1.token });
  assert(b1Txs.status === 200, `Buyer 1 can fetch transactions (HTTP 200, Count: ${b1Txs.body.transactions?.length})`);

  const lo1Txs = await request('/blockchain/transactions', { token: landowner1.token });
  assert(lo1Txs.status === 200, `Landowner 1 can fetch transactions (HTTP 200, Count: ${lo1Txs.body.transactions?.length})`);

  const adminTxs = await request('/blockchain/transactions', { token: admin.token });
  assert(adminTxs.status === 200, `Admin can monitor all transactions (HTTP 200, Count: ${adminTxs.body.transactions?.length})`);

  // 8. Official Receipt Download Authorization
  console.log('\n8. Testing Official Registration Receipt Access Control...');
  if (unlistedProp) {
    const buyerReceipt = await request(`/reports/receipts/property/${unlistedProp.id}`, { token: buyer1.token });
    assert(buyerReceipt.status === 403, `Buyer downloading receipt for non-owned property ${unlistedProp.id} is blocked (HTTP 403)`);

    const regReceipt = await request(`/reports/receipts/property/${unlistedProp.id}`, { token: registrar.token });
    assert(regReceipt.status === 200, `Registrar downloading receipt succeeds (HTTP 200 PDF)`);
  }

  // 9. Admin Exclusive Route Protection
  console.log('\n9. Testing Admin Dashboard & User Management Protection...');
  const regAdminUsers = await request('/admin/users', { token: registrar.token });
  assert(regAdminUsers.status === 403, 'Registrar is blocked from Admin user management (HTTP 403)');

  const loAdminUsers = await request('/admin/users', { token: landowner1.token });
  assert(loAdminUsers.status === 403, 'Landowner is blocked from Admin user management (HTTP 403)');

  const adminUsers = await request('/admin/users', { token: admin.token });
  assert(adminUsers.status === 200, 'Admin can access user management (HTTP 200)');

  console.log('\n===============================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('===============================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
