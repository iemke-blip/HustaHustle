Price card next to the calendar ("vanaf" + season note) and in the booking flow (all cost lines + total, always visible before payment).

```jsx
<PriceBlock from={145} />
<PriceBlock cta={null} lines={[{label:'7 nachten × € 165',amount:1155},{label:'Schoonmaak',amount:95},{label:'Toeristenbelasting (4 × 7 × € 2,50)',amount:70}]} />
```

- Prices format as Dutch euros (€ 1.320). No hidden costs in step 4.
