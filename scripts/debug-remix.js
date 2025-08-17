// Debug script for Remix issues
const hre = require("hardhat");

async function main() {
  console.log("🔍 Debugging PYUSD transfer issues...\n");
  
  // PYUSD contract address on mainnet
  const PYUSD_ADDRESS = "0x6c3ea9036406852006290770bedfcaba0e23a0e8";
  
  // Your addresses (replace with actual addresses from Remix)
  const USER_ADDRESS = "0x..."; // Replace with your wallet address
  const VENDOR_ADDRESS = "0x..."; // Replace with vendor address
  const BILLING_CONTRACT = "0x..."; // Replace with deployed billing contract
  
  console.log("Addresses to check:");
  console.log("User:", USER_ADDRESS);
  console.log("Vendor:", VENDOR_ADDRESS);
  console.log("Billing Contract:", BILLING_CONTRACT);
  console.log("PYUSD Token:", PYUSD_ADDRESS);
  console.log();
  
  // PYUSD ABI (minimal for checking balance and allowance)
  const pyusdAbi = [
    "function balanceOf(address account) external view returns (uint256)",
    "function allowance(address owner, address spender) external view returns (uint256)",
    "function decimals() external view returns (uint8)"
  ];
  
  try {
    // Connect to PYUSD contract
    const pyusd = await hre.ethers.getContractAt(pyusdAbi, PYUSD_ADDRESS);
    
    // Check user's PYUSD balance
    const balance = await pyusd.balanceOf(USER_ADDRESS);
    const decimals = await pyusd.decimals();
    console.log("✅ User PYUSD balance:", hre.ethers.utils.formatUnits(balance, decimals));
    
    // Check allowance for billing contract
    const allowance = await pyusd.allowance(USER_ADDRESS, BILLING_CONTRACT);
    console.log("✅ Billing contract allowance:", hre.ethers.utils.formatUnits(allowance, decimals));
    
    console.log("\n🔧 Troubleshooting steps:");
    
    if (balance.eq(0)) {
      console.log("❌ Issue: User has no PYUSD tokens");
      console.log("💡 Solution: Get PYUSD tokens first");
    }
    
    if (allowance.eq(0)) {
      console.log("❌ Issue: No allowance set for billing contract");
      console.log("💡 Solution: Call approve() first:");
      console.log(`   pyusd.approve("${BILLING_CONTRACT}", amount)`);
    }
    
    console.log("\n📋 Correct transaction order:");
    console.log("1. Get PYUSD tokens (if balance is 0)");
    console.log("2. Call pyusd.approve(billingContract, amount)");
    console.log("3. Call billing.payVendor(vendor, amount, invoiceId)");
    
    console.log("\n⚙️ Remix settings:");
    console.log("- Gas Limit: 300000 (or higher)");
    console.log("- Gas Price: Use default or check current network fees");
    
  } catch (error) {
    console.error("❌ Error connecting to contracts:", error.message);
    console.log("\n💡 Make sure you're connected to the correct network (Ethereum mainnet)");
  }
}

main()
  .then(() => console.log("\n✅ Debug complete"))
  .catch((error) => {
    console.error("Debug failed:", error);
    process.exit(1);
  });