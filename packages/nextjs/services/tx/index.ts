import { APP_URL } from "~~/constants";
import type { TransactionConfig } from "~~/model/transaction";

async function fetchTx(url: string): Promise<TransactionConfig | null> {
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Fetching transaction by frame ID failed");
  return response.json();
}

export const getTxById = (frameId: string) => fetchTx(`/api/transactions/${frameId}`);

export const getTxAtServer = (frameId: string) => fetchTx(`${APP_URL}/api/transactions/${frameId}`);

async function writeTx(method: "POST" | "PUT", config: TransactionConfig): Promise<TransactionConfig> {
  const url = method === "POST" ? "/api/transactions" : `/api/transactions/${config.frameId}`;
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  if (!response.ok) throw new Error("Saving transaction failed");
  const result = await response.json();
  if (method === "POST") return result;
  // The PUT endpoint returns a MongoDB update result, not the transaction.
  if (!result.matchedCount) throw new Error("Transaction not found");
  return config;
}

export const createTx = (config: TransactionConfig) => writeTx("POST", config);
export const updateTx = (config: TransactionConfig) => writeTx("PUT", config);
