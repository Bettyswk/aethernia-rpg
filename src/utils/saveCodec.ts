/**
 * Pure TypeScript UTF-8 Save Compression + URL-Safe Base64 + FNV-1a Checksum Codec
 * Format (v1.3): "AETH13:<8-hex-checksum>:<url-safe-base64-lzw>"
 * 100% Backward Compatible with legacy "AETH1:<base64>" and raw JSON strings!
 */

const PREFIX_V13 = 'AETH13:';
const PREFIX_V1 = 'AETH1:';

/** Fast deterministic 32-bit FNV-1a checksum rendered as 8 lowercase hex chars */
function fnv1aHex(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** LZW compression on UTF-8 byte array -> Uint16Array codes -> packed Uint8Array */
function lzwCompressBytes(input: Uint8Array): Uint8Array {
  if (input.length === 0) return new Uint8Array(0);
  const dict = new Map<string, number>();
  for (let i = 0; i < 256; i += 1) dict.set(String.fromCharCode(i), i);

  let nextCode = 256;
  const maxCode = 4095; // 12-bit LZW codes (very compact for JSON!)
  const codes: number[] = [];

  let phrase = String.fromCharCode(input[0]);
  for (let i = 1; i < input.length; i += 1) {
    const ch = String.fromCharCode(input[i]);
    const combined = phrase + ch;
    if (dict.has(combined)) {
      phrase = combined;
    } else {
      codes.push(dict.get(phrase)!);
      if (nextCode <= maxCode) {
        dict.set(combined, nextCode++);
      }
      phrase = ch;
    }
  }
  codes.push(dict.get(phrase)!);

  // Pack 12-bit codes tightly into bytes (2 codes = 3 bytes)
  const out = new Uint8Array(Math.ceil((codes.length * 3) / 2));
  let bi = 0;
  for (let i = 0; i < codes.length; i += 2) {
    const c1 = codes[i];
    if (i + 1 < codes.length) {
      const c2 = codes[i + 1];
      out[bi++] = (c1 >> 4) & 0xff;
      out[bi++] = ((c1 & 0x0f) << 4) | ((c2 >> 8) & 0x0f);
      out[bi++] = c2 & 0xff;
    } else {
      out[bi++] = (c1 >> 4) & 0xff;
      out[bi++] = (c1 & 0x0f) << 4;
    }
  }
  // Store exact code count in first 4 bytes so trailing nibble is unambiguous
  const framed = new Uint8Array(4 + bi);
  framed[0] = (codes.length >>> 24) & 0xff;
  framed[1] = (codes.length >>> 16) & 0xff;
  framed[2] = (codes.length >>> 8) & 0xff;
  framed[3] = codes.length & 0xff;
  framed.set(out.subarray(0, bi), 4);
  return framed;
}

function lzwDecompressBytes(framed: Uint8Array): Uint8Array {
  if (framed.length < 4) throw new Error('ข้อมูลบีบอัดไม่สมบูรณ์');
  const codeCount =
    ((framed[0] << 24) | (framed[1] << 16) | (framed[2] << 8) | framed[3]) >>> 0;
  if (codeCount === 0) return new Uint8Array(0);

  const codes: number[] = [];
  let bi = 4;
  while (codes.length < codeCount && bi + 1 < framed.length) {
    const b0 = framed[bi++];
    const b1 = framed[bi++];
    const c1 = (b0 << 4) | (b1 >> 4);
    codes.push(c1);
    if (codes.length < codeCount) {
      if (bi >= framed.length) throw new Error('โค้ดเซฟถูกตัดขาดไม่ครบ');
      const b2 = framed[bi++];
      const c2 = ((b1 & 0x0f) << 8) | b2;
      codes.push(c2);
    }
  }

  const dict: string[] = [];
  for (let i = 0; i < 256; i += 1) dict[i] = String.fromCharCode(i);
  let nextCode = 256;
  const maxCode = 4095;

  let prev = dict[codes[0]];
  if (prev === undefined) throw new Error('รหัสเซฟเสียหาย (Invalid header)');
  const chunks: string[] = [prev];

  for (let i = 1; i < codes.length; i += 1) {
    const code = codes[i];
    let entry: string;
    if (dict[code] !== undefined) {
      entry = dict[code];
    } else if (code === nextCode) {
      entry = prev + prev[0];
    } else {
      throw new Error('รหัสเซฟเสียหายระหว่างถอดรหัส');
    }
    chunks.push(entry);
    if (nextCode <= maxCode) {
      dict[nextCode++] = prev + entry[0];
    }
    prev = entry;
  }

  const joined = chunks.join('');
  const out = new Uint8Array(joined.length);
  for (let i = 0; i < joined.length; i += 1) {
    out[i] = joined.charCodeAt(i) & 0xff;
  }
  return out;
}

function bytesToUrlSafeBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function urlSafeBase64ToBytes(b64: string): Uint8Array {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  const binary = atob(norm + pad);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

/** Encode a JSON save string into compact "AETH13:<hash>:<compressed>" */
export function encodeCompressedSave(jsonStr: string): string {
  const utf8 = new TextEncoder().encode(jsonStr);
  const compressed = lzwCompressBytes(utf8);
  const payload = bytesToUrlSafeBase64(compressed);
  const checksum = fnv1aHex(payload);
  return `${PREFIX_V13}${checksum}:${payload}`;
}

/**
 * Decode ANY Aethernia save string:
 * 1. "AETH13:<hash>:<compressed>" (v1.3 compressed + checksum verified)
 * 2. "AETH1:<base64>" (legacy v1.0-v1.2 Base64)
 * 3. Raw JSON "{...}" (legacy plain JSON)
 */
export function decodeSaveString(rawInput: string): { ok: true; json: string } | { ok: false; errorTh: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, errorTh: 'กรุณาวางรหัสเซฟก่อนกดนำเข้า' };
  }

  // Case 1: v1.3 Compressed with Checksum
  if (trimmed.startsWith(PREFIX_V13)) {
    const body = trimmed.slice(PREFIX_V13.length);
    const sep = body.indexOf(':');
    if (sep !== 8) {
      return { ok: false, errorTh: 'รูปแบบรหัสเซฟ AETH13 ไม่ถูกต้อง (กรุณาคัดลอกให้ครบทุกตัวอักษร)' };
    }
    const expectedHash = body.slice(0, 8);
    const payload = body.slice(9);
    const actualHash = fnv1aHex(payload);
    if (expectedHash !== actualHash) {
      return {
        ok: false,
        errorTh: 'ตรวจสอบ Checksum ไม่ผ่าน! โค้ดเซฟอาจคัดลอกมาไม่ครบหรือมีตัวอักษรตกหล่น',
      };
    }
    try {
      const compressedBytes = urlSafeBase64ToBytes(payload);
      const utf8Bytes = lzwDecompressBytes(compressedBytes);
      const json = new TextDecoder().decode(utf8Bytes);
      return { ok: true, json };
    } catch {
      return { ok: false, errorTh: 'ถอดรหัสเซฟ AETH13 ล้มเหลว กรุณาคัดลอกโค้ดใหม่อีกครั้ง' };
    }
  }

  // Case 2: Legacy AETH1:<base64>
  if (trimmed.startsWith(PREFIX_V1)) {
    try {
      const b64 = trimmed.slice(PREFIX_V1.length);
      const json = decodeURIComponent(escape(atob(b64)));
      return { ok: true, json };
    } catch {
      return { ok: false, errorTh: 'ถอดรหัสเซฟแบบเก่า (AETH1) ไม่สำเร็จ กรุณาตรวจสอบว่าคัดลอกครบถ้วน' };
    }
  }

  // Case 3: Legacy Raw JSON
  if (trimmed.startsWith('{')) {
    return { ok: true, json: trimmed };
  }

  // Fallback: try raw Base64
  try {
    const json = decodeURIComponent(escape(atob(trimmed)));
    if (json.trim().startsWith('{')) return { ok: true, json };
  } catch {
    // ignore
  }

  return { ok: false, errorTh: 'ไม่รองรับรูปแบบรหัสเซฟนี้ (ต้องขึ้นต้นด้วย AETH13:, AETH1: หรือ JSON)' };
}
