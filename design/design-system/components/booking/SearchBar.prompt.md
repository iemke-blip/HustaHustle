Hero search bar (aankomst, vertrek, gasten, optioneel appartement) with the primary "Bekijk prijs" CTA.

```jsx
<SearchBar onSubmit={go} />
<SearchBar layout="stacked" units={['Appartement Gipfel','Appartement Wiese','Appartement Bach']} />
```

- Fields are tap targets that open the calendar/guest picker (consumer handles via onField).
- Use stacked under 900px; on 390px the CTA is full width.
