/* @ds-bundle: {"format":4,"namespace":"VakantiehuisplatformDesignSystem_2f09bb","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"Icon","sourcePath":"components/actions/Icon.jsx"},{"name":"NearbyPlace","sourcePath":"components/area/NearbyPlace.jsx"},{"name":"WeatherCard","sourcePath":"components/area/WeatherCard.jsx"},{"name":"WebcamCard","sourcePath":"components/area/WebcamCard.jsx"},{"name":"CalendarDay","sourcePath":"components/booking/CalendarDay.jsx"},{"name":"CalendarMonth","sourcePath":"components/booking/CalendarMonth.jsx"},{"name":"PriceBlock","sourcePath":"components/booking/PriceBlock.jsx"},{"name":"SearchBar","sourcePath":"components/booking/SearchBar.jsx"},{"name":"Stepper","sourcePath":"components/booking/Stepper.jsx"},{"name":"StickyBookBar","sourcePath":"components/booking/StickyBookBar.jsx"},{"name":"CookieBanner","sourcePath":"components/forms/CookieBanner.jsx"},{"name":"ErrorMessage","sourcePath":"components/forms/ErrorMessage.jsx"},{"name":"FormField","sourcePath":"components/forms/FormField.jsx"},{"name":"NewsletterBlock","sourcePath":"components/forms/NewsletterBlock.jsx"},{"name":"FeaturePill","sourcePath":"components/house/FeaturePill.jsx"},{"name":"Photo","sourcePath":"components/house/Photo.jsx"},{"name":"ReviewCard","sourcePath":"components/reviews/ReviewCard.jsx"},{"name":"ReviewScoreBadge","sourcePath":"components/reviews/ReviewScoreBadge.jsx"}],"sourceHashes":{"components/actions/Button.jsx":"fb72964cb4d8","components/actions/Icon.jsx":"2359fc5f3fed","components/area/NearbyPlace.jsx":"a817be874bdc","components/area/WeatherCard.jsx":"69962b3c2a39","components/area/WebcamCard.jsx":"a7c20168e2bd","components/booking/CalendarDay.jsx":"314246605827","components/booking/CalendarMonth.jsx":"b22a6824e7c6","components/booking/PriceBlock.jsx":"9aab72199436","components/booking/SearchBar.jsx":"9eb6571d8b84","components/booking/Stepper.jsx":"abddc225d520","components/booking/StickyBookBar.jsx":"4cb0088d37f4","components/forms/CookieBanner.jsx":"3040647299ce","components/forms/ErrorMessage.jsx":"523399817e5e","components/forms/FormField.jsx":"23715c33ca13","components/forms/NewsletterBlock.jsx":"4d4fcd69680e","components/house/FeaturePill.jsx":"ad5299b009e3","components/house/Photo.jsx":"aba8e7a47c2f","components/reviews/ReviewCard.jsx":"473f2b662d7a","components/reviews/ReviewScoreBadge.jsx":"11f054bcf4a2","ui_kits/gastenwebsite/App.jsx":"d0a6a9a8b2d6","ui_kits/gastenwebsite/Booking.jsx":"a3b2143fc635","ui_kits/gastenwebsite/Chrome.jsx":"7f88286719e8","ui_kits/gastenwebsite/Guest.jsx":"0be26f1c224d","ui_kits/gastenwebsite/Home.jsx":"060a357b309d","ui_kits/gastenwebsite/Omgeving.jsx":"6ea42fd73744","ui_kits/gastenwebsite/data.js":"51694dcc2a13"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.VakantiehuisplatformDesignSystem_2f09bb = window.VakantiehuisplatformDesignSystem_2f09bb || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/actions/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const ICON_CDN = 'https://unpkg.com/lucide-static@0.469.0/icons/';
function Icon({
  name = 'circle',
  size = 20,
  label,
  style,
  ...rest
}) {
  // Iconen zitten in icons.js; alleen een onbekend icoon wordt nog los opgehaald.
  const eigen = (window.VH_ICONS || {})[name];
  const url = eigen ? 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + eigen + '</svg>') + '")' : 'url(' + ICON_CDN + name + '.svg)';
  return /*#__PURE__*/React.createElement("span", _extends({
    role: label ? 'img' : undefined,
    "aria-label": label,
    "aria-hidden": label ? undefined : true,
    style: {
      display: 'inline-block',
      flex: 'none',
      width: size,
      height: size,
      backgroundColor: 'currentColor',
      WebkitMaskImage: url,
      maskImage: url,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Icon.jsx", error: String((e && e.message) || e) }); }

// components/actions/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const SIZES = {
  sm: {
    h: 44,
    px: 16,
    fs: 16,
    ic: 18
  },
  md: {
    h: 48,
    px: 22,
    fs: 16,
    ic: 18
  },
  lg: {
    h: 56,
    px: 28,
    fs: 17,
    ic: 20
  }
};
const VARIANTS = {
  primary: {
    background: 'var(--accent)',
    color: 'var(--on-accent)',
    borderColor: 'var(--accent)'
  },
  secondary: {
    background: 'transparent',
    color: 'var(--text-1)',
    borderColor: 'var(--border-strong)'
  },
  ghost: {
    background: 'transparent',
    color: 'var(--accent-text)',
    borderColor: 'transparent'
  },
  inverse: {
    background: '#ffffff',
    color: '#14140f',
    borderColor: '#ffffff'
  }
};
function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  full = false,
  disabled = false,
  href,
  type,
  children,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const s = SIZES[size] || SIZES.md;
  const v = VARIANTS[variant] || VARIANTS.primary;
  const Tag = href ? 'a' : 'button';
  const hoverStyle = hover && !disabled ? variant === 'primary' || variant === 'inverse' ? {
    filter: 'brightness(0.92)'
  } : {
    background: 'var(--surface-sunken)'
  } : {};
  return /*#__PURE__*/React.createElement(Tag, _extends({
    href: href,
    type: href ? undefined : type || 'button',
    disabled: href ? undefined : disabled,
    "aria-disabled": disabled || undefined,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPress(false);
    },
    onMouseDown: () => setPress(true),
    onMouseUp: () => setPress(false),
    style: {
      display: full ? 'flex' : 'inline-flex',
      width: full ? '100%' : undefined,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      minHeight: s.h,
      padding: '0 ' + s.px + 'px',
      boxSizing: 'border-box',
      fontFamily: 'var(--font-body)',
      fontSize: s.fs,
      fontWeight: 'var(--btn-weight)',
      textTransform: 'var(--btn-transform)',
      letterSpacing: 'var(--btn-tracking)',
      lineHeight: 1.15,
      textAlign: 'center',
      textDecoration: 'none',
      border: '1.5px solid',
      borderRadius: 'var(--radius-btn)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      transition: 'filter var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)',
      transform: press && !disabled ? 'scale(0.98)' : 'none',
      ...v,
      ...hoverStyle,
      ...style
    }
  }, rest), icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: s.ic
  }), children != null && /*#__PURE__*/React.createElement("span", null, children), iconRight && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconRight,
    size: s.ic
  }));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/area/NearbyPlace.jsx
try { (() => {
function NearbyPlace({
  icon = 'map-pin',
  name = 'Bakkerei Huber',
  category = 'Bakker',
  distance = '350 m',
  time = '5 min',
  mode = 'walk',
  tip,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      minHeight: 64,
      padding: '12px 0',
      borderBottom: '1px solid var(--border)',
      color: 'var(--text-1)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 28,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--accent-text)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 20
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      lineHeight: 1.3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 17
    }
  }, name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, category, tip ? ' · ' + tip : '')), (distance || time) && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      lineHeight: 1.3,
      flex: 'none',
      textAlign: 'right'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 16,
      fontVariantNumeric: 'tabular-nums'
    }
  }, distance), time && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: mode === 'car' ? 'car' : mode === 'bike' ? 'bike' : 'footprints',
    size: 16
  }), time)));
}
Object.assign(__ds_scope, { NearbyPlace });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/area/NearbyPlace.jsx", error: String((e && e.message) || e) }); }

// components/area/WeatherCard.jsx
try { (() => {
const D = [{
  day: 'Vandaag',
  icon: 'sun',
  max: -1,
  min: -8
}, {
  day: 'do',
  icon: 'cloud-sun',
  max: 1,
  min: -6
}, {
  day: 'vr',
  icon: 'cloud-snow',
  max: -3,
  min: -9
}, {
  day: 'za',
  icon: 'snowflake',
  max: -4,
  min: -11
}, {
  day: 'zo',
  icon: 'sun',
  max: 0,
  min: -7
}];
function WeatherCard({
  location = 'Sankt Almen, 1.120 m',
  days = D,
  snow = {
    valley: '45 cm',
    mountain: '180 cm',
    fresh: '12 cm vers'
  },
  updated = 'Bijgewerkt 07:30',
  empty = false,
  style
}) {
  const box = {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    padding: 24,
    boxSizing: 'border-box',
    background: 'var(--surface-card)',
    color: 'var(--text-1)',
    border: 'var(--border-card)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-card)',
    ...style
  };
  const head = /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 17
    }
  }, ((window.VH_LBL||{})['Weer · ']||'Weer · '), location), !empty && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, updated));
  if (empty) return /*#__PURE__*/React.createElement("div", {
    style: box
  }, head, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      color: 'var(--text-2)',
      fontSize: 16,
      padding: '12px 0'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "cloud-off",
    size: 24
  }), /*#__PURE__*/React.createElement("span", null, "Het weerbericht is nu niet beschikbaar. Probeer het later opnieuw.")));
  return /*#__PURE__*/React.createElement("div", {
    style: box
  }, head, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(' + days.length + ',minmax(0,1fr))',
      gap: 4
    }
  }, days.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      padding: '8px 0',
      borderRadius: 'var(--radius-sm)',
      background: i === 0 ? 'var(--accent-soft)' : 'transparent'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: i === 0 ? 700 : 500
    }
  }, d.day), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--accent-text)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: d.icon,
    size: 26
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontVariantNumeric: 'tabular-nums'
    }
  }, /*#__PURE__*/React.createElement("strong", null, d.max, "\xB0"), " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, d.min, "\xB0"))))), snow && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      flexWrap: 'wrap',
      paddingTop: 12,
      borderTop: '1px solid var(--border)',
      fontSize: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "mountain-snow",
    size: 18
  }), ((window.VH_LBL||{})['Berg ']||'Berg '), snow.mountain), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, ((window.VH_LBL||{})['Dal ']||'Dal '), snow.valley), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, snow.fresh)));
}
Object.assign(__ds_scope, { WeatherCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/area/WeatherCard.jsx", error: String((e && e.message) || e) }); }

// components/booking/CalendarDay.jsx
try { (() => {
const MAP = {
  free: {
    bg: 'var(--cal-free)',
    fg: 'var(--text-1)',
    bd: 'var(--border)'
  },
  selected: {
    bg: 'var(--cal-selected)',
    fg: 'var(--on-accent)',
    bd: 'var(--cal-selected)'
  },
  range: {
    bg: 'var(--cal-range)',
    fg: 'var(--text-1)',
    bd: 'transparent'
  },
  booked: {
    bg: 'repeating-linear-gradient(135deg,var(--cal-booked) 0 5px,transparent 5px 10px), var(--cal-booked)',
    fg: 'var(--cal-booked-text)',
    bd: 'transparent'
  },
  past: {
    bg: 'transparent',
    fg: 'var(--text-3)',
    bd: 'transparent'
  }
};
function CalendarDay({
  day,
  state = 'free',
  today = false,
  onClick,
  style
}) {
  const m = MAP[state] || MAP.free;
  const disabled = state === 'booked' || state === 'past';
  const [hover, setHover] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    "aria-pressed": state === 'selected' || state === 'range',
    "aria-label": day + (state === 'booked' ? ', bezet' : state === 'selected' ? ', gekozen' : '') + (today ? ', vandaag' : ''),
    onClick: () => !disabled && onClick && onClick(day),
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      position: 'relative',
      width: '100%',
      minWidth: 44,
      minHeight: 44,
      padding: 0,
      display: 'grid',
      placeItems: 'center',
      boxSizing: 'border-box',
      background: m.bg,
      color: m.fg,
      border: today && state !== 'selected' ? '2px solid var(--accent-text)' : '1px solid ' + (hover && state === 'free' ? 'var(--border-strong)' : m.bd),
      borderRadius: 'var(--radius-sm)',
      fontFamily: 'var(--font-body)',
      fontSize: 16,
      fontWeight: state === 'selected' ? 700 : 500,
      fontVariantNumeric: 'tabular-nums',
      textDecoration: state === 'booked' ? 'line-through' : 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      ...style
    }
  }, day, today && /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      bottom: 5,
      width: 4,
      height: 4,
      borderRadius: 2,
      background: state === 'selected' ? 'var(--on-accent)' : 'var(--accent-text)'
    }
  }));
}
Object.assign(__ds_scope, { CalendarDay });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/CalendarDay.jsx", error: String((e && e.message) || e) }); }

// components/booking/CalendarMonth.jsx
try { (() => {
const WD = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
function CalendarMonth({
  month = 'Februari 2026',
  days = 28,
  startOffset = 6,
  booked = [],
  // Huusta 13 dec: dagen die (in deze stap) niet te kiezen zijn, bijv. geen wisseldag. Zelfde stijl als verleden.
  closed = [],
  past = 0,
  range,
  today,
  onSelect,
  onPrev,
  onNext,
  weekdays = WD,
  style
}) {
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  const st = d => {
    if (d <= past) return 'past';
    if (booked.includes(d)) return 'booked';
    if (closed.includes(d)) return 'past';
    if (range) {
      if (d === range[0] || d === range[1]) return 'selected';
      if (d > range[0] && d < range[1]) return 'range';
    }
    return 'free';
  };
  const nav = {
    width: 44,
    height: 44,
    display: 'grid',
    placeItems: 'center',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-btn)',
    background: 'transparent',
    color: 'var(--text-1)',
    cursor: 'pointer'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": ((window.VH_LBL||{})['Vorige maand']||'Vorige maand'),
    onClick: onPrev,
    style: nav
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-left"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sub)',
      fontWeight: 'var(--sub-weight)',
      fontSize: 20,
      letterSpacing: 'var(--display-tracking)'
    }
  }, month), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": ((window.VH_LBL||{})['Volgende maand']||'Volgende maand'),
    onClick: onNext,
    style: nav
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-right"
  }))), /*#__PURE__*/React.createElement("div", {
    role: "group",
    "aria-label": month,
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
      gap: 4
    }
  }, weekdays.map(w => /*#__PURE__*/React.createElement("span", {
    key: w,
    style: {
      textAlign: 'center',
      fontFamily: 'var(--font-label)',
      fontSize: 14,
      fontWeight: 'var(--label-weight)',
      textTransform: 'var(--label-transform)',
      letterSpacing: 'var(--label-tracking)',
      color: 'var(--text-2)',
      padding: '4px 0'
    }
  }, w)), cells.map((d, i) => d ? /*#__PURE__*/React.createElement(__ds_scope.CalendarDay, {
    key: i,
    day: d,
    state: st(d),
    today: d === today,
    onClick: onSelect
  }) : /*#__PURE__*/React.createElement("span", {
    key: i
  }))));
}
Object.assign(__ds_scope, { CalendarMonth });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/CalendarMonth.jsx", error: String((e && e.message) || e) }); }

// components/booking/PriceBlock.jsx
try { (() => {
const eur = n => new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
}).format(n);
const LBL = {
  fontFamily: 'var(--font-label)',
  fontSize: 'var(--fs-label)',
  fontWeight: 'var(--label-weight)',
  textTransform: 'var(--label-transform)',
  letterSpacing: 'var(--label-tracking)',
  color: 'var(--text-2)'
};
function PriceBlock({
  from = 145,
  unit = 'per nacht',
  note = 'Kerst en krokus vanaf € 210 per nacht. Minimaal 7 nachten, wissel op zaterdag.',
  lines,
  totalLabel = 'Totaal',
  cta = 'Boek direct',
  onCta,
  trust = 'Direct bij de eigenaar, zonder platformkosten',
  style
}) {
  const total = lines ? lines.reduce((s, l) => s + l.amount, 0) : null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: 24,
      boxSizing: 'border-box',
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      border: 'var(--border-card)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-card)',
      ...style
    }
  }, !lines && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: LBL
  }, ((window.VH_LBL||{})['Vanaf']||'Vanaf')), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-num)',
      fontWeight: 'var(--display-weight)',
      letterSpacing: 'var(--display-tracking)',
      fontSize: 40,
      lineHeight: 1
    }
  }, eur(from)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 17,
      color: 'var(--text-2)'
    }
  }, unit)), note && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '8px 0 0',
      fontSize: 16,
      color: 'var(--text-2)',
      lineHeight: 1.5
    }
  }, note)), lines && /*#__PURE__*/React.createElement("dl", {
    style: {
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, lines.map((l, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: 12,
      fontSize: 16
    }
  }, /*#__PURE__*/React.createElement("dt", {
    style: {
      color: 'var(--text-2)'
    }
  }, l.label), /*#__PURE__*/React.createElement("dd", {
    style: {
      margin: 0,
      fontVariantNumeric: 'tabular-nums'
    }
  }, eur(l.amount)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: 12,
      paddingTop: 12,
      borderTop: '1px solid var(--border)',
      fontWeight: 700,
      fontSize: 20
    }
  }, /*#__PURE__*/React.createElement("dt", null, totalLabel), /*#__PURE__*/React.createElement("dd", {
    style: {
      margin: 0,
      fontVariantNumeric: 'tabular-nums'
    }
  }, eur(total)))), cta && /*#__PURE__*/React.createElement(__ds_scope.Button, {
    size: "lg",
    full: true,
    onClick: onCta
  }, cta), trust && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--success)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "badge-check",
    size: 18
  })), trust));
}
Object.assign(__ds_scope, { PriceBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/PriceBlock.jsx", error: String((e && e.message) || e) }); }

// components/booking/SearchBar.jsx
try { (() => {
const LBL = {
  fontFamily: 'var(--font-label)',
  fontSize: 'var(--fs-label)',
  fontWeight: 'var(--label-weight)',
  textTransform: 'var(--label-transform)',
  letterSpacing: 'var(--label-tracking)',
  color: 'var(--text-2)'
};
function SearchBar({
  layout = 'bar',
  units,
  unit,
  checkIn = 'za 14 feb',
  checkOut = 'za 21 feb',
  guests = '4 gasten',
  ctaLabel = 'Bekijk prijs',
  onField,
  onSubmit,
  style
}) {
  const stacked = layout === 'stacked';
  const fields = [...(units ? [{
    k: 'unit',
    label: ((window.VH_LBL||{})['Appartement']||'Appartement'),
    value: unit || units[0],
    icon: 'home'
  }] : []), {
    k: 'in',
    label: ((window.VH_LBL||{})['Aankomst']||'Aankomst'),
    value: checkIn,
    icon: 'calendar'
  }, {
    k: 'out',
    label: ((window.VH_LBL||{})['Vertrek']||'Vertrek'),
    value: checkOut,
    icon: 'calendar'
  }, {
    k: 'guests',
    label: ((window.VH_LBL||{})['Gasten']||'Gasten'),
    value: guests,
    icon: 'users'
  }];
  return /*#__PURE__*/React.createElement("form", {
    role: "search",
    onSubmit: e => {
      e.preventDefault();
      onSubmit && onSubmit();
    },
    style: {
      display: stacked ? 'grid' : 'flex',
      gridTemplateColumns: stacked ? '1fr 1fr' : undefined,
      alignItems: 'stretch',
      gap: stacked ? 8 : 0,
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      borderRadius: 'var(--radius-md)',
      border: 'var(--border-card)',
      boxShadow: 'var(--shadow-pop)',
      padding: 8,
      boxSizing: 'border-box',
      ...style
    }
  }, fields.map((f, i) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: f.k,
    onClick: () => onField && onField(f.k),
    style: {
      gridColumn: stacked && (f.k === 'unit' || f.k === 'guests') ? '1 / -1' : undefined,
      flex: 1,
      minWidth: 0,
      minHeight: 60,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      textAlign: 'left',
      padding: '8px 16px',
      boxSizing: 'border-box',
      background: stacked ? 'var(--surface-sunken)' : 'transparent',
      border: 0,
      borderLeft: !stacked && i > 0 ? '1px solid var(--border)' : '0',
      borderRadius: stacked ? 'var(--radius-sm)' : 0,
      cursor: 'pointer',
      color: 'inherit'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--accent-text)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: f.icon,
    size: 20
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: LBL
  }, f.label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, f.value)))), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    type: "submit",
    size: "lg",
    icon: "search",
    style: {
      marginLeft: stacked ? 0 : 8,
      gridColumn: stacked ? '1 / -1' : undefined,
      minHeight: 60
    }
  }, ctaLabel));
}
Object.assign(__ds_scope, { SearchBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/SearchBar.jsx", error: String((e && e.message) || e) }); }

// components/booking/Stepper.jsx
try { (() => {
function Stepper({
  steps = ['Data en gasten', 'Overzicht', 'Gegevens', 'Betalen', 'Bevestiging'],
  current = 0,
  compact = false,
  style
}) {
  if (compact) return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700
    }
  }, steps[current]), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, "Stap ", current + 1, " van ", steps.length)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(' + steps.length + ',1fr)',
      gap: 4
    }
  }, steps.map((s, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      height: 6,
      borderRadius: 'var(--radius-pill)',
      background: i <= current ? 'var(--accent)' : 'var(--border)'
    }
  }))));
  return /*#__PURE__*/React.createElement("ol", {
    style: {
      listStyle: 'none',
      margin: 0,
      padding: 0,
      display: 'flex',
      alignItems: 'flex-start',
      ...style
    }
  }, steps.map((s, i) => {
    const done = i < current,
      cur = i === current;
    return /*#__PURE__*/React.createElement("li", {
      key: i,
      "aria-current": cur ? 'step' : undefined,
      style: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        position: 'relative',
        textAlign: 'center'
      }
    }, i > 0 && /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: 'absolute',
        top: 17,
        right: 'calc(50% + 22px)',
        left: 'calc(-50% + 22px)',
        height: 2,
        background: i <= current ? 'var(--accent)' : 'var(--border)'
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 36,
        height: 36,
        borderRadius: 'var(--radius-pill)',
        display: 'grid',
        placeItems: 'center',
        boxSizing: 'border-box',
        fontWeight: 700,
        fontSize: 16,
        background: done || cur ? 'var(--accent)' : 'var(--surface-card)',
        color: done || cur ? 'var(--on-accent)' : 'var(--text-2)',
        border: done || cur ? '0' : '1.5px solid var(--border)'
      }
    }, done ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: "check",
      size: 18
    }) : i + 1), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        fontWeight: cur ? 700 : 500,
        color: cur ? 'var(--text-1)' : 'var(--text-2)',
        lineHeight: 1.25,
        padding: '0 4px'
      }
    }, s));
  }));
}
Object.assign(__ds_scope, { Stepper });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/Stepper.jsx", error: String((e && e.message) || e) }); }

// components/booking/StickyBookBar.jsx
try { (() => {
const eur = n => new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
}).format(n);
function StickyBookBar({
  from = 145,
  unit = 'nacht',
  score,
  count,
  cta = 'Bekijk prijs',
  onCta,
  position = 'fixed',
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 'var(--bookbar-h)',
      padding: '10px 16px calc(10px + env(safe-area-inset-bottom))',
      boxSizing: 'border-box',
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      borderTop: '1px solid var(--border)',
      boxShadow: '0 -8px 24px rgba(0,0,0,.08)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      lineHeight: 1.25,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, ((window.VH_LBL||{})['vanaf ']||'vanaf ')), /*#__PURE__*/React.createElement("strong", {
    style: {
      fontSize: 19
    }
  }, eur(from)), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, " / ", unit)), score && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, "\u2605 ", String(score).replace('.', ','), " \xB7 ", count, " reviews")), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    size: "md",
    onClick: onCta,
    style: {
      flex: 'none'
    }
  }, cta));
}
Object.assign(__ds_scope, { StickyBookBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/booking/StickyBookBar.jsx", error: String((e && e.message) || e) }); }

// components/forms/CookieBanner.jsx
try { (() => {
function CookieBanner({
  title = 'Cookies',
  text = 'We gebruiken noodzakelijke cookies om de site te laten werken. Met jouw toestemming meten we ook anoniem hoe de site wordt gebruikt.',
  accept = 'Alles accepteren',
  reject = 'Alleen noodzakelijk',
  settings = 'Instellingen',
  onAccept,
  onReject,
  onSettings,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-label": title,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      maxWidth: 440,
      padding: 24,
      boxSizing: 'border-box',
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      border: 'var(--border-card)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-pop)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      fontSize: 17
    }
  }, title), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 16,
      color: 'var(--text-2)',
      lineHeight: 1.5
    }
  }, text), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Button, {
    size: "sm",
    onClick: onAccept,
    style: {
      flex: '1 1 160px'
    }
  }, accept), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    size: "sm",
    variant: "secondary",
    onClick: onReject,
    style: {
      flex: '1 1 160px'
    }
  }, reject)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onSettings,
    style: {
      alignSelf: 'flex-start',
      minHeight: 44,
      padding: 0,
      background: 'none',
      border: 0,
      color: 'var(--accent-text)',
      textDecoration: 'underline',
      textUnderlineOffset: 3,
      fontSize: 16,
      cursor: 'pointer'
    }
  }, settings));
}
Object.assign(__ds_scope, { CookieBanner });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/CookieBanner.jsx", error: String((e && e.message) || e) }); }

// components/forms/ErrorMessage.jsx
try { (() => {
const V = {
  error: {
    bg: 'var(--danger-soft)',
    fg: 'var(--danger)',
    icon: 'circle-alert'
  },
  warning: {
    bg: 'var(--warning-soft)',
    fg: 'var(--warning)',
    icon: 'triangle-alert'
  },
  info: {
    bg: 'var(--accent-soft)',
    fg: 'var(--accent-text)',
    icon: 'info'
  },
  success: {
    bg: 'var(--success-soft)',
    fg: 'var(--success)',
    icon: 'circle-check'
  }
};
function ErrorMessage({
  variant = 'error',
  title,
  children,
  action,
  style
}) {
  const v = V[variant] || V.error;
  return /*#__PURE__*/React.createElement("div", {
    role: variant === 'error' ? 'alert' : 'status',
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      padding: '14px 16px',
      boxSizing: 'border-box',
      background: v.bg,
      color: 'var(--text-1)',
      borderRadius: 'var(--radius-md)',
      fontSize: 16,
      lineHeight: 1.5,
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: v.fg,
      display: 'inline-flex',
      marginTop: 2
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: v.icon,
    size: 20
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      flex: 1,
      minWidth: 0
    }
  }, title && /*#__PURE__*/React.createElement("strong", {
    style: {
      fontSize: 16
    }
  }, title), children && /*#__PURE__*/React.createElement("span", null, children), action && /*#__PURE__*/React.createElement("span", {
    style: {
      marginTop: 4
    }
  }, action)));
}
Object.assign(__ds_scope, { ErrorMessage });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/ErrorMessage.jsx", error: String((e && e.message) || e) }); }

// components/forms/FormField.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let _id = 0;
function FormField({
  label,
  hint,
  error,
  as = 'input',
  type = 'text',
  options = [],
  id,
  required,
  optionalLabel = 'optioneel',
  style,
  inputStyle,
  ...rest
}) {
  const [fid] = React.useState(() => id || 'vh-f' + ++_id);
  const ctl = {
    width: '100%',
    minHeight: as === 'textarea' ? 120 : 48,
    boxSizing: 'border-box',
    padding: as === 'textarea' ? '12px 14px' : '0 14px',
    fontFamily: 'var(--font-body)',
    fontSize: 17,
    color: 'var(--text-1)',
    background: 'var(--surface-card)',
    border: '1.5px solid ' + (error ? 'var(--danger)' : 'var(--border)'),
    borderRadius: 'var(--radius-sm)',
    appearance: 'none',
    WebkitAppearance: 'none',
    outline: 'none',
    ...inputStyle
  };
  const desc = error ? fid + '-err' : hint ? fid + '-hint' : undefined;
  const common = {
    id: fid,
    required,
    'aria-invalid': !!error || undefined,
    'aria-describedby': desc,
    style: ctl,
    ...rest
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      ...style
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: fid,
    style: {
      fontSize: 16,
      fontWeight: 700,
      color: 'var(--text-1)'
    }
  }, label, !required && optionalLabel && /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 400,
      color: 'var(--text-2)'
    }
  }, " (", optionalLabel, ")")), as === 'select' ? /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("select", _extends({}, common, {
    style: {
      ...ctl,
      paddingRight: 44
    }
  }), options.map(o => /*#__PURE__*/React.createElement("option", {
    key: o
  }, o))), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: 14,
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      color: 'var(--text-2)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-down"
  }))) : as === 'textarea' ? /*#__PURE__*/React.createElement("textarea", common) : /*#__PURE__*/React.createElement("input", _extends({
    type: type
  }, common)), hint && !error && /*#__PURE__*/React.createElement("span", {
    id: fid + '-hint',
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, hint), error && /*#__PURE__*/React.createElement("span", {
    id: fid + '-err',
    role: "alert",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 16,
      color: 'var(--danger)',
      fontWeight: 600
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "circle-alert",
    size: 18
  }), error));
}
Object.assign(__ds_scope, { FormField });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/FormField.jsx", error: String((e && e.message) || e) }); }

// components/forms/NewsletterBlock.jsx
try { (() => {
function NewsletterBlock({
  title = 'Hoor het als er een week vrijkomt',
  text = 'Last-minute weken en het nieuwe seizoen, eerst voor vaste gasten.',
  placeholder = 'je@email.nl',
  cta = 'Aanmelden',
  privacy = 'Hooguit 4 mails per jaar. Afmelden kan altijd.',
  success = 'Gelukt. Je hoort van ons zodra er iets vrijkomt.',
  onSubmit,
  style
}) {
  const [email, setEmail] = React.useState('');
  const [state, setState] = React.useState('idle');
  const submit = e => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setState('error');
      return;
    }
    setState('done');
    onSubmit && onSubmit(email);
  };
  return /*#__PURE__*/React.createElement("section", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '32px',
      boxSizing: 'border-box',
      background: 'var(--surface-alt)',
      color: 'var(--text-1)',
      borderRadius: 'var(--radius-lg)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontWeight: 'var(--display-weight)',
      letterSpacing: 'var(--display-tracking)',
      fontSize: 28,
      lineHeight: 1.15
    }
  }, title), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 17,
      color: 'var(--text-2)'
    }
  }, text), state === 'done' ? /*#__PURE__*/React.createElement("p", {
    role: "status",
    style: {
      margin: 0,
      display: 'flex',
      gap: 8,
      alignItems: 'center',
      fontWeight: 600
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--success)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "circle-check"
  })), success) : /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    noValidate: true,
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)'
    },
    htmlFor: "vh-nl-email"
  }, "E-mailadres"), /*#__PURE__*/React.createElement("input", {
    id: "vh-nl-email",
    type: "email",
    value: email,
    onChange: e => {
      setEmail(e.target.value);
      setState('idle');
    },
    placeholder: placeholder,
    autoComplete: "email",
    "aria-invalid": state === 'error' || undefined,
    style: {
      flex: '1 1 220px',
      minWidth: 0,
      minHeight: 48,
      padding: '0 14px',
      boxSizing: 'border-box',
      fontFamily: 'var(--font-body)',
      fontSize: 17,
      color: 'var(--text-1)',
      background: 'var(--surface-card)',
      border: '1.5px solid ' + (state === 'error' ? 'var(--danger)' : 'var(--border)'),
      borderRadius: 'var(--radius-btn)',
      outline: 'none'
    }
  }), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    type: "submit"
  }, cta)), state === 'error' && /*#__PURE__*/React.createElement("span", {
    role: "alert",
    style: {
      fontSize: 16,
      color: 'var(--danger)',
      fontWeight: 600
    }
  }, "Vul een geldig e-mailadres in."), state !== 'done' && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, privacy));
}
Object.assign(__ds_scope, { NewsletterBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/NewsletterBlock.jsx", error: String((e && e.message) || e) }); }

// components/house/FeaturePill.jsx
try { (() => {
function FeaturePill({
  icon,
  children,
  style
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      minHeight: 36,
      color: 'var(--text-1)',
      fontSize: 16,
      fontWeight: 500,
      lineHeight: 1.2,
      ...style
    }
  }, icon && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--accent-text)',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 18
  })), children);
}
Object.assign(__ds_scope, { FeaturePill });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/house/FeaturePill.jsx", error: String((e && e.message) || e) }); }

// components/house/Photo.jsx
try { (() => {
function Photo({
  src,
  alt = '',
  ratio = '4/3',
  label,
  radius = 'var(--radius-photo)',
  scrim = false,
  // Eager: de grote foto bovenaan, die moet meteen laden.
  eager = false,
  style,
  children
}) {
  // Sites met verkleinde foto's (img/k/<naam>-800.webp) geven die aan met VH_SITE.klein.
  const kl = src && window.VH_SITE && window.VH_SITE.klein && /^(\.\.\/[a-z]+\/)?img\/[a-z0-9-]+\.jpg$/.test(src) && window.VH_SITE.klein.includes(src.replace(/^.*img\//, '').replace('.jpg', '')) ? src.replace('img/', 'img/k/').replace('.jpg', '') : null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      aspectRatio: ratio,
      borderRadius: radius,
      overflow: 'hidden',
      background: 'var(--photo-placeholder)',
      ...style
    }
  }, src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    srcSet: kl ? kl + '-480.webp 480w, ' + kl + '-960.webp 960w, ' + kl + (/hero$/.test(kl) ? '-1600.webp 1600w' : '-1200.webp 1200w') : undefined,
    sizes: kl ? eager ? '100vw' : '(max-width: 700px) 92vw, 50vw' : undefined,
    alt: alt,
    loading: eager ? 'eager' : 'lazy',
    fetchPriority: eager ? 'high' : undefined,
    decoding: "async",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      filter: 'var(--photo-filter)'
    }
  }) : /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": alt || label || 'Foto',
    style: {
      position: 'absolute',
      inset: 0,
      display: 'grid',
      placeItems: 'center',
      color: 'rgba(255,255,255,.92)'
    }
  }, !children && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      fontFamily: 'var(--font-label)',
      fontSize: 14,
      letterSpacing: '.02em',
      textAlign: 'center',
      padding: 8
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "image",
    size: 26
  }), label)), scrim && /*#__PURE__*/React.createElement("div", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      inset: 0,
      background: 'var(--hero-scrim)'
    }
  }), children && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0
    }
  }, children));
}
Object.assign(__ds_scope, { Photo });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/house/Photo.jsx", error: String((e && e.message) || e) }); }

// components/area/WebcamCard.jsx
try { (() => {
function WebcamCard({
  src,
  title = 'Webcam Almkogel, 1.840 m',
  updated = '5 min geleden',
  href,
  empty = false,
  style
}) {
  return /*#__PURE__*/React.createElement("a", {
    href: href || '#',
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      textDecoration: 'none',
      color: 'var(--text-1)',
      ...style
    }
  }, empty ? /*#__PURE__*/React.createElement("div", {
    style: {
      aspectRatio: '16/9',
      borderRadius: 'var(--radius-photo)',
      background: 'var(--surface-sunken)',
      border: '1px dashed var(--border)',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--text-2)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
      fontSize: 16,
      textAlign: 'center',
      padding: 16
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "video-off",
    size: 28
  }), ((window.VH_LBL||{})['Webcam tijdelijk offline']||'Webcam tijdelijk offline'))) : /*#__PURE__*/React.createElement(__ds_scope.Photo, {
    src: src,
    alt: title,
    ratio: "16/9",
    label: "Webcambeeld"
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 12,
      left: 12,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '4px 10px',
      borderRadius: 'var(--radius-pill)',
      background: 'rgba(14,14,12,.62)',
      color: '#fff',
      fontSize: 14,
      fontWeight: 600,
      letterSpacing: '.04em'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 4,
      background: '#ff5a4e'
    }
  }), "LIVE")), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: 8,
      fontSize: 16
    }
  }, /*#__PURE__*/React.createElement("strong", null, title), !empty && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, updated)));
}
Object.assign(__ds_scope, { WebcamCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/area/WebcamCard.jsx", error: String((e && e.message) || e) }); }

// components/reviews/ReviewCard.jsx
try { (() => {
const initials = n => n.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
function ReviewCard({
  name = 'Marieke',
  origin = 'Utrecht',
  date = 'januari 2026',
  score = 10,
  scale = 10,
  source = 'Google',
  text,
  stay,
  style
}) {
  return /*#__PURE__*/React.createElement("article", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      padding: 24,
      boxSizing: 'border-box',
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      border: 'var(--border-card)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-card)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-num)',
      fontWeight: 700,
      fontSize: 20,
      color: 'var(--accent-text)'
    }
  }, String(score).replace('.', ','), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: 'var(--text-2)'
    }
  }, " / ", scale)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-label)',
      fontSize: 'var(--fs-label)',
      fontWeight: 'var(--label-weight)',
      textTransform: 'var(--label-transform)',
      letterSpacing: 'var(--label-tracking)',
      color: 'var(--text-2)'
    }
  }, source)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 17,
      lineHeight: 1.55,
      textWrap: 'pretty'
    }
  }, text || 'Het huis is nog mooier dan op de foto’s. Bakker om de hoek, lift op vijf minuten lopen en ’s avonds de kachel aan. We komen terug.'), /*#__PURE__*/React.createElement("footer", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginTop: 'auto'
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      width: 44,
      height: 44,
      flex: 'none',
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--accent-soft)',
      color: 'var(--accent-text)',
      fontWeight: 700,
      fontSize: 16
    }
  }, initials(name)), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      lineHeight: 1.3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 16
    }
  }, name, origin ? ', ' + origin : ''), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      color: 'var(--text-2)'
    }
  }, stay ? stay + ' · ' : '', date))));
}
Object.assign(__ds_scope, { ReviewCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/reviews/ReviewCard.jsx", error: String((e && e.message) || e) }); }

// components/reviews/ReviewScoreBadge.jsx
try { (() => {
const fmt = n => String(n).replace('.', ',');
const word = (s, scale) => {
  const r = s / scale;
  const t = k => (window.VH_I18N && window.VH_I18N.ui ? window.VH_I18N.ui(k) : k); /* p6 */
  return t(r >= 0.9 ? 'Uitstekend' : r >= 0.8 ? 'Zeer goed' : r >= 0.7 ? 'Goed' : 'Redelijk');
};
function ReviewScoreBadge({
  score = 9.4,
  scale = 10,
  count = 128,
  source = 'Google',
  label,
  variant = 'solid',
  emptyLabel = 'Nieuw · nog geen reviews',
  style
}) {
  const onPhoto = variant === 'onPhoto';
  const inline = variant === 'inline';
  const wrap = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 12,
    padding: inline ? 0 : '8px 16px 8px 8px',
    borderRadius: 'var(--radius-md)',
    background: onPhoto ? 'rgba(14,14,12,.6)' : inline ? 'transparent' : 'var(--surface-card)',
    backdropFilter: onPhoto ? 'blur(10px)' : undefined,
    WebkitBackdropFilter: onPhoto ? 'blur(10px)' : undefined,
    color: onPhoto ? '#ffffff' : 'var(--text-1)',
    border: variant === 'solid' ? 'var(--border-card)' : '0',
    boxShadow: variant === 'solid' ? 'var(--shadow-card)' : 'none',
    ...style
  };
  if (!count) return /*#__PURE__*/React.createElement("div", {
    style: {
      ...wrap,
      padding: inline ? 0 : '10px 16px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 600
    }
  }, emptyLabel));
  return /*#__PURE__*/React.createElement("div", {
    style: wrap,
    "aria-label": fmt(score) + ' van ' + scale + ', ' + count + ' reviews op ' + source
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      minWidth: 48,
      height: 44,
      padding: '0 6px',
      boxSizing: 'border-box',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--accent)',
      color: 'var(--on-accent)',
      borderRadius: 'var(--radius-sm)',
      fontFamily: 'var(--font-body)',
      fontWeight: 700,
      fontSize: 20,
      fontVariantNumeric: 'tabular-nums'
    }
  }, fmt(score)), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      lineHeight: 1.25
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 16
    }
  }, label || word(score, scale)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      opacity: onPhoto ? 0.92 : 1,
      color: onPhoto ? '#fff' : 'var(--text-2)'
    }
  }, count, " reviews \xB7 ", source === 'Google' || !window.VH_I18N ? source : window.VH_I18N.ui(source))));
}
Object.assign(__ds_scope, { ReviewScoreBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/reviews/ReviewScoreBadge.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.NearbyPlace = __ds_scope.NearbyPlace;

__ds_ns.WeatherCard = __ds_scope.WeatherCard;

__ds_ns.WebcamCard = __ds_scope.WebcamCard;

__ds_ns.CalendarDay = __ds_scope.CalendarDay;

__ds_ns.CalendarMonth = __ds_scope.CalendarMonth;

__ds_ns.PriceBlock = __ds_scope.PriceBlock;

__ds_ns.SearchBar = __ds_scope.SearchBar;

__ds_ns.Stepper = __ds_scope.Stepper;

__ds_ns.StickyBookBar = __ds_scope.StickyBookBar;

__ds_ns.CookieBanner = __ds_scope.CookieBanner;

__ds_ns.ErrorMessage = __ds_scope.ErrorMessage;

__ds_ns.FormField = __ds_scope.FormField;

__ds_ns.NewsletterBlock = __ds_scope.NewsletterBlock;

__ds_ns.FeaturePill = __ds_scope.FeaturePill;

__ds_ns.Photo = __ds_scope.Photo;

__ds_ns.ReviewCard = __ds_scope.ReviewCard;

__ds_ns.ReviewScoreBadge = __ds_scope.ReviewScoreBadge;

})();
