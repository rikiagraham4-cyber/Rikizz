import test from "node:test";
import assert from "node:assert/strict";
import { containsSensitiveContent, normalizeChatMessages } from "./privacy.mjs";

test("normal questions are allowed", () => {
  assert.equal(containsSensitiveContent("Apa syarat membuat surat keterangan domisili?"), false);
});
test("a 16-digit identifier is detected", () => {
  assert.equal(containsSensitiveContent("Contoh: 1234567890123456"), true);
});
test("a 16-digit identifier with separators is detected", () => {
  assert.equal(containsSensitiveContent("Contoh: 1234 5678 9012 3456"), true);
});
test("identity document labels are detected", () => {
  assert.equal(containsSensitiveContent("Ini nomor KTP saya"), true);
  assert.equal(containsSensitiveContent("Saya mau unggah foto KK"), true);
});
test("credentials and full address labels are detected", () => {
  assert.equal(containsSensitiveContent("password akun saya"), true);
  assert.equal(containsSensitiveContent("alamat lengkap rumah saya"), true);
});
test("sensitive content in an earlier conversation turn is detected", () => {
  const messages = normalizeChatMessages([
    { role: "user", content: "NIK saya 1234567890123456" },
    { role: "assistant", content: "Baik, apa yang ingin ditanyakan?" },
    { role: "user", content: "Apa syarat surat domisili?" },
  ]);
  assert.equal(messages.some((message) => containsSensitiveContent(message.content)), true);
});
test("messages are normalized and capped before forwarding", () => {
  const messages = normalizeChatMessages([{ role: "system", content: "x".repeat(1300) }]);
  assert.equal(messages[0].role, "user");
  assert.equal(messages[0].content.length, 1200);
});
