# Multi-Chain Transaction Explorer (Electron + Vue)

A lightweight desktop application built with **Electron + Vue** for analyzing blockchain wallet activity across multiple networks.  
It fetches transactions directly from public block explorer APIs, parses data, calculates fees/values, and displays everything in a sortable table — with CSV export support.

This tool was originally created for personal on-chain analytics and works entirely **locally** (no backend, no cloud, no data sharing).

---

## ⚠ API Notice

This tool currently relies on v1-style block explorer APIs (e.g. etherscan.io/api, basescan.org/api, zksync.io/api, etc.).
Some providers are migrating to newer API versions or endpoints, so certain networks may require updated URLs or parameters to work correctly.

The core logic is easy to adapt, but out of the box the app assumes the older (legacy) API format.

---


## ✅ Features

### 🔹 Multi-network support
Fetch transactions from:
- Ethereum (Etherscan API)
- Scroll
- Base
- Linea
- zkSync Era
- zkSync Lite (special pagination logic)

### 🔹 Automated data collection
For each selected network and wallet:
- Sends paginated API requests
- Handles rate limits with dynamic delays
- Recursively loads all pages until no more data
- Parses methods, values, addresses, timestamps

### 🔹 Transaction parsing & formatting
- Human-readable `method` detection (functionName + methodId fallback)
- Value parsing (ETH / tokens / NFTs)
- Gas fee calculation (`gasPrice * gasUsed`)
- Direction detection (`IN` / `OUT`)
- Time since transaction (“2h 15m ago”)

### 🔹 UI & UX
- Add/remove multiple wallets
- Enable/disable networks
- Optional API keys (per network)
- Live loading status
- Sort by protocol, value, timestamp, method, etc.
- LocalStorage persistence (wallets + API keys)

### 🔹 Export
- Save all results to `CSV` with one click

---

## 🔒 Why core logic lives inside Vue components

This is a **local-first, privacy-focused desktop app**.  
All data (wallets, API keys, transactions) stays **entirely on the user’s machine**.

To ensure:
- zero backend
- no external storage
- no unintended data leaks
- fast iteration during development

the business logic is intentionally kept inside Vue Single File Components.

This structure keeps the tool **simple, secure, and self-contained**, which is ideal for a personal analytics utility.

---

## 🚀 How It Works (Flow)

1. User selects networks and enters wallet addresses
2. App loads transactions using public APIs
3. Automatically handles:
    - Pagination
    - Rate limits
    - Recursive fetching (when needed)
4. Parses and normalizes all results
5. Displays them in a sortable table
6. Optional: export to CSV

---

## 🧠 Note

This project was built quickly as a practical internal tool.  
Despite its simple structure, it handles real-world blockchain data, multiple APIs, pagination edge cases, and user-friendly presentation.

---

## 📄 License

MIT License
