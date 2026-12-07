import { test } from "node:test";
import assert from "node:assert/strict";
import {
  awaitPublicReceipt,
  InquiryNotConfirmed,
} from "../../src/admin/publicInquiryReceipt.mjs";

const tick = () => new Promise((resolve) => setImmediate(resolve));

test("a public inquiry is only accepted once the shared store confirms", async () => {
  let resolveWrite;
  let settled = false;
  const write = new Promise((resolve) => { resolveWrite = resolve; });
  const inquiry = { id: "synthetic" };
  const result = awaitPublicReceipt(inquiry, { writeShared: () => write }).then((receipt) => {
    settled = true;
    return receipt;
  });
  await tick();
  assert.equal(settled, false);
  resolveWrite({ ok: true });
  assert.equal(await result, inquiry);
});

test("unknown, skipped, and negative responses cannot show success", async () => {
  for (const result of [undefined, { ok: false }, { ok: false, skipped: true }, { ok: true, skipped: true }]) {
    await assert.rejects(
      awaitPublicReceipt({ id: "synthetic" }, { writeShared: async () => result }),
      InquiryNotConfirmed,
    );
  }
});

test("a network failure offers recovery without attempting a secondary write", async () => {
  let replicaAttempts = 0;
  await assert.rejects(
    awaitPublicReceipt({ id: "synthetic" }, {
      writeShared: async () => { throw new Error("simulated network failure"); },
      writeSecondary: () => { replicaAttempts++; },
    }),
    /hello@configuro.studio/,
  );
  assert.equal(replicaAttempts, 0);
});

test("a replica failure cannot undo a confirmed shared receipt", async () => {
  let degraded = 0;
  const receipt = await awaitPublicReceipt({ id: "synthetic" }, {
    writeShared: async () => ({ ok: true, inquiry: { id: "shared" } }),
    writeSecondary: async () => { throw new Error("replica unavailable"); },
    onDegraded: () => { degraded++; },
  });
  await tick();
  assert.equal(receipt.id, "shared");
  assert.equal(degraded, 1);
});
