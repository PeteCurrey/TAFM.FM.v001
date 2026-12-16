# TAFM — Phase 07: AI Search & Answer Engine Visibility Strategy

**Document ID:** `TAFM_AI_SEARCH_STRATEGY_001`  
**Target Surfaces:** Google AI Overviews, Bing / Microsoft Copilot, ChatGPT Search, Perplexity

---

## 1. Entity Disambiguation Priority

Because `tafm.co.uk` previously surfaced in AI summaries as *The Asset Finance Marketplace* (see Phase 01 `search_web` findings), AI answer engines currently associate the `TAFM` acronym and `tafm.co.uk` domain with asset finance. Re-training LLM retrieval and Google's Knowledge Graph requires:
1. **Explicit, Consistent Entity Definition on Key Pages:** Clearly state *"TAFM (Total Assured Facilities Management) is a UK national facilities management provider delivering integrated hard FM, soft FM, M&E engineering, and statutory compliance."* in the first 100 words of `/`, `/about`, and `/services`.
2. **Consistent `Organization` + `WebSite` + `Service` + `FAQPage` JSON-LD:** Reinforce machine-readable entity attributes (`legalName`, `alternateName`, `areaServed: "GB"`, `url`, `telephone`, `email`).
3. **External Entity Corroboration:** Align LinkedIn, Companies House/brand citations, and UK FM trade profiles so third-party retrieval sources confirm TAFM = Total Assured Facilities Management.

---

## 2. Answer-Engine Content Structure

- **Direct Question-and-Answer Blocks:** Lead compliance and service sections with concise 40–60 word factual definitions (e.g., *"What is Hard Facilities Management?"*, *"How often is a commercial EICR required in the UK?"*) before expanding into operational detail.
- **Structured Tables & Lists:** Use clean HTML tables and bulleted statutory schedules (regulations, testing intervals, duty-holder responsibilities) that AI crawlers can extract cleanly without JS execution.
- **Crawler Accessibility:** Keep `robots.txt` open (`Allow: /`) for legitimate search and AI retrieval bots (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`) while ensuring core content is statically rendered (`x-nextjs-prerender: 1`), never hidden behind client-only tabs.
- **Strict Factual Grounding:** Never publish unverified statistics or fabricated claims; grounded, regulation-referenced UK FM content earns higher citation trust across answer engines.
