const hre = require("hardhat");

async function main() {
  const PYUSD_ADDRESS = "0x6c3ea9036406852006290770bedfcaba0e23a0e8";
  
  console.log("Deploying PYUSDBilling contract...");
  
  const PYUSDBilling = await hre.ethers.getContractFactory("PYUSDBilling");
  const billing = await PYUSDBilling.deploy(PYUSD_ADDRESS);
  
  await billing.waitForDeployment();
  
  const address = await billing.getAddress();
  console.log(`PYUSDBilling deployed to: ${address}`);
  console.log(`PYUSD Token Address: ${PYUSD_ADDRESS}`);
  
  console.log("\nDeployment completed!");
  console.log("Save this contract address to interact with your billing system.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });