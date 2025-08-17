const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PYUSDBilling", function () {
  let billing;
  let mockPYUSD;
  let owner;
  let vendor;
  let payer;
  let addrs;

  beforeEach(async function () {
    [owner, vendor, payer, ...addrs] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    mockPYUSD = await MockERC20.deploy("PayPal USD", "PYUSD", 6);

    const PYUSDBilling = await ethers.getContractFactory("PYUSDBilling");
    billing = await PYUSDBilling.deploy(await mockPYUSD.getAddress());

    await mockPYUSD.mint(payer.address, ethers.parseUnits("1000", 6));
    await mockPYUSD.connect(payer).approve(await billing.getAddress(), ethers.parseUnits("1000", 6));
  });

  describe("Vendor Registration", function () {
    it("Should register a vendor successfully", async function () {
      await billing.connect(vendor).registerVendor("Test Vendor");
      
      const [name, isRegistered, totalReceived] = await billing.getVendorInfo(vendor.address);
      expect(name).to.equal("Test Vendor");
      expect(isRegistered).to.be.true;
      expect(totalReceived).to.equal(0);
    });

    it("Should emit VendorRegistered event", async function () {
      await expect(billing.connect(vendor).registerVendor("Test Vendor"))
        .to.emit(billing, "VendorRegistered")
        .withArgs(vendor.address, "Test Vendor");
    });

    it("Should reject empty vendor name", async function () {
      await expect(billing.connect(vendor).registerVendor(""))
        .to.be.revertedWith("Vendor name cannot be empty");
    });
  });

  describe("Payment Processing", function () {
    beforeEach(async function () {
      await billing.connect(vendor).registerVendor("Test Vendor");
    });

    it("Should process payment successfully", async function () {
      const amount = ethers.parseUnits("100", 6);
      const invoiceId = ethers.keccak256(ethers.toUtf8Bytes("invoice1"));

      await expect(billing.connect(payer).payVendor(vendor.address, amount, invoiceId))
        .to.emit(billing, "PaymentProcessed")
        .withArgs(payer.address, vendor.address, amount, invoiceId);

      const vendorBalance = await mockPYUSD.balanceOf(vendor.address);
      expect(vendorBalance).to.equal(amount);

      const [, , totalReceived] = await billing.getVendorInfo(vendor.address);
      expect(totalReceived).to.equal(amount);
    });

    it("Should reject payment to unregistered vendor", async function () {
      const amount = ethers.parseUnits("100", 6);
      const invoiceId = ethers.keccak256(ethers.toUtf8Bytes("invoice1"));

      await expect(billing.connect(payer).payVendor(addrs[0].address, amount, invoiceId))
        .to.be.revertedWith("Vendor not registered");
    });

    it("Should reject duplicate invoice payment", async function () {
      const amount = ethers.parseUnits("100", 6);
      const invoiceId = ethers.keccak256(ethers.toUtf8Bytes("invoice1"));

      await billing.connect(payer).payVendor(vendor.address, amount, invoiceId);

      await expect(billing.connect(payer).payVendor(vendor.address, amount, invoiceId))
        .to.be.revertedWith("Invoice already processed");
    });

    it("Should reject zero amount payment", async function () {
      const invoiceId = ethers.keccak256(ethers.toUtf8Bytes("invoice1"));

      await expect(billing.connect(payer).payVendor(vendor.address, 0, invoiceId))
        .to.be.revertedWith("Amount must be greater than 0");
    });
  });

  describe("Batch Payments", function () {
    let vendor2;

    beforeEach(async function () {
      vendor2 = addrs[0];
      await billing.connect(vendor).registerVendor("Vendor 1");
      await billing.connect(vendor2).registerVendor("Vendor 2");
    });

    it("Should process batch payments successfully", async function () {
      const vendors = [vendor.address, vendor2.address];
      const amounts = [ethers.parseUnits("50", 6), ethers.parseUnits("75", 6)];
      const invoiceIds = [
        ethers.keccak256(ethers.toUtf8Bytes("invoice1")),
        ethers.keccak256(ethers.toUtf8Bytes("invoice2"))
      ];

      await billing.connect(payer).batchPayVendors(vendors, amounts, invoiceIds);

      expect(await mockPYUSD.balanceOf(vendor.address)).to.equal(amounts[0]);
      expect(await mockPYUSD.balanceOf(vendor2.address)).to.equal(amounts[1]);
    });

    it("Should reject mismatched array lengths", async function () {
      const vendors = [vendor.address];
      const amounts = [ethers.parseUnits("50", 6), ethers.parseUnits("75", 6)];
      const invoiceIds = [ethers.keccak256(ethers.toUtf8Bytes("invoice1"))];

      await expect(billing.connect(payer).batchPayVendors(vendors, amounts, invoiceIds))
        .to.be.revertedWith("Array lengths must match");
    });
  });

  describe("Invoice Tracking", function () {
    it("Should track processed invoices", async function () {
      const invoiceId = ethers.keccak256(ethers.toUtf8Bytes("invoice1"));
      
      expect(await billing.isInvoiceProcessed(invoiceId)).to.be.false;
      
      await billing.connect(vendor).registerVendor("Test Vendor");
      await billing.connect(payer).payVendor(vendor.address, ethers.parseUnits("100", 6), invoiceId);
      
      expect(await billing.isInvoiceProcessed(invoiceId)).to.be.true;
    });
  });
});