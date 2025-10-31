// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

// DADO que meu contrato tem um estado booleano
// QUANDO eu chamo a função flip()
// ENTÃO o estado booleano deve ser invertido
// E deve emitir um evento FLIPPED

// DADO que alguém tem um state
// QUANDO outro usuário tentar modificar o state
// ENTAO deve receber um erro de NO_AUTH

// DADO que alguém tem um state
// QUANDO ele tentar flipar state
// ENTAO o estado booleano deve ser invertido
// E deve emitir um evento FLIPPED com o address do dono

import {Token} from "./Token.sol";

contract Flipper {
    error YouAlreadyReceived();
    error InsufficientAmount();
    error InsufficientFlips();
    error WithdrawFailed();
    error TransferFail();
    error TooFlips();
    error NoAuth();

    uint256 private constant PRICE = 0.0001 ether;
    uint32 private constant MAX_FLIPS = 10;

    struct State {
        bool state;
        uint32 counter;
        bool payed;
    }

    Token r2dc;
    address owner;

    event Flipped(address user, uint32 counter);
    event StatePurchased(address user);

    mapping(address owner => State) usersMap;

    function buyState() public payable {
        if (msg.value < PRICE) {
            revert InsufficientAmount();
        }

        usersMap[msg.sender] = State({state: false, counter: 1, payed: false});

        emit StatePurchased(msg.sender);
    }

    function validateUser(address user) private view {
        if (usersMap[user].counter < 1) {
            revert NoAuth();
        }
    }

    function flip() public {
        validateUser(msg.sender);

        State memory currentState = usersMap[msg.sender];
        usersMap[msg.sender].state = !currentState.state;
        usersMap[msg.sender].counter = currentState.counter + 1;

        emit Flipped(msg.sender, usersMap[msg.sender].counter);
    }

    function claim() public {
        // USER JUST CLAIM IF HAVE 10 FLIPPS
        if (usersMap[msg.sender].counter != MAX_FLIPS) {
            revert InsufficientFlips();
        }

        if (usersMap[msg.sender].payed == true) {
            revert YouAlreadyReceived();
        }

        usersMap[msg.sender].payed = true;

        bool ok = r2dc.transfer(msg.sender, 1 * 1e18);
        if (ok == false) {
            revert TransferFail();
        }
    }

    constructor(address token) {
        r2dc = Token(token);
        owner = msg.sender;
    }

    function withdraw() public {
        (bool success, ) = payable(owner).call{value: address(this).balance}("");
        if (success == false) {
            revert WithdrawFailed();
        }
    }
}
