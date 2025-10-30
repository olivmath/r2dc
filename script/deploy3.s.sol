// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";

import {Flipper} from "../src/Flipper.sol";

contract Deploy is Script {
    Flipper flipper;

    function setUp() public {}

    function run() public {
        vm.startBroadcast();

        flipper = new Flipper(0x70ed51B53FB968083349B8B037DDF23a0CB36Ae8);

        console.log("FLIPPER ADDRESS: ", address(flipper));

        vm.stopBroadcast();
    }
}
