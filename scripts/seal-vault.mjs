// Niêm phong nội dung quy trình bằng mật mã: node scripts/seal-vault.mjs <mật-mã> [tệp-gốc]
// Mật mã KHÔNG được ghi vào mã nguồn. Nội dung gốc ở _w-agent/ (không đưa lên git); tệp sinh ra chỉ chứa bản mã hoá AES-256-GCM.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
const code = process.argv[2];
const src = process.argv[3] ?? "_w-agent/mk-vault-plain.json";
if (!code) { console.error("Thiếu mật mã"); process.exit(1); }
const plain = new TextEncoder().encode(JSON.stringify(JSON.parse(readFileSync(src, "utf8"))));
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
const b64 = (u) => Buffer.from(u).toString("base64");
writeFileSync("src/content/marketingVault.json", JSON.stringify({ v: 1, iter: 250000, salt: b64(salt), iv: b64(iv), data: b64(ct) }) + "\n");
console.log("Đã niêm phong:", ct.length, "byte");
