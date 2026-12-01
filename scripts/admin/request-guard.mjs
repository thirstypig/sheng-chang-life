// The request guard for the local archive editor (scripts/admin-server.mjs).
//
// The editor listens on 127.0.0.1 only, but "local" does not mean "private
// from web pages": any site the owner has open in a browser can send a request
// to 127.0.0.1 (CSRF), and a hostile DNS name can be pointed at 127.0.0.1 so
// the browser treats the editor as that site's own origin (DNS rebinding).
// Either would let a stranger rewrite src/data/archive.ts. So a save must
// prove four things at once:
//   1. Host is exactly the editor's own address (defeats rebinding).
//   2. Origin, when the browser sends one, is the editor's own origin.
//   3. Content-Type is JSON, which a cross-site HTML form cannot send without
//      a CORS preflight the server never grants.
//   4. X-Admin-Token matches the random per-run token embedded in the page the
//      server itself served, which a foreign page cannot read.
// Pure function over { headers }, so tests/admin/request-guard.test.ts can
// exercise it without a socket.

import { timingSafeEqual } from 'node:crypto'

export function allowedHosts(port) {
  return [`127.0.0.1:${port}`, `localhost:${port}`]
}

export function isAllowedHost(headers, port) {
  return allowedHosts(port).includes(headers.host ?? '')
}

function tokenMatches(given, expected) {
  if (typeof given !== 'string' || typeof expected !== 'string' || expected === '') return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function isAllowedSave(req, { port, token }) {
  const headers = req.headers ?? {}
  if (!isAllowedHost(headers, port)) return false
  const origin = headers.origin
  if (origin !== undefined && !allowedHosts(port).some((h) => origin === `http://${h}`)) return false
  if (!String(headers['content-type'] ?? '').toLowerCase().startsWith('application/json')) return false
  return tokenMatches(headers['x-admin-token'], token)
}

/**
 * `deleteAssets` names files to delete from public/archive/. Every entry must
 * be a plain filename. Throws (the server answers 400) before saveArchive has
 * written anything, so an invalid request changes nothing.
 */
export function validateDeleteAssets(value) {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw new Error('deleteAssets must be an array of filenames')
  for (const name of value) {
    if (
      typeof name !== 'string' ||
      name === '' ||
      name === '.' ||
      name === '..' ||
      /[\\/\0]/.test(name) ||
      name.includes('..')
    ) {
      throw new Error(`deleteAssets: ${JSON.stringify(name)} is not a plain filename`)
    }
  }
  return value
}

/** Errors that mean "the request was wrong", not "the server broke". The
 *  server answers them with 400. */
export class BadRequest extends Error {}

/** A request body as JSON: null when empty, BadRequest when malformed. A bad
 *  body is the client's error, so it must not surface as a 500. */
export function parseJsonBody(text) {
  if (text === '') return null
  try {
    return JSON.parse(text)
  } catch {
    throw new BadRequest('request body is not valid JSON')
  }
}
