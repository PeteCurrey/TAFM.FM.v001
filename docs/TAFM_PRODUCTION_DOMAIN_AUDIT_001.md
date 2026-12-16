# TAFM — Production Domain & Deployment Investigation

**Document ID:** `TAFM_PRODUCTION_DOMAIN_AUDIT_001`  
**Directive:** CREATIVE DIRECTIVE 009  
**Audit Date:** 16 December 2026  
**Approved Target Configuration:** Primary `https://tafm.co.uk` | Redirect `https://www.tafm.co.uk/*` -> `https://tafm.co.uk/*` (308/301) | HTTP -> HTTPS

---

## 1. Live DNS & Deployment State (Empirically Verified)

| Record / Check | Observed Value | Analysis |
| :--- | :--- | :--- |
| **`tafm.co.uk` A** | `64.29.17.65`, `64.29.17.1` | Vercel Anycast edge |
| **`www.tafm.co.uk` A** | `64.29.17.1`, `216.198.79.1` | Vercel edge |
| **`tafm.co.uk` NS** | `ns1.vercel-dns.com.`, `ns2.vercel-dns.com.` | Managed by Vercel DNS |
| **`tafm.co.uk` TXT** | `google-site-verification=0hrqGvIESgYB0uoMO-SKeA0oPrjP8xZIg3HeE2JggM8` | GSC DNS verification active |
| **Live Build / Cache** | `etag: "178a4260012f9c58a701ef5ad734317f"`, `x-vercel-id: lhr1::...`, `x-nextjs-prerender: 1` | Both hosts resolve to the same Vercel deployment (`TAFM.FM.v001`) |
| **Middleware** | None (`src/middleware.ts` does not exist) | Redirects are controlled at Vercel Edge Domain settings |
| **`next.config.ts`** | AVIF/WebP image config + `Cache-Control: public, max-age=3600, must-revalidate` on `/images/:path*` | No conflicting Next.js redirects |

---

## 2. Root Cause of the Apex vs `www` Discrepancy

1. **Why external inspection previously saw Asset Finance Marketplace on `www.tafm.co.uk`:**  
   Prior to the mid-December 2026 Vercel deployment, `www.tafm.co.uk` (or a legacy CDN edge cache / previous Vercel project assignment before DNS was consolidated onto `TAFM.FM.v001`) served **The Asset Finance Marketplace** (and *EntireCAFM* references). Google's public search index (`site:tafm.co.uk`) still retains cached snippets from that previous occupant.
2. **Current Live State (`16 Dec 2026 16:18 GMT`):**  
   Live `curl` inspection confirms **both** `tafm.co.uk` and `www.tafm.co.uk` now serve the **TAFM Facilities Management** website (`assetFinance=false` across all 72 sitemap URLs).
3. **Remaining Critical Misconfiguration:**  
   Vercel's Domain settings currently enforce the **reverse** redirect direction:
   - `http://tafm.co.uk/` -> `308` -> `https://tafm.co.uk/` -> `308` -> `https://www.tafm.co.uk/` (`200 OK`, **2-hop chain**)
   - `https://tafm.co.uk/` -> `308` -> `https://www.tafm.co.uk/` (`200 OK`)
   - Meanwhile, the Next.js codebase (`NEXT_PUBLIC_SITE_URL=https://tafm.co.uk`, `sitemap.xml`, `robots.txt`, `<link rel="canonical">`, `og:url`) declares **`https://tafm.co.uk`** (apex) as canonical!

---

## 3. Definitive Remediation (Zero Loop Risk)

- **Do NOT** add a `www -> apex` redirect in `next.config.ts` or `middleware.ts` while Vercel Edge is still redirecting `apex -> www`, as that would create an infinite redirect loop.
- **Required Vercel Dashboard Action (Owner):**  
  In Vercel -> Project (`TAFM.FM.v001`) -> **Settings -> Domains**:
  1. Set **`tafm.co.uk`** as the **Primary Domain** (serving `200 OK` directly).
  2. Set **`www.tafm.co.uk`** to **Redirect (`308 Permanent`) to `https://tafm.co.uk`** (preserving path and query string).
  3. Confirm **`NEXT_PUBLIC_SITE_URL=https://tafm.co.uk`** is set in Vercel Production Environment Variables.
