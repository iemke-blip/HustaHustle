Owner photo frame with the template's photo treatment (radius, filter, scrim); use for hero, grid, webcam and owner portrait.

```jsx
<Photo src="/img/woonkamer.webp" alt="Woonkamer met houtkachel" ratio="4/3" />
<Photo label="Hoofdfoto" ratio="16/9" scrim>{/* overlay */}</Photo>
```

- Always object-fit: cover — portrait smartphone photos crop cleanly into landscape slots.
- `--photo-filter` warms Hütte, desaturates Boutique; Raster/Alpenlicht untouched.
