# Frontend design specification

Owner-approved frontend execution adjustment, 2026-12-01. This document does not replace `docs/PROJECT_MASTER_STATE.md` or `docs/PRODUCT_DECISIONS.md`.

The product remains the UK Property Decision Intelligence Platform. Buy a Home, Invest in Property, and Property Professional all stay in scope. The interface changes from a long exposed workflow to a product-first, AI-first shell. The user states a goal. Existing tools open only when that goal needs them. The interface must not invent evidence, scores, or analysis.

## Principles

- One application shell, shared tokens, and reusable controls.
- White and soft neutral surfaces, dark slate text, one restrained teal accent.
- Progressive disclosure. The first screen offers five clear starting points.
- Missing evidence stays unknown. It is not shown as zero, a rank, or a recommendation.
- A navigation item exists only when its destination already works.
- Existing routes, authentication, and analytical engines stay in place.

## Tokens

Defined in `client/src/styles/tokens.css`: canvas, surface, ink, muted text, line, accent, radius, top bar, and sidebar widths.

## Shell

`AiWorkspaceLayout` is the signed-in product shell.

Desktop: a collapsible left sidebar, a short top bar with the product name, a link back to the public site, and sign-in or sign-out. The main column uses the remaining width.

Mobile, at 768px and below: the sidebar becomes a drawer. The menu button is at least 44px. The drawer closes after navigation.

## Navigation

| Item | Destination | Why |
|---|---|---|
| AI Investor | `/ai-services` | The single landing page |
| AI Home Buyer | `/ai-services/property-intelligence?decisionJob=BUY` | Existing buy assessment |
| Properties | `/find` | Existing property search |
| Saved Research | `/ai-services/history` | Existing saved cases |
| Settings | `/ai-services/pricing` | Existing account and plan page |

Market Explorer is not in the sidebar. There is no market-exploration page, and a link to one would be misleading. Professional tools such as valuation, rent intelligence, listing writer, buyer match, portfolio, and activity remain available at their existing URLs. They are not duplicated in the primary sidebar.

## AI Investor landing page

Route: `/ai-services`. Component: `client/src/pages/ai/AiInvestor.js`. Product scope and future capability definitions: `docs/PRODUCT_DECISIONS.md`, Decision 020.

The page has a header, five entry cards, and a footer. Nothing else.

- Header: "AI Investor" and "Explore, evaluate and discover residential property investments."
- One full-width primary card on the dark teal `--pi-accent-strong` with white text, a sparkle icon, and an arrow: Find Property with AI, with the action "Start AI search".
- Four secondary cards in a 2×2 grid on desktop and one column at 720px and below. Each has an icon, a title, one sentence, an arrow, a hover border, and a visible keyboard focus ring.
- Footer: "Evidence-led property intelligence."

| Card | Destination | State |
|---|---|---|
| Find Property with AI | `/ai-services/investor/find-property` | Not available yet |
| Discover Opportunities | `/ai-services/investor/discover` | Not available yet |
| Compare Strategies | `/ai-services/investor/compare` | Not available yet |
| Analyse Property | `/ai-services/property-intelligence?decisionJob=LET_INVEST` | Working. Sign-in required. |
| Start Property Business | `/ai-services/investor/property-business` | Not available yet |

An unavailable destination (`AiInvestorCapability.js`) shows the capability's purpose, a "Not available yet" status with the specific limitation, a link back to AI Investor, and a link to Analyse Property. It shows no simulated result. The old `/ai-services/investor` URL and unknown capability slugs redirect to `/ai-services`.

Removed as competing entry points: the goal list hub (`AiHub`), the chat-style investor screen, and the unused `AiServicesLanding` page. The buy journey stays in the sidebar as AI Home Buyer. The sell and let decision jobs remain at their existing `property-intelligence?decisionJob=` URLs but no longer have a landing-page link.

Adding a capability later means changing one card's destination. The landing layout does not change.

## Stages

| ID | Scope | Status |
|---|---|---|
| FE-01 | Shared tokens and application shell | Implemented. Awaiting visual approval. |
| FE-02 | AI Investor five-card landing page at `/ai-services` | Implemented and browser-verified. Awaiting product-owner approval. |
| FE-03 | Home, authentication, and dashboard | Not started |
| FE-04 | Remaining AI workspaces and property pages | Not started |
| FE-05 | Reports, history, account, and secondary pages | Not started |
| FE-06 | Responsive, accessibility, and regression verification across the whole app | Not started |

FE-03 and the four unbuilt investor workspaces do not start until the product owner approves the landing page at `http://localhost:3002/ai-services`.
