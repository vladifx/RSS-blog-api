import crypto from 'crypto';

export class SimHash {
  static hash(text: string): bigint {
    const tokens = text.split(' ');
    const vector = new Array(64).fill(0);

    for (const token of tokens) {
      const hash = crypto
        .createHash('md5')
        .update(token)
        .digest();

      for (let i = 0; i < 64; i++) {
        const bit = (hash[Math.floor(i / 8)] >> (i % 8)) & 1;
        vector[i] += bit ? 1 : -1;
      }
    }

    let fingerprint = 0n;
    for (let i = 0; i < 64; i++) {
      if (vector[i] > 0) {
        fingerprint |= 1n << BigInt(i);
      }
    }

    return fingerprint;
  }

  static hammingDistance(a: bigint, b: bigint): number {
    let x = a ^ b;
    let dist = 0;
    while (x) {
      dist++;
      x &= x - 1n;
    }
    return dist;
  }
}