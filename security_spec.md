# Security Specification - Nexgen Ceylon Trade Matrix

## Data Invariants
1. **Suppliers**: Must have a valid name, country, and at least one category.
2. **RFQs**: Must have a buyer name, material, and quantity. Status must be one of OPEN, MATCHED, or CLOSED.
3. **Transactions**: Must have numeric amount, currency code, and valid status (WAITING, CLEARING, COMPLETED).
4. **Agents**: Status must be tracked for all 13 system nodes.

## The "Dirty Dozen" Payloads (Targeting Firestore Rules)

### 1. Identity Spoofing (Supplier)
Attempt to create a supplier document with a spoofed `id` that doesn't match the auto-generated one, or modifying `updatedAt` to a future date manually.
```json
{
  "name": "Hacker Corp",
  "country": "Unknown",
  "categories": ["illegal"],
  "verified": true,
  "updatedAt": "2099-01-01T00:00:00Z"
}
```

### 2. State Shortcutting (RFQ)
Attempt to create an RFQ already in "CLOSED" status without matching.
```json
{
  "buyerName": "Shadow Buyer",
  "material": "Gold",
  "quantity": "1000kg",
  "status": "CLOSED"
}
```

### 3. Resource Poisoning (Transaction)
Injecting a massive string into the currency field to cause resource exhaustion.
```json
{
  "amount": 100,
  "currency": "REALLY_LONG_STRING_REPEATED_10000_TIMES...",
  "status": "COMPLETED"
}
```

### 4. Unauthorized Agent Tampering
Attempting to set an agent's status to "OFFLINE" from the client side.
```json
{
  "agentId": "AEGIS_HEALER",
  "status": "OFFLINE"
}
```

### 5. Negative Transaction Amount
Attempting to create a transaction with a negative value.
```json
{
  "amount": -5000,
  "currency": "USD",
  "status": "WAITING"
}
```

### 6. Missing Required Fields (Supplier)
Attempting to create a supplier without categories.
```json
{
  "name": "Incomplete Supplier",
  "country": "Sri Lanka"
}
```

### 7. Invalid Enum Value (RFQ Status)
Setting status to something not in the enum.
```json
{
  "buyerName": "Test",
  "material": "Tea",
  "quantity": "10kg",
  "status": "HACKED"
}
```

### 8. PII Leak via Blanket Read
An unauthenticated user attempting to list all transactions.
`GET /transactions` -> Should be REJECTED.

### 9. Price Manipulation
Attempting to update a transaction amount after it's been created.
`PATCH /transactions/tx123` with `{ "amount": 0.01 }`.

### 10. ID Poisoning (Path Variable)
Using a 2KB string as a document ID in a GET request.
`GET /suppliers/VERY_LONG_ID...`

### 11. Bypassing Verification
A regular user attempting to set `verified: true` on their own supplier record.
```json
{
  "name": "My Shop",
  "verified": true
}
```

### 12. Transaction Status Jump
Attempting to move a transaction from WAITING directly to COMPLETED without CLEARING if logic requires it (though here it might be simpler).
Actually, let's say updating `timestamp` to a fake past date.
```json
{
  "timestamp": "2000-01-01T00:00:00Z"
}
```
