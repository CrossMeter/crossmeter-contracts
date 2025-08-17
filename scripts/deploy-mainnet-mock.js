const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Mock PYUSD and Billing contracts to Ethereum mainnet...");
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await deployer.getBalance();
  console.log("Account balance:", hre.ethers.utils.formatEther(balance), "ETH");
  
  if (balance.lt(hre.ethers.utils.parseEther("0.1"))) {
    console.warn("⚠️ Warning: Low ETH balance. You may need more ETH for gas fees.");
  }
  
  console.log("\n1️⃣ Deploying MockERC20 (Mock PYUSD)...");
  const MockERC20 = await hre.ethers.getContractFactory("MockERC20");
  const mockPYUSD = await MockERC20.deploy("Mock PayPal USD", "mPYUSD", 6);
  await mockPYUSD.deployed();
  console.log("✅ Mock PYUSD deployed to:", mockPYUSD.address);
  
  console.log("\n2️⃣ Deploying PYUSDBilling contract...");
  const PYUSDBilling = await hre.ethers.getContractFactory("PYUSDBilling");
  const billing = await PYUSDBilling.deploy(mockPYUSD.address);
  await billing.deployed();
  console.log("✅ PYUSDBilling deployed to:", billing.address);
  
  console.log("\n🎉 Deployment completed!");
  console.log("=".repeat(50));
  console.log("📋 Contract Addresses:");
  console.log("Mock PYUSD (mPYUSD):", mockPYUSD.address);
  console.log("Billing Contract:", billing.address);
  console.log("Deployer Address:", deployer.address);
  
  console.log("\n📝 Next Steps:");
  console.log("1. Add these contract addresses to Remix");
  console.log("2. Mint some mPYUSD tokens to your wallet:");
  console.log(`   mockPYUSD.mint("${deployer.address}", amount)`);
  console.log("3. Register as a vendor in the billing contract");
  console.log("4. Approve and test payments");
  
  console.log("\n🔗 Verify contracts on Etherscan:");
  console.log(`https://etherscan.io/address/${mockPYUSD.address}`);
  console.log(`https://etherscan.io/address/${billing.address}`);
  
  console.log("\n💡 Import token to MetaMask:");
  console.log("Token Address:", mockPYUSD.address);
  console.log("Symbol: mPYUSD");
  console.log("Decimals: 6");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });