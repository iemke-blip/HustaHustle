Labelled input/select/textarea with hint and inline error for the booking "Gegevens" step and guest area.

```jsx
<FormField label="E-mailadres" type="email" required hint="Hier sturen we je bevestiging naartoe." />
<FormField label="Land" as="select" options={['Nederland','België','Duitsland']} required />
<FormField label="Telefoon" error="Vul een telefoonnummer in, bijv. +31 6 12345678" required />
```

- Label always visible above the field (no placeholder-as-label). Mark optional fields, not required ones.
