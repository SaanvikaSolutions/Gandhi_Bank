const hashPattern = /^0x[0-9a-f]{64}$/i;
const addressPattern = /^0x[0-9a-f]{40}$/i;

function ledgerConfig() {
  const chainId = Number(process.env.DOCUMENT_CHAIN_ID);
  const publisher = process.env.DOCUMENT_PUBLISHER_ADDRESS?.toLowerCase();
  const rpcUrl = process.env.DOCUMENT_RPC_URL;
  if (!rpcUrl || !Number.isSafeInteger(chainId) || chainId < 1 || !addressPattern.test(publisher || "")) {
    return null;
  }
  return { chainId, publisher, rpcUrl };
}

function proofData(document) {
  // Keep this field order and protocol marker stable for independent verification.
  const record = [
    "gandhi-bank-document-v1", String(document.documentId), document.version,
    document.category, document.subjectId ? String(document.subjectId) : null,
    document.title, document.issueDate, document.fingerprint,
  ];
  return `0x${Buffer.from(JSON.stringify(record), "utf8").toString("hex")}`;
}

async function rpc(config, method, params = []) {
  const response = await fetch(config.rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Blockchain request failed");
  const reply = await response.json();
  if (reply.error || !("result" in reply)) throw new Error("Blockchain request failed");
  return reply.result;
}

async function checkNetwork(config) {
  const chainId = await rpc(config, "eth_chainId");
  if (typeof chainId !== "string" || BigInt(chainId) !== BigInt(config.chainId)) {
    throw new Error("Blockchain network mismatch");
  }
}

async function inspectProof(config, document, transactionHash, publisher) {
  const [, transaction, receipt] = await Promise.all([
    checkNetwork(config),
    rpc(config, "eth_getTransactionByHash", [transactionHash]),
    rpc(config, "eth_getTransactionReceipt", [transactionHash]),
  ]);
  if (!transaction) return { status: "missing" };
  if (
    transaction.hash?.toLowerCase() !== transactionHash ||
    transaction.from?.toLowerCase() !== publisher ||
    transaction.to?.toLowerCase() !== publisher ||
    transaction.value !== "0x0" ||
    transaction.input?.toLowerCase() !== proofData(document)
  ) return { status: "mismatch" };

  if (!receipt) return { status: "pending", phase: "submitted" };
  const [finalized, block] = await Promise.all([
    rpc(config, "eth_getBlockByNumber", ["finalized", false]),
    rpc(config, "eth_getBlockByNumber", [receipt.blockNumber, false]),
  ]);
  if (!finalized?.number) throw new Error("Blockchain finality is unavailable");
  if (
    receipt.transactionHash?.toLowerCase() !== transactionHash ||
    receipt.blockHash !== transaction.blockHash ||
    !block?.hash || block.hash !== receipt.blockHash
  ) return { status: "pending", phase: "submitted" };
  if (BigInt(receipt.blockNumber) > BigInt(finalized.number)) {
    return { status: "pending", phase: "finalizing" };
  }
  if (receipt.status === "0x0") return { status: "failed" };
  if (receipt.status !== "0x1") throw new Error("Unexpected blockchain receipt status");
  return {
    status: "confirmed",
    blockNumber: Number(BigInt(receipt.blockNumber)),
    registeredAt: new Date(Number(BigInt(block.timestamp)) * 1000),
  };
}

function explorerLink(document) {
  if (document.chainId !== Number(process.env.DOCUMENT_CHAIN_ID) || !document.transactionHash) return undefined;
  try {
    const url = new URL(process.env.DOCUMENT_EXPLORER_URL);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return undefined;
    return `${url.href.replace(/\/$/, "")}/tx/${document.transactionHash}`;
  } catch {
    return undefined;
  }
}

module.exports = { ledgerConfig, proofData, inspectProof, explorerLink, hashPattern, checkNetwork };
