import { useState } from "react";
import { SuiClient, getFullnodeUrl, TransactionBlock } from "@mysten/sui";
import { createNetworkConfig, SuiClientProvider, useSignAndExecuteTransaction, useCurrentAccount, ConnectButton } from "@mysten/dapp-kit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Configure network
const { networkConfig } = createNetworkConfig({
  devnet: { url: getFullnodeUrl("devnet") },
});
const queryClient = new QueryClient();
const client = new SuiClient({ url: getFullnodeUrl("devnet") });

// Replace with your actual package and event IDs
const PACKAGE_ID = "0x8ec1e83f4fe3c2b068ca450d1de44f9bad71f41e4599b2c32a9301dcef67bf67"; // Replace with your deployed package ID
const EVENT_ID = "0x2fbaa370c8ceda4645da340f703f449c8f21f4e5158abd1aaf87839a76b1b811"; // Replace with your Event object ID

function ClaimButton() {
  const account = useCurrentAccount();
  const { mutateAsync } = useSignAndExecuteTransaction();

  const [status, setStatus] = useState<string>("");

  const claim = async () => {
    try {
      if (!account) {
        setStatus("Connect wallet first.");
        return;
      }
      setStatus("Submitting…");

      const tx = new TransactionBlock();
      // Move call: poap::claim(&mut Event, &mut TxContext)
      tx.moveCall({
        target: `${PACKAGE_ID}::poap::claim`,
        arguments: [tx.object(EVENT_ID)],
      });
      tx.setGasBudget(10_000_000); // Increased gas budget

      const res = await mutateAsync({
        transaction: tx, // Changed from transactionBlock to transaction
        options: { showEffects: true, showObjectChanges: true },
      });
      setStatus(`Success! Digest: ${res.digest}`);
    } catch (e: any) {
      setStatus(`Error: ${e.message ?? String(e)}`);
    }
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ConnectButton />
      <button onClick={claim} disabled={!account}>Claim Badge</button>
      <div>{status}</div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="devnet">
        <div style={{ margin: 24 }}>
          <h2>Workshop POAP on Sui</h2>
          <p>One badge per wallet until supply runs out.</p>
          <ClaimButton />
        </div>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}