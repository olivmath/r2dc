"use client";

import { useState, useCallback, useEffect } from "react";
import { useSmartAccountClient, useSendUserOperation } from "@account-kit/react";
import { encodeFunctionData, parseEther } from "viem";
import { useQuery } from "@tanstack/react-query";

const flipperAddress = "0xAFBF041d9B94F6e1377A014457a001237F42048C";
const flipperAbi = [
  {
    type: "constructor",
    inputs: [{ name: "token", type: "address", internalType: "address" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "buyState",
    inputs: [],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "claim",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "flip",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "usersMap",
    inputs: [{ name: "owner", type: "address", internalType: "address" }],
    outputs: [
      { name: "state", type: "bool", internalType: "bool" },
      { name: "counter", type: "uint32", internalType: "uint32" },
      { name: "payed", type: "bool", internalType: "bool" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "withdraw",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "Flipped",
    inputs: [
      {
        name: "user",
        type: "address",
        indexed: false,
        internalType: "address",
      },
      {
        name: "counter",
        type: "uint32",
        indexed: false,
        internalType: "uint32",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "StatePurchased",
    inputs: [
      {
        name: "user",
        type: "address",
        indexed: false,
        internalType: "address",
      },
    ],
    anonymous: false,
  },
  { type: "error", name: "InsufficientAmount", inputs: [] },
  { type: "error", name: "InsufficientFlips", inputs: [] },
  { type: "error", name: "NoAuth", inputs: [] },
  { type: "error", name: "TooFlips", inputs: [] },
  { type: "error", name: "TransferFail", inputs: [] },
  { type: "error", name: "WithdrawFailed", inputs: [] },
  { type: "error", name: "YouAlreadyReceived", inputs: [] },
];

export default function FlipperCard() {
  const { client } = useSmartAccountClient({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [refetchCounter, setRefetchCounter] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [transactionUrl, setTransactionUrl] = useState<string>();

  // Query to read counter from contract
  const { data: userState, refetch: refetchUserState } = useQuery({
    queryKey: ["flipperCounter", client?.getAddress(), flipperAddress, refetchCounter],
    queryFn: async () => {
      if (!client) throw new Error("Smart account client not ready");

      const result = (await client.readContract({
        address: flipperAddress,
        abi: flipperAbi,
        functionName: "usersMap",
        args: [client.getAddress()],
      })) as readonly [boolean, number, boolean];

      // Result is a tuple: [state, counter, payed]
      return {
        state: result[0],
        counter: Number(result[1]),
        payed: result[2],
      };
    },
    enabled: !!client,
  });

  // Query to read ETH balance
  const { data: balance } = useQuery({
    queryKey: ["ethBalance", client?.getAddress(), refetchCounter],
    queryFn: async () => {
      if (!client) throw new Error("Smart account client not ready");

      const balanceWei = await client.getBalance({
        address: client.getAddress(),
      });
      // Convert wei to ETH (1 ETH = 10^18 wei)
      const balanceEth = parseFloat((Number(balanceWei) / 1e18).toFixed(6));
      return balanceEth;
    },
    enabled: !!client,
  });

  const { sendUserOperationResult, sendUserOperation } = useSendUserOperation({
    client,
    waitForTxn: true,
    onSuccess: () => {
      setIsLoading(false);
      setError(undefined);
      setShowSuccess(true);

      // Create transaction URL
      if (client?.chain?.blockExplorers && sendUserOperationResult?.hash) {
        setTransactionUrl(
          `${client.chain.blockExplorers.default.url}/tx/${sendUserOperationResult.hash}`
        );
      }

      // Refetch counter after successful transaction
      setRefetchCounter((prev) => prev + 1);
      refetchUserState();

      // Auto-hide success message after 4 seconds
      setTimeout(() => {
        setShowSuccess(false);
        setTransactionUrl(undefined);
      }, 4000);
    },
    onError: (err) => {
      console.error("Transaction error:", err);
      setIsLoading(false);
      setError(err.message || "Transaction failed");
      setShowSuccess(false);
    },
    onMutate: () => {
      setIsLoading(true);
      setError(undefined);
      setShowSuccess(false);
    },
  });

  const buyState = useCallback(() => {
    if (!client) {
      setError("Wallet not connected");
      return;
    }

    sendUserOperation({
      uo: {
        target: flipperAddress,
        data: encodeFunctionData({
          abi: flipperAbi,
          functionName: "buyState",
          args: [],
        }),
        value: parseEther("0.0001"),
      },
    });
  }, [client, sendUserOperation]);

  const flip = useCallback(() => {
    if (!client) {
      setError("Wallet not connected");
      return;
    }

    sendUserOperation({
      uo: {
        target: flipperAddress,
        data: encodeFunctionData({
          abi: flipperAbi,
          functionName: "flip",
          args: [],
        }),
      },
    });
  }, [client, sendUserOperation]);

  const claim = useCallback(() => {
    if (!client) {
      setError("Wallet not connected");
      return;
    }

    sendUserOperation({
      uo: {
        target: flipperAddress,
        data: encodeFunctionData({
          abi: flipperAbi,
          functionName: "claim",
          args: [],
        }),
      },
    });
  }, [client, sendUserOperation]);

  const hasState = userState && userState.counter > 0;
  const canClaim = userState && userState.counter === 10 && !userState.payed;
  const [copied, setCopied] = useState(false);

  const copyAddress = useCallback(() => {
    if (client) {
      navigator.clipboard.writeText(client.getAddress());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [client]);

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
      <h2 className="text-2xl font-bold mb-4">Flipper</h2>

      {/* Wallet Info Section */}
      {client && (
        <div className="bg-gray-50 border border-gray-200 rounded p-4 mb-6">
          <p className="text-xs text-gray-600 mb-2">Your Wallet Address</p>
          <div className="flex items-center gap-2">
            <code className="text-sm font-mono text-gray-800 flex-1 break-all">
              {truncateAddress(client.getAddress())}
            </code>
            <button
              onClick={copyAddress}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-semibold"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>

          {/* Balance Display */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-600">ETH Balance</p>
              <span
                className={`text-sm font-bold ${
                  balance && balance >= 0.001 ? "text-green-600" : "text-red-600"
                }`}
              >
                {balance !== undefined ? `${balance} ETH` : "Loading..."}
              </span>
            </div>
            {balance && balance < 0.001 && (
              <p className="text-xs text-red-600 mt-2">
                ⚠️ Insufficient balance. You need at least 0.001 ETH to play.
              </p>
            )}
          </div>

          {!hasState && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-600 mb-2">Need Sepolia ETH?</p>
              <a
                href="https://sepoliafaucet.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-700 text-xs underline"
              >
                Get free Sepolia ETH from faucet →
              </a>
              <p className="text-xs text-gray-600 mt-2">
                You need at least 0.001 ETH to play (0.0001 + gas)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Counter Display */}
      {hasState && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600 font-semibold">Flips Progress</span>
            <span className="text-lg font-bold text-blue-600">{userState?.counter}/10</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                canClaim ? "bg-green-500" : "bg-blue-500"
              }`}
              style={{ width: `${((userState?.counter || 0) / 10) * 100}%` }}
            ></div>
          </div>
          {canClaim && (
            <p className="text-green-600 text-sm mt-2 font-semibold">
              ✓ Ready to claim reward!
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {showSuccess && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded flex items-center justify-between">
            <span>✓ Transaction successful!</span>
            {transactionUrl && (
              <a
                href={transactionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-800 underline text-sm"
              >
                View transaction →
              </a>
            )}
          </div>
        )}

        {!hasState ? (
          <button
            onClick={buyState}
            disabled={!client || isLoading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Processing..." : "Buy State (0.0001 ETH)"}
          </button>
        ) : (
          <>
            <button
              onClick={flip}
              disabled={!client || isLoading || canClaim}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Processing..." : "Flip"}
            </button>
            <button
              onClick={claim}
              disabled={!client || isLoading || !canClaim}
              className={`font-bold py-2 px-4 rounded ${
                canClaim
                  ? "bg-yellow-500 hover:bg-yellow-700 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {isLoading ? "Processing..." : "Claim Reward"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
