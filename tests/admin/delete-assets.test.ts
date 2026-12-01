import { describe, expect, it } from 'vitest'
import { validateDeleteAssets } from '../../scripts/admin/request-guard.mjs'

// deleteAssets names files to remove from public/archive/. The server must
// reject a bad list BEFORE saveArchive writes anything, so an invalid request
// changes nothing.
describe('validateDeleteAssets', () => {
  it('accepts absent, empty, and plain filenames', () => {
    expect(validateDeleteAssets(undefined)).toEqual([])
    expect(validateDeleteAssets([])).toEqual([])
    expect(validateDeleteAssets(['a.jpg', 'b-2.jpg'])).toEqual(['a.jpg', 'b-2.jpg'])
  })

  it.each([
    ['not an array', 'a.jpg'],
    ['an object', { 0: 'a.jpg' }],
    ['a non-string', [1]],
    ['empty', ['']],
    ['dot', ['.']],
    ['dotdot', ['..']],
    ['traversal', ['../x.jpg']],
    ['a slash', ['thumbs/a.jpg']],
    ['a backslash', ['..\\a.jpg']],
    ['a NUL byte', ['a\0.jpg']],
  ])('rejects %s', (_label, value) => {
    expect(() => validateDeleteAssets(value)).toThrow(/deleteAssets/)
  })
})
