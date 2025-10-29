// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script} from "forge-std/Script.sol";
import {Reward} from "../src/Reward.sol";

contract Deploy is Script {
    Reward rw;

    function setUp() public {}

    function run() public {
        vm.startBroadcast();
        
        rw = new Reward(0x5FbDB2315678afecb367f032d93F642f64180aa3);

        // 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

        vm.stopBroadcast();
    }
}
