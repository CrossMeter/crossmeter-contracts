// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
}

contract PYUSDBilling {
    IERC20 public immutable pyusd;
    
    event PaymentProcessed(
        address indexed payer,
        address indexed vendor,
        uint256 amount,
        bytes32 indexed invoiceId
    );
    
    event VendorRegistered(address indexed vendor, string name);
    
    struct Vendor {
        string name;
        bool isRegistered;
        uint256 totalReceived;
    }
    
    mapping(address => Vendor) public vendors;
    mapping(bytes32 => bool) public processedInvoices;
    
    constructor(address _pyusdAddress) {
        pyusd = IERC20(_pyusdAddress);
    }
    
    function registerVendor(string memory _name) external {
        require(bytes(_name).length > 0, "Vendor name cannot be empty");
        
        vendors[msg.sender] = Vendor({
            name: _name,
            isRegistered: true,
            totalReceived: 0
        });
        
        emit VendorRegistered(msg.sender, _name);
    }
    
    function payVendor(
        address _vendor,
        uint256 _amount,
        bytes32 _invoiceId
    ) external {
        require(vendors[_vendor].isRegistered, "Vendor not registered");
        require(_amount > 0, "Amount must be greater than 0");
        require(!processedInvoices[_invoiceId], "Invoice already processed");
        
        processedInvoices[_invoiceId] = true;
        
        require(
            pyusd.transferFrom(msg.sender, _vendor, _amount),
            "Payment transfer failed"
        );
        
        vendors[_vendor].totalReceived += _amount;
        
        emit PaymentProcessed(msg.sender, _vendor, _amount, _invoiceId);
    }
    
    function batchPayVendors(
        address[] memory _vendors,
        uint256[] memory _amounts,
        bytes32[] memory _invoiceIds
    ) external {
        require(
            _vendors.length == _amounts.length && 
            _amounts.length == _invoiceIds.length,
            "Array lengths must match"
        );
        
        for (uint256 i = 0; i < _vendors.length; i++) {
            address vendor = _vendors[i];
            uint256 amount = _amounts[i];
            bytes32 invoiceId = _invoiceIds[i];
            
            require(vendors[vendor].isRegistered, "Vendor not registered");
            require(amount > 0, "Amount must be greater than 0");
            require(!processedInvoices[invoiceId], "Invoice already processed");
            
            processedInvoices[invoiceId] = true;
            
            require(
                pyusd.transferFrom(msg.sender, vendor, amount),
                "Payment transfer failed"
            );
            
            vendors[vendor].totalReceived += amount;
            
            emit PaymentProcessed(msg.sender, vendor, amount, invoiceId);
        }
    }
    
    function getVendorInfo(address _vendor) external view returns (
        string memory name,
        bool isRegistered,
        uint256 totalReceived
    ) {
        Vendor memory vendor = vendors[_vendor];
        return (vendor.name, vendor.isRegistered, vendor.totalReceived);
    }
    
    function isInvoiceProcessed(bytes32 _invoiceId) external view returns (bool) {
        return processedInvoices[_invoiceId];
    }
}