# Flipper.sol Audit Report

This report details the findings of an audit of the `Flipper.sol` smart contract. The audit focused on security vulnerabilities and code quality improvements.

## High-Severity Vulnerabilities

### 1. Reentrancy in `claim()`

**Description:**
The `claim()` function makes an external call to `r2dc.transfer()`. A malicious `Token` contract could call back into the `claim()` function, allowing a user to drain the contract of its reward tokens.

**Recommendation:**
Use the **Checks-Effects-Interactions pattern**. First, update the contract's state to prevent re-entry, then make the external call. A reentrancy guard is the best practice.

**Example:**
```solidity
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Flipper is ReentrancyGuard {
    // ...

    function claim() public nonReentrant {
        validateUser(msg.sender);
        if (usersMap[msg.sender].counter < 10) {
            revert("INSUFFICIENT_FLIPS");
        }
        if (usersMap[msg.sender].counter > 11) {
            revert("TOO_FLIPS");
        }

        // Mark as claimed before the external call
        usersMap[msg.sender].counter = 0; // Or some other state to prevent re-claiming

        bool ok = r2dc.transfer(msg.sender, 1 * 1e18);
        if (ok == false) {
            revert("TRANSFER_FAIL");
        }
    }
}
```

## Medium-Severity Vulnerabilities

### 1. Ether Locked in Contract

**Description:**
The `buyState()` function accepts Ether, but there is no function to withdraw the collected funds. Any Ether sent to this contract will be locked forever.

**Recommendation:**
Implement a `withdraw()` function that can only be called by the owner of the contract.

**Example:**
```solidity
import "@openzeppelin/contracts/access/Ownable.sol";

contract Flipper is Ownable {
    // ...

    function withdraw() public onlyOwner {
        (bool success, ) = payable(owner()).call{value: address(this).balance}("");
        require(success, "WITHDRAW_FAILED");
    }
}
```

## Low-Severity Vulnerabilities & Best Practices

### 1. Use of Custom Errors
**Description:**
The contract uses string-based error messages (e.g., `revert("INSUFFICIENT_AMOUNT")`). Custom errors are more gas-efficient and provide better error descriptions.

**Recommendation:**
Replace string-based reverts with custom errors.

**Example:**
```solidity
error InsufficientAmount();
// ...
if (msg.value < 1 ether) {
    revert InsufficientAmount();
}
```

### 2. Magic Numbers
**Description:**
The contract uses "magic numbers" (e.g., `1 ether`, `10`, `11`). This makes the code harder to read and maintain.

**Recommendation:**
Define these values as `constant` variables.

**Example:**
```solidity
uint256 private constant PRICE = 1 ether;
uint32 private constant MIN_FLIPS = 10;
uint32 private constant MAX_FLIPS = 11;
```

### 3. Missing Events
**Description:**
The `buyState()` function changes the state of the contract but does not emit an event.

**Recommendation:**
Emit an event for all state-changing operations.

**Example:**
```solidity
event StatePurchased(address indexed user);

function buyState() public payable {
    // ...
    emit StatePurchased(msg.sender);
}
```

### 4. Redundant Validation
**Description:**
In the `claim()` function, the call to `validateUser()` is redundant because the subsequent check `usersMap[msg.sender].counter < 10` already covers the condition.

**Recommendation:**
Remove the `validateUser()` call from the `claim()` function.

### 5. Unclear Claiming Logic
**Description:**
The logic in `claim()` that reverts if `counter > 11` is not immediately clear.

**Recommendation:**
Add comments to explain the reasoning behind this logic, or simplify it if possible. If the user can only claim at 10 or 11 flips, the condition could be `usersMap[msg.sender].counter >= 10`.

### 6. Lack of Input Validation
**Description:**
The constructor does not validate that the provided `token` address is a valid contract.

**Recommendation:**
Add a check in the constructor to ensure the `token` address is a contract.

**Example:**
```solidity
constructor(address token) {
    if (token.code.length == 0) {
        revert("INVALID_TOKEN_ADDRESS");
    }
    r2dc = Token(token);
}
```

### 7. Use SafeERC20
**Description:**
Not all ERC20 tokens return a boolean on `transfer`.

**Recommendation:**
Use OpenZeppelin's `SafeERC20` library to ensure safe interactions with ERC20 tokens.

**Example:**
```solidity
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract Flipper {
    using SafeERC20 for Token;
    // ...

    function claim() public {
        // ...
        r2dc.safeTransfer(msg.sender, 1 * 1e18);
    }
}
```
