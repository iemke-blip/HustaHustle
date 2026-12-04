Action button for booking, search and forms; one primary per screen ("Bekijk prijs", "Boek direct").

```jsx
<Button size="lg" icon="search">Bekijk prijs</Button>
<Button variant="secondary" iconRight="chevron-right">Alle foto's</Button>
<Button variant="inverse">Bekijk de webcam</Button>
```

- Shape, case and weight come from the template (`--radius-btn`, `--btn-transform`): pill in Alpenlicht/Zomerdal, 6px in Hütte, square in Raster/Boutique (Boutique = uppercase tracked).
- Hover: fills darken 8% (brightness .92); outline/ghost get the sunken surface. Press: scale .98.
- Labels must fit DE (+30%); never set a fixed width.
