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
  const url = 'url(' + ICON_CDN + name + '.svg)';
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
      width: 44,
      height: 44,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--accent-soft)',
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
  }, category, tip ? ' · ' + tip : '')), /*#__PURE__*/React.createElement("span", {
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
  }, distance), /*#__PURE__*/React.createElement("span", {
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
    "aria-label": day + (state === 'booked' ? ', bezet' : state === 'selected' ? ', gekozen' : ''),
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
      border: '1px solid ' + (hover && state === 'free' ? 'var(--border-strong)' : m.bd),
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
      fontFamily: 'var(--font-display)',
      fontWeight: 'var(--display-weight)',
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
    role: "grid",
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
      fontFamily: 'var(--font-display)',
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
      minHeight: 40,
      padding: '6px 14px',
      boxSizing: 'border-box',
      background: 'var(--surface-sunken)',
      color: 'var(--text-1)',
      borderRadius: 'var(--radius-pill)',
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
  style,
  children
}) {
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
    alt: alt,
    loading: "lazy",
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
      fontFamily: 'var(--font-display)',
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
      fontFamily: 'var(--font-display)',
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

// ui_kits/gastenwebsite/App.jsx
try { (() => {
(() => {
  const {
    VHHome,
    VHBooking,
    VHOmgeving,
    VHGastenmap,
    VHGastomgeving
  } = window;
  const TEMPLATES = [['alpenlicht', 'Alpenlicht'], ['hutte', 'Hütte'], ['raster', 'Raster'], ['zomerdal', 'Zomerdal'], ['boutique', 'Boutique'], ['spinnaker', 'Spinnaker'], ['longboard', 'Longboard']];
  const SCREENS = [['home', 'Home'], ['boeken', 'Boeken'], ['omgeving', 'Omgeving'], ['gastenmap', 'Gastenmap'], ['gastomgeving', 'Gastomgeving']];
  const LIGHT_SCREENS = ['boeken', 'gastenmap', 'gastomgeving'];
  const KEY = 'vh-gastenwebsite-kit';
  function Seg({
    label,
    opts,
    v,
    set
  }) {
    return /*#__PURE__*/React.createElement("label", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        opacity: .6
      }
    }, label), /*#__PURE__*/React.createElement("select", {
      value: v,
      onChange: e => set(e.target.value),
      style: {
        height: 30,
        background: '#2a2a2a',
        color: '#fff',
        border: '1px solid #444',
        borderRadius: 6,
        font: '500 13px system-ui',
        padding: '0 6px'
      }
    }, opts.map(([k, l]) => /*#__PURE__*/React.createElement("option", {
      key: k,
      value: k
    }, l))));
  }
  function App() {
    const fixed = window.VH_DEFAULT_TEMPLATE;
    const saved = fixed ? {} : JSON.parse(localStorage.getItem(KEY) || '{}');
    const [s, setS] = React.useState({
      tpl: fixed || 'alpenlicht',
      screen: 'home',
      device: 'desktop',
      accent: '0',
      data: 'normaal',
      house: 'almenruh',
      season: 'zomer',
      lang: 'nl',
      ...saved,
      ...(fixed ? {
        tpl: fixed
      } : {})
    });
    const set = k => v => setS(o => ({
      ...o,
      [k]: v
    }));
    React.useEffect(() => {
      if (!fixed) localStorage.setItem(KEY, JSON.stringify(s));
    }, [s]);
    const house = window.VH_DATA.houses[s.house];
    const [unit, setUnit] = React.useState(null);
    const u = house.units ? unit && house.units.includes(unit) ? unit : house.units[0] : null;
    let theme = s.tpl;
    if (theme === 'hutte' && LIGHT_SCREENS.includes(s.screen)) theme = 'hutte-licht';
    if (theme === 'zomerdal' && s.season === 'winter') theme = 'zomerdal-winter';
    const accentStyle = s.accent === '0' ? {} : {
      '--accent': 'var(--accent-alt-' + s.accent + ')',
      '--on-accent': 'var(--on-accent-alt)',
      '--accent-text': theme === 'hutte' ? 'var(--accent-alt-' + s.accent + ')' : theme === 'hutte-licht' || theme === 'longboard' ? 'var(--text-1)' : 'var(--accent-alt-' + s.accent + ')',
      '--accent-soft': 'color-mix(in oklab, var(--accent-alt-' + s.accent + ') 16%, var(--surface-card))'
    };
    const m = s.device === 'mobile';
    const [vw, setVw] = React.useState(window.innerWidth);
    React.useEffect(() => {
      const f = () => setVw(window.innerWidth);
      window.addEventListener('resize', f);
      return () => window.removeEventListener('resize', f);
    }, []);
    const n = !m && vw < 1100;
    const scroller = React.useRef(null);
    const onNav = sc => {
      set('screen')(sc);
      if (scroller.current) scroller.current.scrollTop = 0;
      window.scrollTo(0, 0);
    };
    const props = {
      m,
      n,
      house,
      lang: s.lang,
      setLang: set('lang'),
      onNav,
      empty: s.data === 'leeg',
      few: s.data === 'leeg',
      unit: u,
      setUnit
    };
    const Screen = {
      home: VHHome,
      boeken: VHBooking,
      omgeving: VHOmgeving,
      gastenmap: VHGastenmap,
      gastomgeving: VHGastomgeving
    }[s.screen];
    const page = /*#__PURE__*/React.createElement("div", {
      "data-template": theme,
      style: {
        ...accentStyle,
        minHeight: '100%'
      }
    }, /*#__PURE__*/React.createElement(Screen, props));
    return /*#__PURE__*/React.createElement("div", {
      style: {
        minHeight: '100vh',
        background: m ? '#d9d9d6' : 'transparent'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 14,
        alignItems: 'center',
        padding: '8px 14px',
        background: '#161616',
        color: '#fff',
        font: '500 13px system-ui'
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        marginRight: 4
      }
    }, "Gastenwebsite"), /*#__PURE__*/React.createElement(Seg, {
      label: "Template",
      opts: TEMPLATES,
      v: s.tpl,
      set: set('tpl')
    }), /*#__PURE__*/React.createElement(Seg, {
      label: "Scherm",
      opts: SCREENS,
      v: s.screen,
      set: onNav
    }), /*#__PURE__*/React.createElement(Seg, {
      label: "Apparaat",
      opts: [['desktop', 'Desktop 1280'], ['mobile', 'Mobiel 390']],
      v: s.device,
      set: set('device')
    }), /*#__PURE__*/React.createElement(Seg, {
      label: "Accent",
      opts: [['0', 'Standaard'], ['1', 'Alt 1'], ['2', 'Alt 2'], ['3', 'Alt 3'], ['4', 'Alt 4']],
      v: s.accent,
      set: set('accent')
    }), /*#__PURE__*/React.createElement(Seg, {
      label: "Huis",
      opts: [['almenruh', 'Chalet Almenruh'], ['trattenbach', 'Trattenbach 21 (3 app.)']],
      v: s.house,
      set: set('house')
    }), /*#__PURE__*/React.createElement(Seg, {
      label: "Data",
      opts: [['normaal', 'Normaal'], ['leeg', 'Lege staten']],
      v: s.data,
      set: set('data')
    }), s.tpl === 'zomerdal' && /*#__PURE__*/React.createElement(Seg, {
      label: "Seizoen",
      opts: [['zomer', 'Zomer'], ['winter', 'Winter']],
      v: s.season,
      set: set('season')
    })), m ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'center',
        padding: '24px 0 40px'
      }
    }, /*#__PURE__*/React.createElement("div", {
      ref: scroller,
      style: {
        width: 390,
        height: 844,
        overflow: 'auto',
        borderRadius: 36,
        boxShadow: '0 0 0 10px #111, 0 30px 60px rgba(0,0,0,.3)',
        background: '#fff'
      }
    }, page)) : page);
  }
  ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/App.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/Booking.jsx
try { (() => {
(() => {
  const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
  const {
    Button,
    Icon,
    Stepper,
    CalendarMonth,
    PriceBlock,
    FormField,
    ErrorMessage
  } = NS;
  const {
    VHContainer: Container,
    vhLabel
  } = window;
  const eur = n => new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(n);
  function Counter({
    label,
    sub,
    value,
    set,
    min = 0
  }) {
    const b = {
      width: 44,
      height: 44,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-btn)',
      border: '1.5px solid var(--border)',
      background: 'var(--surface-card)',
      color: 'var(--text-1)',
      cursor: 'pointer'
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '12px 0',
        borderBottom: '1px solid var(--border)'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column'
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 17
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, sub)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("button", {
      "aria-label": label + ' minder',
      style: {
        ...b,
        opacity: value <= min ? .4 : 1
      },
      onClick: () => set(Math.max(min, value - 1))
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "minus"
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        minWidth: 24,
        textAlign: 'center',
        fontWeight: 700,
        fontSize: 18
      }
    }, value), /*#__PURE__*/React.createElement("button", {
      "aria-label": label + ' meer',
      style: b,
      onClick: () => set(value + 1)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "plus"
    }))));
  }
  function Card({
    children,
    style
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 24,
        background: 'var(--surface-card)',
        border: 'var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        ...style
      }
    }, children);
  }
  function PayMethod({
    id,
    label,
    sub,
    sel,
    set
  }) {
    const on = sel === id;
    return /*#__PURE__*/React.createElement("button", {
      role: "radio",
      "aria-checked": on,
      onClick: () => set(id),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        minHeight: 64,
        padding: '0 16px',
        textAlign: 'left',
        borderRadius: 'var(--radius-md)',
        border: on ? '2px solid var(--accent)' : '1.5px solid var(--border)',
        background: on ? 'var(--accent-soft)' : 'var(--surface-card)',
        color: 'var(--text-1)',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 22,
        height: 22,
        borderRadius: 11,
        border: '2px solid ' + (on ? 'var(--accent)' : 'var(--border-strong)'),
        display: 'grid',
        placeItems: 'center'
      }
    }, on && /*#__PURE__*/React.createElement("span", {
      style: {
        width: 10,
        height: 10,
        borderRadius: 5,
        background: 'var(--accent)'
      }
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        flexDirection: 'column'
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 17
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, sub)));
  }
  function BookingScreen({
    m,
    n,
    house,
    onNav,
    unit
  }) {
    const [step, setStep] = React.useState(0);
    const [range, setRange] = React.useState([14, 21]);
    const [adults, setAdults] = React.useState(2);
    const [kids, setKids] = React.useState(2);
    const [pay, setPay] = React.useState('ideal');
    const [err, setErr] = React.useState(false);
    const nights = range[1] - range[0];
    const guests = adults + kids;
    const lines = [{
      label: nights + ' nachten × ' + eur(165),
      amount: nights * 165
    }, {
      label: 'Schoonmaak',
      amount: 95
    }, {
      label: 'Toeristenbelasting (' + adults + ' × ' + nights + ' × € 2,50)',
      amount: Math.round(adults * nights * 2.5)
    }];
    const total = lines.reduce((s, l) => s + l.amount, 0);
    const pick = d => setRange(r => r[1] && d > r[0] && d - r[0] <= 14 ? [r[0], d] : [d, d + 7]);
    const next = () => setStep(s => Math.min(4, s + 1));
    const stayLine = 'za ' + range[0] + ' feb – za ' + range[1] + ' feb 2026 · ' + guests + ' gasten' + (unit && house.units ? ' · ' + unit : '');
    let body;
    if (step === 0) body = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 26
      }
    }, "Wanneer kom je?"), /*#__PURE__*/React.createElement(CalendarMonth, {
      month: "Februari 2026",
      booked: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
      range: range,
      onSelect: pick
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, "Wisseldag is zaterdag. Minimaal 7 nachten in het hoogseizoen.")), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 26
      }
    }, "Met hoeveel ben je?"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Counter, {
      label: "Volwassenen",
      sub: "18 jaar en ouder",
      value: adults,
      set: setAdults,
      min: 1
    }), /*#__PURE__*/React.createElement(Counter, {
      label: "Kinderen",
      sub: "0 \u2013 17 jaar",
      value: kids,
      set: setKids
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, "Maximaal ", house.guests, " gasten. Huisdieren in overleg.")));
    if (step === 1) body = /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 26
      }
    }, "Klopt dit?"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        fontSize: 17
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "calendar"
    }), stayLine), /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "key-round"
    }), "Aankomst vanaf 16:00, vertrek voor 10:00"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "shield-check"
    }), "Gratis annuleren tot 30 dagen voor aankomst")), /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "info",
      title: "Geen extra kosten later"
    }, "Het totaal rechts is het totaal. Borg \u20AC 300 wordt niet afgeschreven, alleen gereserveerd."));
    if (step === 2) body = /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 26
      }
    }, "Jouw gegevens"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : '1fr 1fr',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(FormField, {
      label: "Voornaam",
      required: true,
      autoComplete: "given-name",
      defaultValue: "Marieke"
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Achternaam",
      required: true,
      autoComplete: "family-name",
      defaultValue: "van Dijk"
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "E-mailadres",
      type: "email",
      required: true,
      hint: "Hier sturen we je bevestiging naartoe.",
      defaultValue: "marieke@voorbeeld.nl"
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Telefoon",
      type: "tel",
      required: true,
      error: err ? 'Vul een telefoonnummer in, bijv. +31 6 12345678' : undefined
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Land",
      as: "select",
      required: true,
      options: ['Nederland', 'België', 'Duitsland', 'Oostenrijk', 'Anders']
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Verwachte aankomsttijd",
      as: "select",
      options: ['16:00 – 18:00', '18:00 – 20:00', 'Na 20:00']
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Bericht aan de eigenaar",
      as: "textarea",
      style: {
        gridColumn: '1 / -1'
      },
      placeholder: "Bijvoorbeeld: we nemen een kinderbedje mee"
    })));
    if (step === 3) body = /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 26
      }
    }, "Betalen"), /*#__PURE__*/React.createElement("div", {
      role: "radiogroup",
      "aria-label": "Betaalmethode",
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(PayMethod, {
      id: "ideal",
      label: "iDEAL",
      sub: "Direct via je eigen bank",
      sel: pay,
      set: setPay
    }), /*#__PURE__*/React.createElement(PayMethod, {
      id: "bancontact",
      label: "Bancontact",
      sub: "Voor Belgische rekeningen",
      sel: pay,
      set: setPay
    }), /*#__PURE__*/React.createElement(PayMethod, {
      id: "card",
      label: "Creditcard",
      sub: "Visa, Mastercard, American Express",
      sel: pay,
      set: setPay
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "lock",
      size: 18
    }), "Veilig betalen via Mollie. Je betaalt nu 30% aanbetaling: ", eur(Math.round(total * .3)), "."));
    if (step === 4) body = /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "success",
      title: "Je boeking is bevestigd"
    }, "Boekingsnummer ALM-2026-0214. Je ontvangt binnen 5 minuten een e-mail."), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 17
      }
    }, stayLine), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap'
      }
    }, /*#__PURE__*/React.createElement(Button, {
      icon: "book-open",
      onClick: () => onNav('gastenmap')
    }, "Naar je gastenmap"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: () => onNav('gastomgeving')
    }, "Mijn boeking")));
    const cta = ['Verder naar overzicht', 'Verder naar gegevens', 'Verder naar betalen', 'Betaal ' + eur(Math.round(total * .3)), null][step];
    const onCta = () => {
      if (step === 2 && !err) {
        setErr(true);
        return;
      }
      setErr(false);
      next();
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        minHeight: '100%',
        background: 'var(--surface-page)',
        paddingBottom: m ? 140 : 80
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        borderBottom: '1px solid var(--border)'
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 64
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => step ? setStep(step - 1) : onNav('home'),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        minHeight: 44,
        background: 'none',
        border: 0,
        color: 'var(--text-1)',
        cursor: 'pointer',
        fontSize: 16,
        fontWeight: 600
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-left"
    }), step ? 'Terug' : house.name), /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "lock",
      size: 16
    }), "Veilig boeken"))), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        paddingTop: m ? 20 : 40
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: m ? 20 : 40
      }
    }, /*#__PURE__*/React.createElement(Stepper, {
      current: step,
      compact: m
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 320px' : 'minmax(0,1fr) 380px',
        gap: 32,
        alignItems: 'start'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20
      }
    }, body, !m && cta && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      size: "lg",
      onClick: onCta,
      iconRight: step < 3 ? 'arrow-right' : 'lock'
    }, cta)), err && step === 2 && /*#__PURE__*/React.createElement(ErrorMessage, {
      title: "Nog 1 veld"
    }, "Vul je telefoonnummer in, dan kan de eigenaar je bereiken bij aankomst. Klik daarna opnieuw op verder.")), !m && /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'sticky',
        top: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: vhLabel
    }, house.name), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, stayLine), /*#__PURE__*/React.createElement(PriceBlock, {
      lines: lines,
      cta: null
    })))), m && step < 4 && /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'sticky',
        bottom: 0,
        marginTop: 24,
        background: 'var(--surface-card)',
        borderTop: '1px solid var(--border)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        lineHeight: 1.25
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, "Totaal incl. alles"), /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 20
      }
    }, eur(total))), /*#__PURE__*/React.createElement(Button, {
      onClick: onCta
    }, step === 3 ? 'Betaal' : 'Verder')));
  }
  window.VHBooking = BookingScreen;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/Booking.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/Chrome.jsx
try { (() => {
(() => {
  const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
  const {
    Button,
    Icon
  } = NS;
  const vhLabel = {
    fontFamily: 'var(--font-label)',
    fontSize: 'var(--fs-label)',
    fontWeight: 'var(--label-weight)',
    textTransform: 'var(--label-transform)',
    letterSpacing: 'var(--label-tracking)',
    color: 'var(--text-2)'
  };
  const I18N = {
    nl: {
      house: 'Het huis',
      avail: 'Beschikbaarheid',
      area: 'Omgeving',
      reviews: 'Reviews',
      book: 'Boek direct',
      price: 'Bekijk prijs',
      allPhotos: 'Alle foto’s',
      more: 'Meer over de omgeving'
    },
    de: {
      house: 'Das Haus',
      avail: 'Verfügbarkeit',
      area: 'Umgebung',
      reviews: 'Bewertungen',
      book: 'Direkt buchen',
      price: 'Preis ansehen',
      allPhotos: 'Alle Fotos',
      more: 'Mehr über die Umgebung'
    },
    en: {
      house: 'The house',
      avail: 'Availability',
      area: 'Area',
      reviews: 'Reviews',
      book: 'Book direct',
      price: 'See price',
      allPhotos: 'All photos',
      more: 'More about the area'
    }
  };
  const t = (lang, k) => (I18N[lang] || I18N.nl)[k];
  function Container({
    m,
    children,
    style
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        maxWidth: 'var(--container)',
        margin: '0 auto',
        padding: m ? '0 var(--gutter-mobile)' : '0 var(--gutter)',
        boxSizing: 'border-box',
        ...style
      }
    }, children);
  }
  function Section({
    m,
    alt,
    id,
    children,
    style
  }) {
    return /*#__PURE__*/React.createElement("section", {
      id: id,
      style: {
        background: alt ? 'var(--surface-alt)' : 'transparent',
        padding: m ? '48px 0' : '88px 0',
        ...style
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m
    }, children));
  }
  function SectionHead({
    m,
    kicker,
    title,
    action,
    children
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: m ? 'flex-start' : 'flex-end',
        justifyContent: 'space-between',
        gap: 16,
        marginBottom: m ? 24 : 40,
        flexDirection: m ? 'column' : 'row'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 680
      }
    }, kicker && /*#__PURE__*/React.createElement("span", {
      style: vhLabel
    }, kicker), /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: m ? 30 : 'var(--fs-h2)'
      }
    }, title), children && /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: m ? 17 : 'var(--fs-lead)',
        color: 'var(--text-2)'
      }
    }, children)), action);
  }
  function SiteHeader({
    m,
    n,
    house,
    lang,
    setLang,
    onNav,
    overlay
  }) {
    const fg = overlay ? '#fff' : 'var(--text-1)';
    return /*#__PURE__*/React.createElement("header", {
      style: {
        position: overlay ? 'absolute' : 'relative',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        borderBottom: overlay ? 0 : '1px solid var(--border)',
        background: overlay ? 'transparent' : 'var(--surface-page)'
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        minHeight: m ? 64 : 80
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => onNav('home'),
      style: {
        background: 'none',
        border: 0,
        padding: 0,
        color: fg,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-display)',
        fontWeight: 'var(--display-weight)',
        letterSpacing: 'var(--display-tracking)',
        fontSize: m ? 20 : 24,
        minHeight: 44
      }
    }, house.name), !m && !n && /*#__PURE__*/React.createElement("nav", {
      style: {
        display: 'flex',
        gap: 28,
        color: fg,
        fontSize: 16,
        fontWeight: 600,
        whiteSpace: 'nowrap'
      }
    }, [['house', 'home'], ['avail', 'home'], ['area', 'omgeving'], ['reviews', 'home']].map(([k, s]) => /*#__PURE__*/React.createElement("a", {
      key: k,
      onClick: () => onNav(s),
      style: {
        color: 'inherit',
        textDecoration: 'none',
        cursor: 'pointer',
        padding: '10px 0'
      }
    }, t(lang, k)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: m ? 4 : 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      role: "group",
      "aria-label": "Taal",
      style: {
        display: 'flex',
        color: fg
      }
    }, ['nl', 'de', 'en'].map(l => /*#__PURE__*/React.createElement("button", {
      key: l,
      onClick: () => setLang(l),
      "aria-pressed": lang === l,
      style: {
        minWidth: 36,
        minHeight: 44,
        background: 'none',
        border: 0,
        color: 'inherit',
        cursor: 'pointer',
        fontSize: 15,
        fontWeight: lang === l ? 700 : 400,
        textDecoration: lang === l ? 'underline' : 'none',
        textUnderlineOffset: 4,
        textTransform: 'uppercase'
      }
    }, l))), (m || n) && /*#__PURE__*/React.createElement("button", {
      "aria-label": "Menu",
      style: {
        width: 44,
        height: 44,
        display: 'grid',
        placeItems: 'center',
        background: 'none',
        border: 0,
        color: fg
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "menu",
      size: 24
    })), !m && /*#__PURE__*/React.createElement(Button, {
      variant: overlay ? 'inverse' : 'primary',
      onClick: () => onNav('boeken'),
      style: {
        whiteSpace: 'nowrap'
      }
    }, t(lang, 'book')))));
  }
  function SiteFooter({
    m,
    house
  }) {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      "aria-hidden": "true",
      style: {
        height: 'var(--deco-band-h)',
        background: 'var(--deco-band)'
      }
    }), /*#__PURE__*/React.createElement("footer", {
      style: {
        background: 'var(--surface-inverse)',
        color: 'var(--on-inverse)',
        padding: m ? '48px 0 120px' : '72px 0 40px'
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : '2fr 1fr 1fr 1fr',
        gap: 32
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-display)',
        fontWeight: 'var(--display-weight)',
        fontSize: 26
      }
    }, house.name), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        opacity: .85
      }
    }, "Almweg 12, 5612 ", house.place, ", Oostenrijk"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        opacity: .85
      }
    }, "+43 664 123 45 67 \xB7 hallo@almenruh.at")), [['Het huis', ['Foto’s', 'Indeling', 'Prijzen', 'Huisregels']], ['Omgeving', ['Skiën', 'Wandelen', 'Agenda', 'Webcam']], ['Gasten', ['Mijn boeking', 'Gastenmap', 'Voorwaarden', 'Privacy']]].map(([h, ls]) => /*#__PURE__*/React.createElement("div", {
      key: h,
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 16
      }
    }, h), ls.map(l => /*#__PURE__*/React.createElement("a", {
      key: l,
      style: {
        color: 'inherit',
        opacity: .85,
        fontSize: 16,
        textDecoration: 'none',
        padding: '4px 0'
      }
    }, l))))), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        marginTop: 48,
        paddingTop: 20,
        borderTop: '1px solid color-mix(in srgb, currentColor 22%, transparent)',
        display: 'flex',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
        fontSize: 16,
        opacity: .8
      }
    }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 ", house.owner), /*#__PURE__*/React.createElement("span", null, "Website door Vakantiehuisplatform (werknaam)"))));
  }
  Object.assign(window, {
    VHContainer: Container,
    VHSection: Section,
    VHSectionHead: SectionHead,
    VHHeader: SiteHeader,
    VHFooter: SiteFooter,
    vhLabel,
    vhT: t
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/Chrome.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/Guest.jsx
try { (() => {
(() => {
  const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
  const {
    Button,
    Icon,
    Photo,
    FormField,
    ErrorMessage,
    PriceBlock
  } = NS;
  const {
    VHContainer: Container,
    vhLabel
  } = window;
  function Block({
    icon,
    title,
    children
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 20,
        background: 'var(--surface-card)',
        border: 'var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)'
      }
    }, /*#__PURE__*/React.createElement("h2", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontSize: 22
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: 'var(--accent-text)',
        display: 'inline-flex'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: icon,
      size: 22
    })), title), children);
  }
  const Row = ({
    k,
    v,
    mono
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: 12,
      fontSize: 17,
      padding: '6px 0'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-2)'
    }
  }, k), /*#__PURE__*/React.createElement("strong", {
    style: {
      fontFamily: mono ? "'IBM Plex Mono',monospace" : undefined,
      textAlign: 'right'
    }
  }, v));
  function GastenmapScreen({
    m,
    house,
    onNav
  }) {
    const [copied, setCopied] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        minHeight: '100%',
        background: 'var(--surface-page)',
        paddingBottom: 48
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        background: 'var(--surface-inverse)',
        color: 'var(--on-inverse)'
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        maxWidth: 720,
        padding: m ? '24px 20px' : '40px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 16,
        opacity: .9
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "cloud-download",
      size: 18
    }), "Offline beschikbaar \xB7 opgeslagen op dit toestel"), /*#__PURE__*/React.createElement("h1", {
      style: {
        fontSize: m ? 32 : 44,
        color: 'inherit'
      }
    }, "Gastenmap"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 17,
        opacity: .9
      }
    }, house.name, " \xB7 za 14 \u2013 za 21 februari"))), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        maxWidth: 720,
        paddingTop: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Block, {
      icon: "map-pin",
      title: "Aankomst"
    }, /*#__PURE__*/React.createElement(Row, {
      k: "Adres",
      v: 'Almweg 12, ' + house.place
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Inchecken",
      v: "vanaf 16:00"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Sleutelkluis",
      v: "links naast de deur"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Code",
      v: "4 7 1 9",
      mono: true
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: "navigation",
      full: m
    }, "Route openen")), /*#__PURE__*/React.createElement(Block, {
      icon: "wifi",
      title: "Wifi"
    }, /*#__PURE__*/React.createElement(Row, {
      k: "Netwerk",
      v: "Almenruh-Gast",
      mono: true
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Wachtwoord",
      v: "kachel-2026",
      mono: true
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: copied ? 'check' : 'copy',
      onClick: () => setCopied(true),
      full: m
    }, copied ? 'Gekopieerd' : 'Kopieer wachtwoord')), /*#__PURE__*/React.createElement(Block, {
      icon: "list-checks",
      title: "Huisregels"
    }, /*#__PURE__*/React.createElement("ul", {
      style: {
        margin: 0,
        paddingLeft: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        fontSize: 17
      }
    }, /*#__PURE__*/React.createElement("li", null, "Skischoenen in de skikelder, niet in huis"), /*#__PURE__*/React.createElement("li", null, "Kachel nooit onbeheerd laten branden"), /*#__PURE__*/React.createElement("li", null, "Rustig na 22:00, de buren wonen er het hele jaar"), /*#__PURE__*/React.createElement("li", null, "Afval scheiden: container bij de garage"), /*#__PURE__*/React.createElement("li", null, "Vertrek voor 10:00, sleutel terug in de kluis"))), /*#__PURE__*/React.createElement(Block, {
      icon: "lightbulb",
      title: "Tips"
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: 17,
        color: 'var(--text-2)'
      }
    }, "Brood bestellen bij Bakkerei Huber kan tot 18:00 via WhatsApp. De eerste gondel gaat om 8:30."), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      iconRight: "arrow-right",
      onClick: () => onNav('omgeving')
    }, "Alle tips en afstanden")), /*#__PURE__*/React.createElement(Block, {
      icon: "phone",
      title: "Hulp nodig"
    }, /*#__PURE__*/React.createElement(Row, {
      k: "Anna (eigenaar)",
      v: "+43 664 123 45 67"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Noodnummer",
      v: "112"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Bergredding",
      v: "140"
    }))));
  }
  function Tabs({
    tabs,
    cur,
    set
  }) {
    return /*#__PURE__*/React.createElement("div", {
      role: "tablist",
      style: {
        display: 'flex',
        gap: 4,
        borderBottom: '1px solid var(--border)',
        overflowX: 'auto'
      }
    }, tabs.map(([k, l]) => /*#__PURE__*/React.createElement("button", {
      key: k,
      role: "tab",
      "aria-selected": cur === k,
      onClick: () => set(k),
      style: {
        minHeight: 48,
        padding: '0 16px',
        background: 'none',
        border: 0,
        borderBottom: '3px solid ' + (cur === k ? 'var(--accent)' : 'transparent'),
        color: cur === k ? 'var(--text-1)' : 'var(--text-2)',
        fontWeight: cur === k ? 700 : 500,
        fontSize: 16,
        cursor: 'pointer',
        whiteSpace: 'nowrap'
      }
    }, l)));
  }
  function Stars({
    v,
    set
  }) {
    return /*#__PURE__*/React.createElement("div", {
      role: "radiogroup",
      "aria-label": "Cijfer",
      style: {
        display: 'flex',
        gap: 6,
        flexWrap: 'wrap'
      }
    }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => /*#__PURE__*/React.createElement("button", {
      key: n,
      role: "radio",
      "aria-checked": v === n,
      onClick: () => set(n),
      style: {
        width: 44,
        height: 44,
        borderRadius: 'var(--radius-sm)',
        border: '1.5px solid ' + (n <= v ? 'var(--accent)' : 'var(--border)'),
        background: n <= v ? 'var(--accent)' : 'var(--surface-card)',
        color: n <= v ? 'var(--on-accent)' : 'var(--text-1)',
        fontWeight: 700,
        cursor: 'pointer'
      }
    }, n)));
  }
  function GastomgevingScreen({
    m,
    house,
    onNav,
    unit
  }) {
    const [tab, setTab] = React.useState('boeking');
    const [msgs, setMsgs] = React.useState([{
      me: false,
      t: 'Welkom! De kachel staat klaar en er ligt hout in de schuur. Laat gerust weten hoe laat jullie aankomen.',
      at: 'Anna · 12 feb 09:14'
    }, {
      me: true,
      t: 'Dank je! We verwachten rond 17:00 aan te komen.',
      at: 'Jij · 12 feb 10:02'
    }]);
    const [draft, setDraft] = React.useState('');
    const [score, setScore] = React.useState(9);
    const [sent, setSent] = React.useState(false);
    const card = {
      padding: 24,
      background: 'var(--surface-card)',
      border: 'var(--border-card)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-card)',
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        minHeight: '100%',
        background: 'var(--surface-page)',
        paddingBottom: 48
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        borderBottom: '1px solid var(--border)'
      }
    }, /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 64
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => onNav('home'),
      style: {
        background: 'none',
        border: 0,
        padding: 0,
        minHeight: 44,
        fontFamily: 'var(--font-display)',
        fontWeight: 'var(--display-weight)',
        fontSize: 20,
        color: 'var(--text-1)',
        cursor: 'pointer'
      }
    }, house.name), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, "Marieke van Dijk"))), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        maxWidth: 880,
        paddingTop: m ? 24 : 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 24
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        fontSize: m ? 30 : 40
      }
    }, "Mijn boeking"), /*#__PURE__*/React.createElement(Tabs, {
      tabs: [['boeking', 'Boeking'], ['berichten', 'Berichten (2)'], ['review', 'Review']],
      cur: tab,
      set: setTab
    }), tab === 'boeking' && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : '1fr 1fr',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: card
    }, /*#__PURE__*/React.createElement("span", {
      style: vhLabel
    }, "Verblijf"), /*#__PURE__*/React.createElement(Row, {
      k: "Boekingsnummer",
      v: "ALM-2026-0214",
      mono: true
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Aankomst",
      v: "za 14 feb, 16:00"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Vertrek",
      v: "za 21 feb, 10:00"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Gasten",
      v: "2 volw., 2 kind."
    }), house.units && /*#__PURE__*/React.createElement(Row, {
      k: "Appartement",
      v: unit
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: "book-open",
      onClick: () => onNav('gastenmap')
    }, "Gastenmap")), /*#__PURE__*/React.createElement("div", {
      style: card
    }, /*#__PURE__*/React.createElement("span", {
      style: vhLabel
    }, "Betaalstatus"), /*#__PURE__*/React.createElement(Row, {
      k: "Aanbetaling (30%)",
      v: /*#__PURE__*/React.createElement("span", {
        style: {
          color: 'var(--success)',
          display: 'inline-flex',
          gap: 6,
          alignItems: 'center'
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "circle-check",
        size: 18
      }), "\u20AC 396 betaald")
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Restbedrag",
      v: "\u20AC 924"
    }), /*#__PURE__*/React.createElement(Row, {
      k: "Uiterlijk",
      v: "15 januari 2026"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 8,
        borderRadius: 4,
        background: 'var(--surface-sunken)',
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: '30%',
        height: '100%',
        background: 'var(--accent)'
      }
    })), /*#__PURE__*/React.createElement(Button, {
      icon: "credit-card"
    }, "Restbedrag betalen"))), tab === 'berichten' && /*#__PURE__*/React.createElement("div", {
      style: card
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }
    }, msgs.map((x, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        alignSelf: x.me ? 'flex-end' : 'flex-start',
        maxWidth: '80%',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        alignItems: x.me ? 'flex-end' : 'flex-start'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '12px 16px',
        borderRadius: 'var(--radius-md)',
        background: x.me ? 'var(--accent)' : 'var(--surface-sunken)',
        color: x.me ? 'var(--on-accent)' : 'var(--text-1)',
        fontSize: 17
      }
    }, x.t), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 14,
        color: 'var(--text-2)'
      }
    }, x.at)))), /*#__PURE__*/React.createElement("form", {
      onSubmit: e => {
        e.preventDefault();
        if (!draft.trim()) return;
        setMsgs([...msgs, {
          me: true,
          t: draft,
          at: 'Jij · nu'
        }]);
        setDraft('');
      },
      style: {
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end',
        paddingTop: 12,
        borderTop: '1px solid var(--border)'
      }
    }, /*#__PURE__*/React.createElement(FormField, {
      label: "Bericht",
      optionalLabel: null,
      value: draft,
      onChange: e => setDraft(e.target.value),
      style: {
        flex: 1
      },
      placeholder: "Typ je bericht aan Anna"
    }), /*#__PURE__*/React.createElement(Button, {
      type: "submit",
      icon: "send"
    }, "Stuur"))), tab === 'review' && /*#__PURE__*/React.createElement("div", {
      style: card
    }, sent ? /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "success",
      title: "Bedankt voor je review"
    }, "Hij verschijnt binnen een dag op de site, met jouw voornaam en woonplaats.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 24
      }
    }, "Hoe was je verblijf?"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, "Beschikbaar na vertrek. Je review komt op deze site met bron \u201CEigen gasten\u201D."), /*#__PURE__*/React.createElement(Stars, {
      v: score,
      set: setScore
    }), /*#__PURE__*/React.createElement(FormField, {
      label: "Je review",
      as: "textarea",
      required: true,
      placeholder: "Wat moeten volgende gasten weten?"
    }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      onClick: () => setSent(true)
    }, "Review plaatsen"))))));
  }
  Object.assign(window, {
    VHGastenmap: GastenmapScreen,
    VHGastomgeving: GastomgevingScreen
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/Guest.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/Home.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(() => {
  const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
  const {
    Button,
    Icon,
    Photo,
    FeaturePill,
    ReviewScoreBadge,
    ReviewCard,
    SearchBar,
    CalendarMonth,
    PriceBlock,
    NearbyPlace,
    WeatherCard,
    WebcamCard,
    NewsletterBlock,
    ErrorMessage,
    StickyBookBar
  } = NS;
  const {
    VHSection: Section,
    VHSectionHead: SectionHead,
    VHContainer: Container,
    VHHeader,
    VHFooter,
    vhLabel,
    vhT: t
  } = window;
  function Hero({
    m,
    n,
    house,
    lang,
    setLang,
    empty,
    onNav,
    unit,
    setUnit
  }) {
    const score = empty ? /*#__PURE__*/React.createElement(ReviewScoreBadge, {
      variant: "onPhoto",
      count: 0
    }) : /*#__PURE__*/React.createElement(ReviewScoreBadge, {
      variant: "onPhoto",
      score: 9.4,
      count: 128,
      source: "Google"
    });
    return /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'relative'
      }
    }, /*#__PURE__*/React.createElement(Photo, {
      ratio: m ? '390/440' : '1280/620',
      radius: "0",
      label: "Hoofdfoto van de eigenaar",
      scrim: true,
      alt: house.name + ' in de winter'
    }, /*#__PURE__*/React.createElement(VHHeader, {
      m: m,
      n: n,
      house: house,
      lang: lang,
      setLang: setLang,
      onNav: onNav,
      overlay: true
    }), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: m ? 28 : 120,
        display: 'flex',
        flexDirection: 'column',
        gap: m ? 12 : 16,
        color: '#fff'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...vhLabel,
        color: '#fff'
      }
    }, house.place, " \xB7 ", house.region, " \xB7 ", house.alt), /*#__PURE__*/React.createElement("h1", {
      style: {
        fontSize: m ? 40 : 'var(--fs-display)',
        lineHeight: 'var(--lh-tight)',
        color: '#fff'
      }
    }, house.name), /*#__PURE__*/React.createElement("div", null, score))), /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        position: 'relative',
        marginTop: m ? -8 : -48,
        zIndex: 2
      }
    }, /*#__PURE__*/React.createElement(SearchBar, {
      layout: m ? 'stacked' : 'bar',
      units: house.units,
      unit: unit,
      onField: f => f === 'unit' && house.units && setUnit(house.units[(house.units.indexOf(unit) + 1) % house.units.length]),
      ctaLabel: t(lang, 'price'),
      onSubmit: () => onNav('boeken'),
      style: m ? {
        marginTop: 16
      } : null
    })));
  }
  function Benefits({
    m
  }) {
    const items = [['badge-check', 'Direct bij de eigenaar', 'Zonder platformkosten, met persoonlijk contact voor en tijdens je verblijf.'], ['cable-car', '600 meter van de gondel', 'In de winter ski je via de blauwe piste bijna tot aan de deur.'], ['flame', 'Kachel, sauna en plek voor 8', 'Vier slaapkamers, drie badkamers en een tuin met uitzicht op de Almkogel.']];
    return /*#__PURE__*/React.createElement(Container, {
      m: m,
      style: {
        paddingTop: m ? 40 : 72
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)',
        gap: m ? 20 : 40
      }
    }, items.map(([ic, h, p]) => /*#__PURE__*/React.createElement("div", {
      key: h,
      style: {
        display: 'flex',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 48,
        height: 48,
        flex: 'none',
        display: 'grid',
        placeItems: 'center',
        borderRadius: 'var(--radius-md)',
        background: 'var(--accent-soft)',
        color: 'var(--accent-text)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: ic,
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("h3", {
      style: {
        fontSize: 20
      }
    }, h), /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, p))))));
  }
  function House({
    m,
    house,
    lang,
    few
  }) {
    const n = few ? 8 : house.photos;
    return /*#__PURE__*/React.createElement(Section, {
      m: m,
      id: "huis"
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: t(lang, 'house'),
      title: "Ruim chalet aan de rand van het dorp",
      action: !m && /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: "images"
      }, t(lang, 'allPhotos'), " (", n, ")")
    }, "Vrijstaand houten chalet uit 2014, met open keuken, houtkachel en een sauna onder het dak. \u2019s Ochtends zon op het terras, \u2019s avonds uitzicht op de verlichte piste."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr 1fr' : '2fr 1fr 1fr',
        gridTemplateRows: m ? 'auto' : '220px 220px',
        gap: m ? 8 : 12
      }
    }, /*#__PURE__*/React.createElement(Photo, {
      ratio: m ? '4/3' : undefined,
      label: "Woonkamer",
      style: {
        gridColumn: m ? '1 / -1' : undefined,
        gridRow: m ? undefined : '1 / 3',
        height: m ? undefined : '100%',
        aspectRatio: m ? '4/3' : 'auto'
      }
    }), ['Keuken', 'Slaapkamer', 'Sauna', 'Terras'].map(l => /*#__PURE__*/React.createElement(Photo, {
      key: l,
      label: l,
      style: {
        aspectRatio: m ? '1/1' : 'auto',
        height: m ? undefined : '100%'
      }
    }))), m && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 12
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      full: true,
      icon: "images"
    }, t(lang, 'allPhotos'), " (", n, ")")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 24
      }
    }, /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "users"
    }, house.guests, " gasten"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "bed-double"
    }, "4 slaapkamers"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "bath"
    }, "3 badkamers"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "flame"
    }, "Houtkachel"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "heater"
    }, "Sauna"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "wifi"
    }, "Wifi"), /*#__PURE__*/React.createElement(FeaturePill, {
      icon: "car"
    }, "2 parkeerplekken")));
  }
  function Availability({
    m,
    n,
    house,
    lang,
    empty,
    onNav,
    unit,
    setUnit
  }) {
    const booked = empty ? Array.from({
      length: 28
    }, (_, i) => i + 1) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    return /*#__PURE__*/React.createElement(Section, {
      m: m,
      alt: true,
      id: "beschikbaarheid"
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: t(lang, 'avail'),
      title: "Kies je week"
    }), house.units && /*#__PURE__*/React.createElement("div", {
      role: "radiogroup",
      "aria-label": "Appartement",
      style: {
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
        marginBottom: 24
      }
    }, house.units.map(u => /*#__PURE__*/React.createElement("button", {
      key: u,
      role: "radio",
      "aria-checked": u === unit,
      onClick: () => setUnit(u),
      style: {
        minHeight: 44,
        padding: '0 16px',
        borderRadius: 'var(--radius-btn)',
        border: '1.5px solid ' + (u === unit ? 'var(--accent)' : 'var(--border)'),
        background: u === unit ? 'var(--accent)' : 'var(--surface-card)',
        color: u === unit ? 'var(--on-accent)' : 'var(--text-1)',
        fontWeight: 600,
        cursor: 'pointer'
      }
    }, u))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : n ? 'minmax(0,1fr) 340px' : 'minmax(0,1fr) minmax(0,1fr) 360px',
        gap: m ? 24 : 32,
        alignItems: 'start'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(CalendarMonth, {
      month: "Februari 2026",
      booked: booked,
      range: empty ? undefined : [14, 21]
    }), empty && /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "info",
      title: "Februari is volgeboekt"
    }, "De eerstvolgende vrije week begint op zaterdag 7 maart.")), !m && !n && /*#__PURE__*/React.createElement(CalendarMonth, {
      month: "Maart 2026",
      days: 31,
      startOffset: 6,
      booked: [1, 2, 3, 4, 5, 6]
    }), /*#__PURE__*/React.createElement(PriceBlock, {
      from: house.from,
      cta: t(lang, 'book'),
      onCta: () => onNav('boeken')
    })));
  }
  function Reviews({
    m,
    empty
  }) {
    const R = window.VH_DATA.reviews;
    return /*#__PURE__*/React.createElement(Section, {
      m: m,
      id: "reviews"
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: "Reviews",
      title: "Wat gasten zeggen",
      action: !empty && /*#__PURE__*/React.createElement(ReviewScoreBadge, {
        score: 9.4,
        count: 128,
        source: "Google"
      })
    }), empty ? /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "info",
      title: "Nog geen reviews"
    }, "Dit huis is nieuw op de site. Na hun verblijf vragen we gasten om een review; die verschijnen hier, met bron.") : /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)',
        gap: 16
      }
    }, R.map(r => /*#__PURE__*/React.createElement(ReviewCard, _extends({
      key: r.name
    }, r)))));
  }
  function Area({
    m,
    lang,
    empty,
    onNav
  }) {
    const P = window.VH_DATA.places.slice(0, 4);
    return /*#__PURE__*/React.createElement(Section, {
      m: m,
      alt: true,
      id: "omgeving"
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: t(lang, 'area'),
      title: "Alles op loopafstand",
      action: !m && /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        iconRight: "arrow-right",
        onClick: () => onNav('omgeving')
      }, t(lang, 'more'))
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : '1.2fr 1fr',
        gap: m ? 24 : 40
      }
    }, /*#__PURE__*/React.createElement("div", null, P.map((p, i) => /*#__PURE__*/React.createElement(NearbyPlace, _extends({
      key: p.name
    }, p, {
      style: i === P.length - 1 ? {
        borderBottom: 0
      } : null
    })))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20
      }
    }, /*#__PURE__*/React.createElement(WeatherCard, {
      empty: empty
    }), /*#__PURE__*/React.createElement(WebcamCard, {
      empty: empty
    }))), m && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 20
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      full: true,
      iconRight: "arrow-right",
      onClick: () => onNav('omgeving')
    }, t(lang, 'more'))));
  }
  function Agenda({
    m
  }) {
    return /*#__PURE__*/React.createElement(Section, {
      m: m
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: "Agenda",
      title: "Deze winter in Sankt Almen"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)',
        gap: 16
      }
    }, window.VH_DATA.events.map(e => /*#__PURE__*/React.createElement("div", {
      key: e.title,
      style: {
        display: 'flex',
        gap: 16,
        padding: 20,
        background: 'var(--surface-card)',
        border: 'var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 56,
        flex: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px 0',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--accent)',
        color: 'var(--on-accent)'
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontFamily: 'var(--font-display)',
        fontSize: 24,
        lineHeight: 1
      }
    }, e.d), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 14
      }
    }, e.m)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 17
      }
    }, e.title), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, e.where))))));
  }
  function Owner({
    m,
    house
  }) {
    return /*#__PURE__*/React.createElement(Section, {
      m: m,
      alt: true
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: m ? 20 : 40,
        alignItems: m ? 'flex-start' : 'center',
        flexDirection: m ? 'column' : 'row',
        maxWidth: 880
      }
    }, /*#__PURE__*/React.createElement(Photo, {
      ratio: "1/1",
      radius: "50%",
      label: "Eigenaar",
      style: {
        width: m ? 120 : 180,
        flex: 'none'
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: vhLabel
    }, "Over de eigenaar \xB7 optioneel blok"), /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: m ? 28 : 32
      }
    }, "Hoi, wij zijn Anna en Mark"), /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: 17,
        color: 'var(--text-2)'
      }
    }, "We kwamen hier twintig jaar lang op vakantie en kochten het chalet in 2019. Je boekt direct bij ons; vragen stel je via WhatsApp en we antwoorden meestal binnen een uur."))));
  }
  function HomeScreen(p) {
    const {
      m,
      house
    } = p;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        paddingBottom: 0
      }
    }, /*#__PURE__*/React.createElement(Hero, p), /*#__PURE__*/React.createElement(Benefits, {
      m: m
    }), /*#__PURE__*/React.createElement(House, p), /*#__PURE__*/React.createElement(Availability, p), /*#__PURE__*/React.createElement(Reviews, p), /*#__PURE__*/React.createElement(Area, p), /*#__PURE__*/React.createElement(Agenda, {
      m: m
    }), /*#__PURE__*/React.createElement(Owner, {
      m: m,
      house: house
    }), /*#__PURE__*/React.createElement(Section, {
      m: m
    }, /*#__PURE__*/React.createElement(NewsletterBlock, null)), /*#__PURE__*/React.createElement(VHFooter, {
      m: m,
      house: house
    }), m && /*#__PURE__*/React.createElement(StickyBookBar, {
      position: "sticky",
      from: house.from,
      score: p.empty ? undefined : 9.4,
      count: 128,
      cta: t(p.lang, 'price'),
      onCta: () => p.onNav('boeken')
    }));
  }
  window.VHHome = HomeScreen;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/Home.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/Omgeving.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(() => {
  const NS = window.VakantiehuisplatformDesignSystem_2f09bb;
  const {
    Button,
    Icon,
    Photo,
    NearbyPlace,
    WeatherCard,
    WebcamCard,
    ErrorMessage,
    StickyBookBar
  } = NS;
  const {
    VHSection: Section,
    VHSectionHead: SectionHead,
    VHContainer: Container,
    VHHeader,
    VHFooter,
    vhLabel
  } = window;
  const CATS = ['Alles', 'Skiën', 'Eten', 'Boodschappen', 'Kinderen'];
  function Chip({
    on,
    children,
    onClick
  }) {
    return /*#__PURE__*/React.createElement("button", {
      "aria-pressed": on,
      onClick: onClick,
      style: {
        minHeight: 44,
        padding: '0 16px',
        borderRadius: 'var(--radius-pill)',
        border: '1.5px solid ' + (on ? 'var(--text-1)' : 'var(--border)'),
        background: on ? 'var(--text-1)' : 'var(--surface-card)',
        color: on ? 'var(--surface-page)' : 'var(--text-1)',
        fontSize: 16,
        fontWeight: 600,
        cursor: 'pointer',
        whiteSpace: 'nowrap'
      }
    }, children);
  }
  function OmgevingScreen({
    m,
    n,
    house,
    lang,
    setLang,
    onNav,
    empty
  }) {
    const [cat, setCat] = React.useState('Alles');
    const P = window.VH_DATA.places.filter(p => cat === 'Alles' || p.cat === cat);
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(VHHeader, {
      m: m,
      n: n,
      house: house,
      lang: lang,
      setLang: setLang,
      onNav: onNav
    }), /*#__PURE__*/React.createElement(Section, {
      m: m,
      style: {
        paddingBottom: 0
      }
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: "Omgeving, agenda en weer",
      title: 'Rond ' + house.name
    }, "Afstanden gemeten vanaf de voordeur. Tips van Anna en Mark staan erbij.")), /*#__PURE__*/React.createElement(Container, {
      m: m
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : 'minmax(0,1.3fr) minmax(0,1fr)',
        gap: m ? 24 : 40,
        alignItems: 'start'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20
      }
    }, /*#__PURE__*/React.createElement(Photo, {
      ratio: m ? '4/3' : '16/10',
      label: "Kaart (statisch beeld, tik voor interactieve kaart)"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 8,
        overflowX: 'auto',
        paddingBottom: 4
      }
    }, CATS.map(c => /*#__PURE__*/React.createElement(Chip, {
      key: c,
      on: cat === c,
      onClick: () => setCat(c)
    }, c))), /*#__PURE__*/React.createElement("div", null, P.map((p, i) => /*#__PURE__*/React.createElement(NearbyPlace, _extends({
      key: p.name
    }, p, {
      style: i === P.length - 1 ? {
        borderBottom: 0
      } : null
    }))))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20
      }
    }, /*#__PURE__*/React.createElement(WeatherCard, {
      empty: empty
    }), /*#__PURE__*/React.createElement(WebcamCard, {
      empty: empty
    }), empty && /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "info",
      title: "Live data tijdelijk niet beschikbaar"
    }, "Weer en webcam komen van externe bronnen. De rest van de pagina werkt gewoon.")))), /*#__PURE__*/React.createElement(Section, {
      m: m
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: "Agenda",
      title: "Wat is er te doen"
    }), empty ? /*#__PURE__*/React.createElement(ErrorMessage, {
      variant: "info",
      title: "Geen evenementen deze maand"
    }, "De eigenaar heeft nog niets toegevoegd. Kijk ook op de site van het toeristenbureau.") : /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column'
      }
    }, window.VH_DATA.events.map(e => /*#__PURE__*/React.createElement("div", {
      key: e.title,
      style: {
        display: 'flex',
        gap: 20,
        alignItems: 'center',
        padding: '16px 0',
        borderBottom: '1px solid var(--border)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...vhLabel,
        width: 72,
        flex: 'none',
        color: 'var(--accent-text)',
        fontSize: 16
      }
    }, e.d, " ", e.m), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        fontSize: 17
      }
    }, e.title), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, e.where)), !m && /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right"
    }))))), /*#__PURE__*/React.createElement(Section, {
      m: m,
      alt: true
    }, /*#__PURE__*/React.createElement(SectionHead, {
      m: m,
      kicker: "Tips van de eigenaar",
      title: "Wat wij zelf doen"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: m ? '1fr' : 'repeat(3,1fr)',
        gap: 16
      }
    }, [['Ochtend op de Almkogel', 'Neem de eerste gondel om 8:30. Tot 10 uur heb je de rode piste bijna voor jezelf.'], ['Brood bestellen', 'Bakkerei Huber bezorgt om 7:00 aan de deur. Bestellen kan tot 18:00 via WhatsApp.'], ['Regendag', 'Het Tauern Spa in Kaprun is 25 minuten rijden. Kinderen tot 6 jaar gratis.']].map(([h, p]) => /*#__PURE__*/React.createElement("div", {
      key: h,
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: 24,
        background: 'var(--surface-card)',
        border: 'var(--border-card)',
        borderRadius: 'var(--radius-lg)'
      }
    }, /*#__PURE__*/React.createElement("h3", {
      style: {
        fontSize: 20
      }
    }, h), /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: 16,
        color: 'var(--text-2)'
      }
    }, p))))), /*#__PURE__*/React.createElement(VHFooter, {
      m: m,
      house: house
    }), m && /*#__PURE__*/React.createElement(StickyBookBar, {
      position: "sticky",
      from: house.from,
      score: empty ? undefined : 9.4,
      count: 128,
      onCta: () => onNav('boeken')
    }));
  }
  window.VHOmgeving = OmgevingScreen;
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/Omgeving.jsx", error: String((e && e.message) || e) }); }

// ui_kits/gastenwebsite/data.js
try { (() => {
window.VH_DATA = {
  houses: {
    almenruh: {
      name: 'Chalet Almenruh',
      place: 'Sankt Almen',
      region: 'Salzburgerland',
      alt: '1.120 m',
      guests: 8,
      from: 145,
      photos: 24,
      units: null,
      owner: 'Anna en Mark de Vries'
    },
    trattenbach: {
      name: 'Trattenbach 21',
      place: 'Wald im Pinzgau',
      region: 'Salzburgerland',
      alt: '885 m',
      guests: 6,
      from: 118,
      photos: 18,
      units: ['Appartement Gipfel', 'Appartement Wiese', 'Appartement Bach'],
      owner: 'Familie Rainer'
    }
  },
  reviews: [{
    name: 'Marieke van Dijk',
    origin: 'Utrecht',
    date: 'januari 2026',
    score: 10,
    source: 'Google',
    stay: 'Gezin met 2 kinderen',
    text: 'Het huis is nog mooier dan op de foto’s. Bakker om de hoek, gondel op acht minuten lopen en ’s avonds de kachel aan. We komen terug.'
  }, {
    name: 'Jonas Weber',
    origin: 'München',
    date: 'februari 2026',
    score: 9,
    source: 'Booking',
    stay: 'Skiweek',
    text: 'Ruhige Lage, perfekte Küche und in wenigen Minuten am Lift. Die Gastgeber haben uns sogar Brötchen bestellt.'
  }, {
    name: 'Sophie Laurent',
    origin: 'Gent',
    date: 'augustus 2025',
    score: 9.4,
    source: 'Airbnb',
    stay: 'Zomer, 2 stellen',
    text: 'Fijne tuin met uitzicht op de Almkogel. Anna gaf ons drie wandelingen die we zonder haar nooit hadden gevonden.'
  }],
  places: [{
    icon: 'cable-car',
    name: 'Gondel Almkogel',
    category: 'Skilift en wandelstart',
    distance: '600 m',
    time: '8 min',
    mode: 'walk',
    cat: 'Skiën'
  }, {
    icon: 'croissant',
    name: 'Bakkerei Huber',
    category: 'Bakker',
    distance: '350 m',
    time: '5 min',
    mode: 'walk',
    tip: 'open vanaf 6:30',
    cat: 'Eten'
  }, {
    icon: 'shopping-basket',
    name: 'Spar Sankt Almen',
    category: 'Supermarkt',
    distance: '900 m',
    time: '12 min',
    mode: 'walk',
    cat: 'Boodschappen'
  }, {
    icon: 'utensils',
    name: 'Gasthof Zur Linde',
    category: 'Restaurant',
    distance: '1,1 km',
    time: '14 min',
    mode: 'walk',
    tip: 'reserveer op zaterdag',
    cat: 'Eten'
  }, {
    icon: 'waves',
    name: 'Badesee Almen',
    category: 'Zwemmeer',
    distance: '4,2 km',
    time: '7 min',
    mode: 'car',
    cat: 'Kinderen'
  }, {
    icon: 'snowflake',
    name: 'Skischule Almen',
    category: 'Skiles voor kinderen',
    distance: '650 m',
    time: '9 min',
    mode: 'walk',
    cat: 'Skiën'
  }],
  events: [{
    d: '14',
    m: 'feb',
    title: 'Fakkeltocht naar de Almhütte',
    where: 'Start bij de gondel · gratis'
  }, {
    d: '22',
    m: 'feb',
    title: 'Nachtskiën op de Almkogel',
    where: 'Piste 4 · 18:00–21:30'
  }, {
    d: '07',
    m: 'mrt',
    title: 'Bauernmarkt',
    where: 'Dorpsplein · 9:00–13:00'
  }]
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/gastenwebsite/data.js", error: String((e && e.message) || e) }); }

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
