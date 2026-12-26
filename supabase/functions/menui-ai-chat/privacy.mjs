export const MAX_MESSAGES = 12;
export const MAX_MESSAGE_CHARS = 1200;

const SENSITIVE_PATTERNS = [
  /(?:^|\D)(?:\d[\s-]*){16}(?:\D|$)/,
  /\b(?:nik|nomor\s*(?:ktp|kartu\s*tanda\s*penduduk|kk|kartu\s*keluarga)|kartu\s*tanda\s*penduduk|kartu\s*keluarga)\b/i,
  /\b(?:foto|scan|unggah|lampirkan)\b.{0,40}\b(?:ktp|kartu\s*keluarga|kk)\b/i,
  /\b(?:password|kata\s*sandi|pin|kode\s*otp|otp)\b/i,
  /\b(?:alamat\s*lengkap|nomor\s*hp|no\.?\s*hp|nomor\s*telepon\s*pribadi)\b/i,
];

export function containsSensitiveContent(value) {
  const content = String(value ?? "").normalize("NFKC");
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(content));
}

export function normalizeChatMessages(incoming) {
  if (!Array.isArray(incoming)) return [];
  return incoming.map((message) => ({
    role: message?.role === "assistant" ? "assistant" : "user",
    content: String(message?.content ?? "").trim().slice(0, MAX_MESSAGE_CHARS),
  })).filter((message) => message.content.length > 0);
}
