import { describe, expect, it } from 'vitest'
import { mediaAccounts, linkableAccounts } from '../../src/data/media'

// `confirmed` is a consent gate, not a config value: an account the owner has
// not agreed to publish must never reach linkableAccounts. The list starts
// empty on the life site; the gate below holds for whatever is added.

describe('media accounts', () => {
  it('every unconfirmed account is withheld from linkableAccounts', () => {
    const linked = new Set(linkableAccounts.map((a) => a.id))
    for (const account of mediaAccounts.filter((a) => !a.confirmed)) {
      expect(linked.has(account.id), `'${account.id}' is linked without consent`).toBe(false)
    }
  })

  it('linkableAccounts contains only confirmed accounts', () => {
    for (const account of linkableAccounts) {
      expect(account.confirmed, `'${account.id}' is linkable but not confirmed`).toBe(true)
    }
  })

  it('every account has a label in both locales', () => {
    for (const account of mediaAccounts) {
      expect(account.en.length, `'${account.id}' has no English label`).toBeGreaterThan(0)
      expect(account.zhHant.length, `'${account.id}' has no Chinese label`).toBeGreaterThan(0)
    }
  })

  it('account ids are unique', () => {
    const ids = mediaAccounts.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every url is absolute https', () => {
    for (const account of mediaAccounts) {
      expect(account.url, `'${account.id}' url is not https`).toMatch(/^https:\/\//)
    }
  })
})
