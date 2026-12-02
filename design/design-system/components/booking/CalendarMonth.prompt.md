Month availability grid (Monday-first) built from CalendarDay; pair with PriceBlock in the "beschikbaarheid en prijs" block.

```jsx
<CalendarMonth month="Februari 2026" days={28} startOffset={6} booked={[2,3,4,5,6,7]} range={[14,21]} onSelect={pick} />
```

- Volgeboekte maand: pass all days in `booked` and show an ErrorMessage variant="info" with the next free week.
