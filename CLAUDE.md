# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **hybrid Web3 application** combining a **Next.js 14 frontend** with **Solidity smart contracts** managed by Foundry. The project is part of the Road2DevConnect (R2DC) community event and demonstrates smart wallet integration, NFT minting, token rewards, and a simple game contract.

**Key Technologies**: Next.js 14, TypeScript, React, Alchemy Account Kit (ERC-4337), TailwindCSS, Foundry (Solidity), wagmi/viem

## Development Commands

### Frontend (Next.js App)

Located in `my-smart-wallets-app/`

```bash
# Development
cd my-smart-wallets-app
npm run dev                    # Start dev server (http://localhost:3000)
npm run build                  # Production build
npm run start                  # Run production build
npm run lint                   # Run ESLint

# To run a single file or specific linting
npm run lint -- app/page.tsx   # Lint specific file
```

**Note**: Project uses `pnpm` as package manager (pnpm-lock.yaml present)

### Smart Contracts (Foundry)

Located in repository root

```bash
# Build and Test
forge build                    # Compile all contracts
forge test                     # Run all tests
forge test --match-test testName  # Run specific test
forge test -vv                 # Verbose test output

# Code Quality
forge fmt                      # Format Solidity code
forge fmt --check             # Check if code needs formatting

# Deployment and Interaction
forge script script/deploy.s.sol:DeployName --rpc-url <url> --broadcast
cast send <contract> <function> <args> --rpc-url <url> --private-key <key>
cast call <contract> <function> <args> --rpc-url <url>  # Read-only calls

# Local Development
anvil                          # Start local Ethereum node (port 8545)
forge snapshot                 # Generate/update gas snapshots

# Help
forge --help
cast --help
```

## Project Architecture

### Frontend Architecture

**Entry Point**: `app/page.tsx`
- Uses Alchemy Account Kit for embedded smart wallets (ERC-4337)
- Wraps app with providers in `app/providers.tsx`: `AlchemyAccountProvider` and `QueryClientProvider`
- Supports email, passkey, and social login (Google, Facebook)

**Component Structure**:
```
app/page.tsx (Home)
├── Header (app/components/header.tsx)
├── Left Column:
│   ├── UserInfoCard (user profile display)
│   └── LearnMore (informational section)
└── Right Column:
    ├── NftMintCard (NFT minting interface)
    └── FlipperCard (Flipper game contract UI)
```

**Custom Hooks** (`app/hooks/`):
- `useMintNFT` - Handles NFT minting transactions
- `useReadNFTData` - Fetches NFT contract data
- `useNftContractAddress` - Gets NFT contract address from chain

**Key Configuration**:
- `config.ts` - Alchemy Account Kit setup with API key, policy ID, and multi-chain support
- `lib/chains.ts` - Multi-chain configuration (12+ EVM networks including Arbitrum Sepolia, Base, Polygon, Ethereum Sepolia, etc.)
- `lib/constants.ts` - Application constants
- `lib/utils.ts` - Helper functions

**Styling**: TailwindCSS + shadcn/ui components (headless UI primitives)

### Smart Contracts Architecture

**Three main contracts** in `src/`:

1. **Token.sol** - ERC20 token ("Road 2 Dev Connect")
   - 1000 total supply
   - Distributes 1 token to whitelisted addresses
   - Base token used by Reward and Flipper contracts

2. **Reward.sol** - Reward distribution system
   - Owner deposits 100 tokens into contract
   - Students deposit 1 token to participate (one-time per address)
   - Students can claim 2 tokens (1:2 reward ratio)
   - Tracks participant state to ensure single-use

3. **Flipper.sol** - Game contract
   - Users buy a "state" with 1 ETH
   - Can flip boolean state up to 10 times
   - Claim 1 token reward after 10 flips
   - Owner can withdraw collected ETH

**Deployment Scripts** in `script/`:
- `deploy.s.sol` - Token contract deployment
- `deploy2.s.sol` - Reward contract deployment
- `deploy3.s.sol` - Flipper contract deployment

### Key Data Flows

**Wallet & Authentication**:
1. User connects via Alchemy Account Kit (email/passkey/social)
2. Smart wallet is created (ERC-4337 account abstraction)
3. Session persists via cookies (handled by Account Kit)

**NFT Minting**:
1. User triggers mint through NftMintCard
2. `useMintNFT` hook constructs transaction
3. Alchemy Account Kit signs and submits (optionally sponsored by paymaster)
4. `useReadNFTData` refetches NFT balance

**Token/Game Interaction**:
1. User interacts with Reward or Flipper contract
2. Transaction is submitted through wallet
3. Paymaster may sponsor gas (configurable via policy)

## Environment Configuration

**.env** variables (required):
```
NEXT_PUBLIC_ALCHEMY_API_KEY=<api-key>
NEXT_PUBLIC_ALCHEMY_POLICY_ID=<policy-id>       # For gas sponsorship
NEXT_PUBLIC_CHAIN_ID=11155111                    # Default chain ID
```

**Supported Chains**: Configure in `lib/chains.ts`
- Arbitrum Sepolia, Base Sepolia, Polygon Amoy, Ethereum Sepolia, Shape Sepolia, Soneium Minato, Unichain Sepolia, Ink Sepolia, Monad Testnet, Rise Testnet, Story Aeneid, Tea Sepolia

## Important Files & Patterns

### Frontend Patterns

- **Component structure**: Functional components with hooks, TailwindCSS styling, shadcn/ui components
- **State management**: React Query for server state, React Context for client state (via Alchemy SDK)
- **Async operations**: Use React Query hooks (already configured in `app/providers.tsx`)
- **Type safety**: Full TypeScript (strict mode enabled)

### Smart Contract Patterns

- **Solidity version**: 0.8.x (check contract pragma)
- **Testing**: Forge tests written in Solidity
- **Function visibility**: Public/private/external clearly marked
- **Reentrancy protection**: Check for appropriate guards in state-changing functions
- **Events**: Should emit events for state changes (check existing contracts)

## Git Status & Recent Changes

**Current Branch**: main

**Recent Commits**:
- Reward contract updates with new token address and owner restrictions
- Reward contract feature implementation with deposit/claim functionality
- Foundry project initialization

**Modified Files** (check before committing):
- `app/components/flipper-card.tsx` - Recently modified
- `.env.example` - Deleted (environment variables are in `.env`)

## Common Development Workflows

### Adding a New UI Component

1. Create component in `app/components/` or `components/ui/` (if reusable UI primitive)
2. Use TailwindCSS for styling
3. Import shadcn/ui components from `components/ui/` as needed
4. Export from component and use in page or parent component
5. Run `npm run lint` to check for style issues

### Interacting with Smart Contracts

1. Use `viem` for low-level contract calls (preferred in hooks)
2. Or use `ethers` for more abstraction (already in dependencies)
3. Get contract ABI from compiled artifacts in `out/` (after `forge build`)
4. Use Alchemy's account from Account Kit SDK context
5. Handle transaction confirmations and errors appropriately

### Deploying Contracts

1. Set RPC URL (e.g., Tenderly, Alchemy, Sepolia public endpoints)
2. Ensure private key is available (via environment or keystore)
3. Run deployment script: `forge script script/deploy.s.sol:DeployName --rpc-url <url> --broadcast`
4. Update contract addresses in frontend constants (`lib/constants.ts`)
5. Verify contracts on block explorer if needed

### Testing Smart Contracts

1. Create test files in `test/` (or alongside contracts in `src/`)
2. Use Forge's test framework (Solidity-based, similar to Hardhat)
3. Run `forge test` or `forge test --match-test testName`
4. Add `-vv` or `-vvv` flags for more verbose output during debugging

## Debugging Tips

### Frontend Issues

- Use browser DevTools console for client errors
- Check Account Kit's session in localStorage/cookies
- Verify chain ID matches `NEXT_PUBLIC_CHAIN_ID`
- Test wallet connection with `useSignerStatus()` hook
- Check React Query devtools to inspect cached state

### Smart Contract Issues

- Use `forge test` with verbose flags to see revert reasons
- Test locally with `anvil` before deploying to testnet
- Use `cast call` for read-only function testing
- Check contract addresses and ABIs in constants
- Verify token approvals before contract interactions (for ERC20)

## Structure Notes for Future Work

- **Monorepo structure**: Frontend in `my-smart-wallets-app/`, contracts in root `src/`
- **Configuration as code**: Most settings in TypeScript files (`config.ts`, `lib/chains.ts`)
- **Multi-chain readiness**: Architecture supports switching chains easily
- **Paymaster integration**: Already configured, gas sponsorship can be toggled
- **Testing gaps**: Smart contracts may need more comprehensive test coverage
