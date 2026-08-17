// ============================================================
// Valoric Crypto Layer — Ed25519 Signing
// Signs IRs, HTML, and deployments. The indisputable proof.
// ============================================================

import nacl from 'tweetnacl'
import { Signature } from './types'

// Keypair — in production, load from env. For now, generate or use env.
let keypair: nacl.SignKeyPair

function getKeypair(): nacl.SignKeyPair {
  if (keypair) return keypair

  const secretKeyBase64 = process.env.VALORIC_SIGNING_KEY

  if (secretKeyBase64) {
    const secretKey = Buffer.from(secretKeyBase64, 'base64')
    keypair = nacl.sign.keyPair.fromSecretKey(secretKey)
  } else {
    // Generate a new keypair (only for dev — in production, always provide one)
    keypair = nacl.sign.keyPair()
    console.warn('[valoric] No VALORIC_SIGNING_KEY set — generated ephemeral key. Signatures will not be verifiable across restarts.')
  }

  return keypair
}

/** Get the public key as base64 (share this for verification) */
export function getPublicKey(): string {
  return Buffer.from(getKeypair().publicKey).toString('base64')
}

/** Sign a message, return base64 signature */
export function sign(message: string): Signature {
  const kp = getKeypair()
  const msgBytes = new TextEncoder().encode(message)
  const sigBytes = nacl.sign.detached(msgBytes, kp.secretKey)
  return Signature(Buffer.from(sigBytes).toString('base64'))
}

/** Verify a signature */
export function verify(message: string, signature: string, publicKeyBase64: string): boolean {
  const msgBytes = new TextEncoder().encode(message)
  const sigBytes = Buffer.from(signature, 'base64')
  const pubKey = Buffer.from(publicKeyBase64, 'base64')
  return nacl.sign.detached.verify(msgBytes, sigBytes, pubKey)
}

/** Sign an IR document */
export function signIR(irJson: string): Signature {
  return sign(irJson)
}

/** Sign emitted HTML */
export function signHTML(html: string): Signature {
  return sign(html)
}

/** Sign a deployment record */
export function signDeployment(record: { appId: string; url: string; htmlHash: string; timestamp: number }): Signature {
  return sign(JSON.stringify(record))
}

/** Create the signed document (the primitive) */
export function createSignedDocument(irJson: string, html: string) {
  const irSignature = signIR(irJson)
  const htmlSignature = signHTML(html)

  return {
    ir: JSON.parse(irJson),
    html,
    signature: htmlSignature,
    irSignature,
    publicKey: getPublicKey(),
    generatedAt: Date.now(),
  }
}
