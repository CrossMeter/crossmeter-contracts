const { ethers } = require("hardhat");

async function main() {
  console.log("Testing PYUSDBilling contract deployment...");
  
  // Deploy mock PYUSD
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const mockPYUSD = await MockERC20.deploy("PayPal USD", "PYUSD", 6);
  await mockPYUSD.deployed();
  console.log("Mock PYUSD deployed to:", mockPYUSD.address);
  
  // Deploy billing contract
  const PYUSDBilling = await ethers.getContractFactory("PYUSDBilling");
  const billing = await PYUSDBilling.deploy(mockPYUSD.address);
  await billing.deployed();
  console.log("PYUSDBilling deployed to:", billing.address);
  
  // Get signers
  const [owner, vendor, payer] = await ethers.getSigners();
  
  // Test vendor registration
  console.log("\nTesting vendor registration...");
  const tx1 = await billing.connect(vendor).registerVendor("Test Vendor");
  await tx1.wait();
  console.log("✓ Vendor registered successfully");
  
  // Mint tokens to payer and approve
  console.log("\nSetting up payment test...");
  const amount = ethers.utils.parseUnits("100", 6);
  await mockPYUSD.mint(payer.address, amount);
  await mockPYUSD.connect(payer).approve(billing.address, amount);
  console.log("✓ Tokens minted and approved");
  
  // Test payment
  console.log("\nTesting payment...");
  const invoiceId = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("invoice1"));
  const tx2 = await billing.connect(payer).payVendor(vendor.address, amount, invoiceId);
  await tx2.wait();
  console.log("✓ Payment processed successfully");
  
  // Check balances
  const vendorBalance = await mockPYUSD.balanceOf(vendor.address);
  console.log("Vendor balance:", ethers.utils.formatUnits(vendorBalance, 6), "PYUSD");
  
  const vendorInfo = await billing.getVendorInfo(vendor.address);
  console.log("Vendor total received:", ethers.utils.formatUnits(vendorInfo.totalReceived, 6), "PYUSD");
  
  console.log("\n✅ All tests passed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Test failed:", error);
    process.exit(1);
  });