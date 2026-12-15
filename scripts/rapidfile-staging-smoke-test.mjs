#!/usr/bin/env node
// Staging-only Rapidfile smoke test. Run with the dedicated staging key in env:
//   RAPIDFILE_SECRET_KEY=... node scripts/rapidfile-staging-smoke-test.mjs
// The key is never printed. Creates one small private file, verifies a signed
// download, then deletes the file.
const key = process.env.RAPIDFILE_SECRET_KEY;
if (!key) {
  console.error("RAPIDFILE_SECRET_KEY is not set (use the dedicated NSOS staging key).");
  process.exit(2);
}
const API = "https://api.rapidfile.cc/v1";
const headers = { Authorization: `Bearer ${key}` };
const body = `nsos-rapidfile-staging-smoke ${new Date().toISOString()}\n`;

const upload = await fetch(`${API}/files?name=nsos-staging-smoke.txt&acl=private`, {
  method: "PUT",
  headers: { ...headers, "Content-Type": "text/plain" },
  body,
});
if (!upload.ok) throw new Error(`upload failed: ${upload.status} ${(await upload.text()).slice(0, 300)}`);
const { file } = await upload.json();
console.log("uploaded", { id: file.id, status: file.status, acl: file.acl, url: file.url });
if (file.acl !== "private" || file.url !== null) throw new Error("expected a private file with url:null");

try {
  const signed = await fetch(`${API}/files/${encodeURIComponent(file.id)}/signed-url`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn: 300 }),
  });
  if (!signed.ok) throw new Error(`signed-url failed: ${signed.status}`);
  const { url } = await signed.json();
  const download = await fetch(url);
  const text = await download.text();
  console.log("signed download", { status: download.status, matches: text === body });
  if (!download.ok || text !== body) throw new Error("signed download did not return the uploaded bytes");
} finally {
  const del = await fetch(`${API}/files/${encodeURIComponent(file.id)}`, { method: "DELETE", headers });
  console.log("delete", { status: del.status });
}
console.log("Rapidfile staging smoke test passed.");
