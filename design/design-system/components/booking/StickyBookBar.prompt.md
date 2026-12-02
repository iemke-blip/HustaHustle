Fixed mobile booking bar (vanaf-prijs, score, "Bekijk prijs") — always visible on phones per the brief.

```jsx
<StickyBookBar from={145} score={9.4} count={128} onCta={openBooking} />
```

- Mobile only (< 900px). Add bottom padding of var(--bookbar-h) to the page so the footer isn't covered.
