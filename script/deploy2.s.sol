// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script} from "forge-std/Script.sol";
import {Reward} from "../src/Reward.sol";

contract Deploy is Script {
    Reward rw;

    function setUp() public {}

    function run() public {
        vm.startBroadcast();
        
        rw = new Reward(0x70ed51B53FB968083349B8B037DDF23a0CB36Ae8);

        // 

        vm.stopBroadcast();
    }
}
