// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

// ERC20
contract Token {
    error InsufficientAmount();
    error InsufficientAllowance();

    string public name = "Road 2 Dev Connect";
    string public symbol = "R2DC";
    uint8 public decimals = 18;
    uint256 public totalSupply = 0;

    address public owner;

    mapping(address owner => uint256 balance) _balance;
    mapping(address owner => mapping(address spender => uint256 amount)) _allowance;

    event Transfer(address from, address to, uint256 amount);
    event Approval(address owner, address spender, uint256 amount);

    function balanceOf(address _owner) public view returns (uint256 balance) {
        return _balance[_owner];
    }

    function allowance(address _owner, address _spender) public view returns (uint256 remaining) {
        return _allowance[_owner][_spender];
    }

    function approve(address _spender, uint256 _value) public returns (bool success) {
        _allowance[msg.sender][_spender] = _value;
        emit Approval(msg.sender, _spender, _value);
        return true;
    }

    function transferFrom(address _from, address _to, uint256 _value) public returns (bool success) {
        uint256 fromBalance = balanceOf(_from);
        if (fromBalance < _value) {
            revert InsufficientAmount();
        }

        uint256 allowed = allowance(_from, msg.sender);
        if (allowed < _value) {
            revert InsufficientAllowance();
        }

        _balance[_from] -= _value;
        _balance[_to] += _value;
        _allowance[_from][msg.sender] = allowed - _value;

        emit Transfer(_from, _to, _value);

        return true;
    }

    function transfer(address _to, uint256 _value) public returns (bool success) {
        uint256 fromBalance = balanceOf(msg.sender);

        if (fromBalance < _value) {
            revert InsufficientAmount();
        }

        _balance[msg.sender] -= _value;
        _balance[_to] += _value;

        emit Transfer(msg.sender, _to, _value);

        return true;
    }

    constructor(address[] memory whitelist) {
        owner = msg.sender;
        totalSupply = 1000 * 1e18;
        _balance[msg.sender] = 1000 * 1e18;
        emit Transfer(address(0), msg.sender, 1000 * 1e18);

        for (uint256 i = 0; i < whitelist.length; i++) {
            address user = whitelist[i];
            _balance[user] = 1 * 1e18;
            totalSupply = 1 * 1e18;
            emit Transfer(address(0), user, 1000 * 1e18);
        }
    }
}
