Review score badge (score, verdict, count, source) for the hero and reviews block — the #1 trust signal from the research.

```jsx
<ReviewScoreBadge score={9.4} count={128} source="Google" variant="onPhoto" />
<ReviewScoreBadge score={4.9} scale={5} count={56} source="Airbnb" />
<ReviewScoreBadge count={0} />  {/* empty state */}
```

- Always show count and source; never a bare score.
- onPhoto uses a dark capsule with blur, not a gradient, so it reads on any owner photo.
