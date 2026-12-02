const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { inspectProof, proofData } = require("../config/documentLedger");

const publisher = `0x${"1".repeat(40)}`;
const transactionHash = `0x${"2".repeat(64)}`;
const config = { chainId: 11155111, rpcUrl: "https://rpc.example" };
const bytes = Buffer.from("%PDF-1.7\nApproved auction notice");
const document = {
  documentId: "5f0000000000000000000001", version: 2,
  category: "auction-notices", subjectId: "5f0000000000000000000002",
  title: "Auction amendment", issueDate: "2026-12-01",
  fingerprint: createHash("sha256").update(bytes).digest("hex"),
};
const receipt = { transactionHash, blockNumber: "0x10", status: "0x1", blockHash: "0xabc" };
const transaction = { hash: transactionHash, from: publisher, to: publisher, value: "0x0", input: proofData(document), blockHash: receipt.blockHash };

function stubRpc(context, overrides = {}) {
  const responses = {
    eth_chainId: "0xaa36a7", eth_getTransactionByHash: transaction,
    eth_getTransactionReceipt: receipt,
    finalized: { number: "0x11" }, "0x10": { hash: receipt.blockHash, timestamp: "0x64" },
    ...overrides,
  };
  context.mock.method(globalThis, "fetch", async (url, request) => {
    assert.equal(url, config.rpcUrl);
    const { method, params } = JSON.parse(request.body);
    return Response.json({ result: responses[method === "eth_getBlockByNumber" ? params[0] : method] });
  });
}

test("accepts only the finalized canonical publication", async context => {
  stubRpc(context);
  assert.deepEqual(await inspectProof(config, document, transactionHash, publisher), {
    status: "confirmed", blockNumber: 16, registeredAt: new Date(100000),
  });
  const changedPdf = createHash("sha256").update(Buffer.concat([bytes, Buffer.from(".")])).digest("hex");
  for (const changed of [
    { ...document, fingerprint: changedPdf }, { ...document, version: 1 },
    { ...document, subjectId: undefined }, { ...document, title: "Different title" },
    { ...document, category: "interest-rates" },
  ]) {
    assert.deepEqual(await inspectProof(config, changed, transactionHash, publisher), { status: "mismatch" });
  }
  assert.deepEqual(await inspectProof(config, document, transactionHash, `0x${"3".repeat(40)}`), { status: "mismatch" });
});

test("keeps a mined transaction pending until finality", async context => {
  stubRpc(context, { finalized: { number: "0xf" } });
  assert.deepEqual(await inspectProof(config, document, transactionHash, publisher), { status: "pending", phase: "finalizing" });
});

test("reports a submitted transaction while waiting for its receipt", async context => {
  stubRpc(context, { eth_getTransactionReceipt: null });
  assert.deepEqual(await inspectProof(config, document, transactionHash, publisher), { status: "pending", phase: "submitted" });
});

test("keeps an orphaned block pending", async context => {
  stubRpc(context, { "0x10": { hash: "0xdef" } });
  assert.deepEqual(await inspectProof(config, document, transactionHash, publisher), { status: "pending", phase: "submitted" });
});

test("rejects a revert and cannot use a provider on a different chain", async context => {
  stubRpc(context, { eth_getTransactionReceipt: { ...receipt, status: "0x0" } });
  assert.deepEqual(await inspectProof(config, document, transactionHash, publisher), { status: "failed" });
  await assert.rejects(inspectProof({ ...config, chainId: 1 }, document, transactionHash, publisher), /network mismatch/);
});
