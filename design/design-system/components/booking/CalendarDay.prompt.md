One calendar cell with the 5 booking states; compose via CalendarMonth rather than by hand.

```jsx
<CalendarDay day={14} state="selected" />
<CalendarDay day={9} state="booked" />
```

- Booked is never colour-only: hatch + strikethrough + aria-label "bezet".
- 44px min square.
