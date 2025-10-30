// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import {Token} from "./Token.sol";

contract Reward {
    error OnlyOwner();
    error InsufficientAllowance();
    error DepositFail();
    error YouAlreadyDoThis();
    error YouMustDepositFirst();
    error ClaimFail();

    address public owner;
    Token r2dc;

    mapping(address student => bool deposited) deposited;

    event Deposited(address student);
    event Claimed(address student);
    event Founded();

    constructor(address token) {
        owner = msg.sender;
        r2dc = Token(token);
    }

    modifier onlyOwner() {
        if (msg.sender != owner) {
            revert OnlyOwner();
        }
        _;
    }

    // INPUT -> Lucas deposita 100 TOKENS
    function found() public onlyOwner {
        if (100 * 1e18 != r2dc.allowance(msg.sender, address(this))) {
            revert InsufficientAllowance();
        }

        bool ok = r2dc.transferFrom(msg.sender, address(this), 100 * 1e18);
        if (ok != true) {
            revert DepositFail();
        }

        emit Founded();
    }

    // INPUT -> Aluno deposit 1 TOKEN
    function deposit() public {
        // REQUIRE :: Só pode interagir uma vez
        if (deposited[msg.sender] == true) {
            revert YouAlreadyDoThis();
        }

        if (1 * 1e18 != r2dc.allowance(msg.sender, address(this))) {
            revert InsufficientAllowance();
        }

        bool ok = r2dc.transferFrom(msg.sender, address(this), 1 * 1e18);
        if (ok != true) {
            revert DepositFail();
        }

        deposited[msg.sender] = true;

        emit Deposited(msg.sender);
    }

    // OUTPUT <- Aluno sacar 1 x 2 TOKEN
    function claim() public {
        if (deposited[msg.sender] != true) {
            revert YouMustDepositFirst();
        }

        bool ok = r2dc.transfer(msg.sender, 2 * 1e18);
        if (ok != true) {
            revert ClaimFail();
        }

        emit Claimed(msg.sender);
    }

    // Check if a student has already deposited
    function getDeposit(address student) public view returns (bool) {
        return deposited[student];
    }

    // Check the contract's token balance
    function getBalance() public view returns (uint256) {
        return r2dc.balanceOf(address(this));
    }

    // Read helpers
    function getToken() public view returns (address) {
        return address(r2dc);
    }

    function allowanceToThis(address owner_) public view returns (uint256) {
        return r2dc.allowance(owner_, address(this));
    }

    function canDeposit(address student) public view returns (bool) {
        return deposited[student] == false && r2dc.allowance(student, address(this)) >= 1 * 1e18;
    }

    function canFound(address funder) public view returns (bool) {
        return r2dc.allowance(funder, address(this)) >= 100 * 1e18;
    }

    function claimAmount(address student) public view returns (uint256) {
        return deposited[student] ? 2 * 1e18 : 0;
    }

    function claimsCapacity() public view returns (uint256) {
        return r2dc.balanceOf(address(this)) / (2 * 1e18);
    }

    function depositAmount() public pure returns (uint256) {
        return 1 * 1e18;
    }

    function foundingAmount() public pure returns (uint256) {
        return 100 * 1e18;
    }

    function tokenName() public view returns (string memory) {
        return r2dc.name();
    }

    function tokenSymbol() public view returns (string memory) {
        return r2dc.symbol();
    }

    function tokenDecimals() public view returns (uint8) {
        return r2dc.decimals();
    }
}
