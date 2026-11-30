import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BadRequest, isAllowedSave, parseJsonBody } from '../../scripts/admin/request-guard.mjs'

// The local archive editor writes a source file when it receives POST
// /api/save. A web page the editor's owner happens to visit can aim a request
// at 127.0.0.1 (CSRF), and a hostile DNS name can resolve to 127.0.0.1 (DNS
// rebinding). The guard is what stands between those and the file.

const PORT = 4170
const TOKEN = 'a'.repeat(64)

const good = () => ({
  method: 'POST',
  headers: {
    host: `127.0.0.1:${PORT}`,
    origin: `http://127.0.0.1:${PORT}`,
    'content-type': 'application/json',
    'x-admin-token': TOKEN,
  } as Record<string, string | undefined>,
})

const withHeaders = (patch: Record<string, string | undefined>) => {
  const req = good()
  Object.assign(req.headers, patch)
  return req
}

const ctx = { port: PORT, token: TOKEN }

describe('isAllowedSave', () => {
  it('allows a request from the editor page itself', () => {
    expect(isAllowedSave(good(), ctx)).toBe(true)
  })

  it('allows localhost as well as 127.0.0.1', () => {
    const req = withHeaders({ host: `localhost:${PORT}`, origin: `http://localhost:${PORT}` })
    expect(isAllowedSave(req, ctx)).toBe(true)
  })

  it('allows a request with no Origin header (same-origin fetches may omit it)', () => {
    expect(isAllowedSave(withHeaders({ origin: undefined }), ctx)).toBe(true)
  })

  it('rejects a foreign Host (DNS rebinding)', () => {
    expect(isAllowedSave(withHeaders({ host: `evil.example:${PORT}` }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ host: `127.0.0.1.evil.example:${PORT}` }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ host: '127.0.0.1' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ host: `127.0.0.1:${PORT + 1}` }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ host: undefined }), ctx)).toBe(false)
  })

  it('rejects a foreign Origin (CSRF)', () => {
    expect(isAllowedSave(withHeaders({ origin: 'https://evil.example' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ origin: 'null' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ origin: `http://127.0.0.1:${PORT + 1}` }), ctx)).toBe(false)
  })

  it('rejects a missing or wrong token', () => {
    expect(isAllowedSave(withHeaders({ 'x-admin-token': undefined }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ 'x-admin-token': 'b'.repeat(64) }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ 'x-admin-token': '' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ 'x-admin-token': TOKEN.slice(0, 10) }), ctx)).toBe(false)
  })

  it('rejects a content-type a cross-site form can send', () => {
    expect(isAllowedSave(withHeaders({ 'content-type': 'text/plain' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ 'content-type': 'application/x-www-form-urlencoded' }), ctx)).toBe(false)
    expect(isAllowedSave(withHeaders({ 'content-type': undefined }), ctx)).toBe(false)
  })

  it('accepts application/json with a charset parameter', () => {
    expect(isAllowedSave(withHeaders({ 'content-type': 'application/json; charset=utf-8' }), ctx)).toBe(true)
  })

  it('never allows an empty server token to match an empty header', () => {
    expect(isAllowedSave(withHeaders({ 'x-admin-token': '' }), { port: PORT, token: '' })).toBe(false)
  })
})

// A malformed save body is the client's error. Before this, JSON.parse threw
// inside readBody and the server answered 500.
describe('parseJsonBody', () => {
  it('parses JSON and treats an empty body as null', () => {
    expect(parseJsonBody('{"items":[]}')).toEqual({ items: [] })
    expect(parseJsonBody('')).toBeNull()
  })

  it('throws BadRequest (answered with 400) on malformed JSON', () => {
    expect(() => parseJsonBody('{not json')).toThrow(BadRequest)
  })

  it('is what the server reads bodies with, and BadRequest maps to 400', () => {
    const server = readFileSync('scripts/admin-server.mjs', 'utf8')
    expect(server).toMatch(/return parseJsonBody\(/)
    expect(server).toMatch(/error instanceof BadRequest\)\s*\{\s*return sendJson\(res, 400/)
  })
})
