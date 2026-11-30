// Where a patient who found this site by searching Dr. Chang's name goes next.
//
// SECOND COPY. The practice's phone number lives in the practice site's
// single source of truth (shengchangmd, src/data/practice.ts, `phone`). It is
// copied here, once, because this is a separate repo that cannot import it.
// If the practice's number changes, change it in BOTH places; see
// docs/decisions.md (2026-11-30). Nothing else in this repo restates the number
// (tests/routes/practice-link.test.ts scans src/ for it).
//
// The `tel:` link is derived from the displayed number, so the two cannot
// disagree. The label text is in ui.ts (`practiceLink`, `practicePhone`).

const PHONE = '(626) 573-0055'

export const practiceLink = {
  hrefEn: 'https://shengchangmd.com/',
  hrefZhHant: 'https://shengchangmd.com/zh-hant/',
  phone: PHONE,
  tel: `tel:+1${PHONE.replace(/\D/g, '')}`,
} as const
