# PYUSD Billing Infrastructure

A smart contract billing system for crypto dApps using PayPal USD (PYUSD) for payments from users to vendors.

## Features

- **Vendor Registration**: Vendors can register with a name to accept payments
- **Secure Payments**: Users pay vendors using PYUSD with invoice tracking
- **Batch Payments**: Support for multiple payments in a single transaction
- **Invoice Tracking**: Prevents duplicate payments using unique invoice IDs
- **Payment History**: Track total payments received by each vendor

## Contract Addresses

- **PYUSD Token (Ethereum Mainnet)**: `0x6c3ea9036406852006290770bedfcaba0e23a0e8`
- **PYUSDBilling Contract**: Deploy using the provided scripts

## Setup

1. Install dependencies:
```bash
npm install
```

2. Compile contracts:
```bash
npm run compile
```

3. Run tests:
```bash
npx hardhat run test/simple-test.js
```

## Deployment

### Local Development
```bash
# Start local Hardhat network
npm run node

# In another terminal, deploy to local network
npm run deploy
```

### Ethereum Mainnet
```bash
# Set environment variables
export ETHEREUM_RPC_URL="your_ethereum_rpc_url"
export PRIVATE_KEY="your_private_key"

# Deploy to mainnet
npx hardhat run scripts/deploy.js --network ethereum
```

## Usage

### 1. Vendor Registration
Vendors must register before accepting payments:
```solidity
billing.registerVendor("My Business Name");
```

### 2. Making Payments
Users need to approve PYUSD spending first, then pay:
```solidity
// Approve PYUSD spending
pyusd.approve(billingAddress, amount);

// Pay vendor
bytes32 invoiceId = keccak256("unique_invoice_id");
billing.payVendor(vendorAddress, amount, invoiceId);
```

### 3. Batch Payments
Pay multiple vendors in one transaction:
```solidity
address[] memory vendors = [vendor1, vendor2];
uint256[] memory amounts = [amount1, amount2];
bytes32[] memory invoiceIds = [invoice1, invoice2];

billing.batchPayVendors(vendors, amounts, invoiceIds);
```

### 4. Check Vendor Info
```solidity
(string memory name, bool isRegistered, uint256 totalReceived) = 
    billing.getVendorInfo(vendorAddress);
```

## Integration Example

```javascript
const { ethers } = require("ethers");

// Contract addresses
const PYUSD_ADDRESS = "0x6c3ea9036406852006290770bedfcaba0e23a0e8";
const BILLING_ADDRESS = "your_deployed_billing_address";

// Initialize contracts
const pyusd = new ethers.Contract(PYUSD_ADDRESS, pyusdAbi, signer);
const billing = new ethers.Contract(BILLING_ADDRESS, billingAbi, signer);

// Pay a vendor
async function payVendor(vendorAddress, amount, invoiceId) {
    // Approve PYUSD spending
    await pyusd.approve(BILLING_ADDRESS, amount);
    
    // Make payment
    await billing.payVendor(vendorAddress, amount, invoiceId);
}
```

## Security Features

- **Invoice Duplication Prevention**: Each invoice ID can only be used once
- **Vendor Verification**: Only registered vendors can receive payments
- **Amount Validation**: Prevents zero-amount payments
- **ERC20 Safety**: Uses standard ERC20 transferFrom for secure token transfers

## Gas Optimization

- Batch payments reduce gas costs for multiple transfers
- Events provide efficient off-chain tracking
- Minimal storage usage with packed structs

## Development

- Built with Hardhat and Solidity 0.8.19
- Tested with mock ERC20 contracts
- Compatible with existing PYUSD infrastructure

## License

MIT