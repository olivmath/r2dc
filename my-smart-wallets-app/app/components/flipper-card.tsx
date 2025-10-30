"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useAccount } from "@account-kit/react";

const flipperAddress = "0xfD5e84ABD3114d8956a8d11e0a3aF110C171FD8D";
const flipperAbi = [{"type":"constructor","inputs":[{"name":"token","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"buyState","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"claim","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"flip","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Flipped","inputs":[{"name":"user","type":"address","indexed":false,"internalType":"address"},{"name":"counter","type":"uint32","indexed":false,"internalType":"uint32"}],"anonymous":false},{"type":"event","name":"StatePurchased","inputs":[{"name":"user","type":"address","indexed":false,"internalType":"address"}],"anonymous":false},{"type":"error","name":"InsufficientAmount","inputs":[]},{"type":"error","name":"InsufficientFlips","inputs":[]},{"type":"error","name":"NoAuth","inputs":[]},{"type":"error","name":"TooFlips","inputs":[]},{"type":"error","name":"TransferFail","inputs":[]},{"type":"error","name":"WithdrawFailed","inputs":[]},{"type":"error","name":"YouAlreadyReceived","inputs":[]}];

export default function FlipperCard() {
  const { address, isConnected } = useAccount();
  const [flipperContract, setFlipperContract] = useState(null);
  const [state, setState] = useState(null);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    if (isConnected) {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const contract = new ethers.Contract(flipperAddress, flipperAbi, signer);
      setFlipperContract(contract);
    }
  }, [isConnected]);

  const buyState = async () => {
    try {
      const tx = await flipperContract.buyState({ value: ethers.utils.parseEther("1") });
      await tx.wait();
      alert("State purchased successfully!");
    } catch (error) {
      console.error(error);
      alert("Error purchasing state. See console for details.");
    }
  };

  const flip = async () => {
    try {
      const tx = await flipperContract.flip();
      await tx.wait();
      alert("Flipped successfully!");
    } catch (error) {
      console.error(error);
      alert("Error flipping. See console for details.");
    }
  };

  const claim = async () => {
    try {
      const tx = await flipperContract.claim();
      await tx.wait();
      alert("Claimed successfully!");
    } catch (error) {
      console.error(error);
      alert("Error claiming. See console for details.");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-4">Flipper</h2>
      <div className="flex flex-col gap-4">
        <button onClick={buyState} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
          Buy State (1 ETH)
        </button>
        <button onClick={flip} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
          Flip
        </button>
        <button onClick={claim} className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded">
          Claim
        </button>
      </div>
    </div>
  );
}