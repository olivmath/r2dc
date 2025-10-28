// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script} from "forge-std/Script.sol";
import {Token} from "../src/Token.sol";

contract Deploy is Script {
    Token token;
    address[] whitelist = [0xBD4dc7d9256A5F152e2eE116bFdFd015531F8D13, 0x904d633437D184538C44Fe2019491C8342E87ab1];

    function setUp() public {}

    function run() public {
        vm.startBroadcast();
        
        token = new Token(whitelist);

        vm.stopBroadcast();
    }
}
