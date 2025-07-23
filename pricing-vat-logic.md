# Wasper.ai VAT Logic Implementation

## Pricing Structure
- **Essential Plan Base**: €49.00
- **Irish VAT (23%)**: €11.27
- **Total for Irish Customers**: €60.27
- **Total for VAT-Exempt**: €49.00 (with valid EU VAT number)

## Stripe VAT Features to Implement
1. **Automatic VAT Calculation**: Based on customer location
2. **VAT Number Validation**: Real-time EU VAT number verification
3. **VAT Exemption**: Automatic price adjustment for valid VAT numbers
4. **Tax Compliance**: Proper invoicing and tax reporting

## Code Changes Needed (When Stripe is Ready)

### 1. Frontend Checkout Form
- Add VAT number input field
- Real-time VAT validation
- Dynamic price calculation display
- Show VAT breakdown in checkout

### 2. Backend Payment Processing
- Integrate Stripe Tax for automatic VAT handling
- VAT number verification via Stripe
- Price calculation with/without VAT
- Proper tax metadata for invoices

### 3. User Interface Updates
- Display price "from €49" (VAT-exempt)
- Show "€60.27 (incl. VAT)" for Irish customers
- Clear VAT exemption messaging

## Current Status
- ✅ Base pricing structure understood
- ✅ VAT logic documented
- ⏳ Waiting for Stripe API credentials
- ⏳ Ready to implement VAT features once Stripe is connected

## Implementation Priority
1. Get Stripe credentials first
2. Implement VAT collection in checkout
3. Add VAT exemption logic
4. Test with EU VAT numbers
5. Ensure tax compliance reporting