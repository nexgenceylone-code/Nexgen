# NEXGEN Legacy Data Archive & Production Entry Plan

## 1. Legacy Data Archive Strategy
The audit successfully identified simulation, seed, and legacy data within the `rfqs` collection. 

**Targeted Records for Archival:**
- **Collection:** `rfqs`
- **Total Records in System:** 1283
- **Records Targeted for Archive:** 1283
- **Source Patterns:** `AI_DISCOVERY`, `AI_MARKET_DISCOVERY`
- **Archive Destination:** A new collection and SQL table named `rfqs_legacy_archive`.

**Execution Mechanics (NO DELETION IN PLACE YET):**
1. Read all documents from `rfqs` where the `source` matches `AI_DISCOVERY`, `AI_MARKET_DISCOVERY`, or `id` contains `seed`.
2. Insert these exact records (preserving IDs, timestamps, and all original fields) into `rfqs_legacy_archive`.
3. Verify the count in the archive destination matches the targeted count.
4. ONLY AFTER verification, remove the original records from the `rfqs` table.
5. Create an audit trail record in `system_logs` detailing the archive count and timestamp.

## 2. Production Data Entry Flow
Now that automated generation (mock buyers, simulation AI seeds) has been disabled in the `marketDiscovery` and `server.ts` modules, all future RFQs will enter the system exclusively via:
- **Verified Buyer Submission:** Real companies submitting RFQs via the Buyer Gateway.
- **Admin Manual Entry:** Admins manually inputting RFQs acquired from off-platform channels.

## 3. Real Buyer Registration Flow
- **Component:** `CorporateRegistry.tsx` & `AuthGateway.tsx`
- **Flow:** Buyers register via Firebase Auth. They must complete the "Corporate Profile" specifying their Company Name, Country, and primary Industry.
- **Verification:** Placed into `PENDING` state until Admin reviews. Once approved, their RFQs move to `OPEN` status for matching.

## 4. Real Supplier Registration Flow
- **Component:** `B2BPartnerRegistration.tsx`
- **Flow:** Suppliers register via Firebase Auth, supplying their product catalog, certifications, and production capacity.
- **Verification:** Admin approves the supplier, moving them to the `VERIFIED` pool. Only `VERIFIED` suppliers can be attached to new Deals.

## 5. First Deal Lifecycle Test Plan
To ensure the pipeline works without mock data:
1. **Submit Real RFQ:** Login as a test Buyer (e.g., test-buyer@domain.com) and submit an RFQ for "Real Test Product" with a valid quantity.
2. **Admin Review:** Admin logs into the Deal Pipeline, sees the RFQ as `OPEN`.
3. **Attach Supplier:** Admin reviews missing requirements and attaches a real Supplier.
4. **Approve Deal:** Admin clicks "Approve First Deal", triggering the real API endpoint.
5. **Database Verification:** 
   - RFQ moves to `MATCH_READY`.
   - New `Deal` record created in DB.
   - New `Match` record created in DB.
   - Commission correctly calculates based on the real Deal Value and Commission Rate.

---

**Awaiting your approval to execute the database archive process.**
