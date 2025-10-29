// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import {Token} from "./Token.sol";

contract Reward {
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

    // INPUT -> Lucas deposita 100 TOKENS
    function found() public {
        if (100 * 1e18 != r2dc.allowance(msg.sender, address(this))) {
            revert("Insufficient Allowance");
        }

        bool ok = r2dc.transferFrom(msg.sender, address(this), 100 * 1e18);
        if (ok != true) {
            revert("Deposit Fail");
        }

        emit Founded();
    }

    // INPUT -> Aluno deposit 1 TOKEN
    function deposit() public {
        // REQUIRE :: Só pode interagir uma vez
        if (deposited[msg.sender] == true) {
            revert("You already do this");
        }

        if (1 * 1e18 != r2dc.allowance(msg.sender, address(this))) {
            revert("Insufficient Allowance");
        }

        bool ok = r2dc.transferFrom(msg.sender, address(this), 1 * 1e18);
        if (ok != true) {
            revert("Deposit Fail");
        }

        deposited[msg.sender] = true;

        emit Deposited(msg.sender);
    }

    // OUTPUT <- Aluno sacar 1 x 2 TOKEN
    function claim() public {
        if (deposited[msg.sender] != true) {
            revert("You must deposit first!");
        }

        bool ok = r2dc.transfer(msg.sender, 2 * 1e18);
        if (ok != true) {
            revert("Claim Fail");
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
}
