'use strict'; /**
 * Inline stroke icons, 24x24, drawn in currentColor.
 *
 * Inline rather than an icon font or sprite file: no extra request, no FOUC,
 * and each one inherits the colour of whatever it sits in, so a tile turning
 * red takes its icon with it. The markup below is a fixed constant in this
 * file — no caller-supplied string ever reaches innerHTML.
 */
 var RX_ICONS = (function ()  {
   var P =  {
     // ── navigation / tabs ────────────────────────────────────────────────── eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', crosshair: '<circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>', zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', shirt: '<path d="M15 3l5 2.5-1.5 4L16 9v11H8V9l-2.5.5L4 5.5 9 3a3 3 0 006 0z"/>',  // ── features ─────────────────────────────────────────────────────────── pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/>', radar: '<path d="M12 12L7.5 7.5"/><path d="M19.07 4.93a10 10 0 11-14.14 0"/><path d="M16.24 7.76a6 6 0 11-8.48 0"/><circle cx="12" cy="12" r="1"/>', palette: '<path d="M12 3a9 9 0 000 18c1 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.5-1.1-.3-.3-.5-.6-.5-1 0-.8.7-1.4 1.5-1.4H16a5 5 0 005-5c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="16" cy="9.5" r="1"/>', scan: '<path d="M3 8V5a2 2 0 012-2h3M16 3h3a2 2 0 012 2v3M21 16v3a2 2 0 01-2 2h-3M8 21H5a2 2 0 01-2-2v-3"/><circle cx="12" cy="12" r="3"/>', skull: '<path d="M12 3a8 8 0 00-5 14.2V20h10v-2.8A8 8 0 0012 3z"/><circle cx="9.5" cy="12" r="1.3"/><circle cx="14.5" cy="12" r="1.3"/>', magnet: '<path d="M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4z"/><path d="M6 8h4M14 8h4"/>', heart: '<path d="M19.5 5.5a4.5 4.5 0 00-6.4 0L12 6.6l-1.1-1.1a4.5 4.5 0 10-6.4 6.4L12 19.5l7.5-7.6a4.5 4.5 0 000-6.4z"/>', sword: '<path d="M20 4l-9 9M20 4v5M20 4h-5"/><path d="M11 13l-2.5 2.5M8.5 15.5L4 20M8.5 15.5l-2-2L11 9"/>', rocket: '<path d="M12 2s4 2.5 4 8c0 3-1.5 5.5-4 8-2.5-2.5-4-5-4-8 0-5.5 4-8 4-8z"/><path d="M8.5 14L5 17l1 3 3-1M15.5 14l3.5 3-1 3-3-1"/><circle cx="12" cy="9" r="1.5"/>', ghost: '<path d="M5 20V10a7 7 0 0114 0v10l-2.3-2-2.4 2-2.3-2-2.3 2L7.3 18z"/><circle cx="9.5" cy="10" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/>', wind: '<path d="M3 8h9a2.5 2.5 0 10-2.5-2.5"/><path d="M3 12h13a3 3 0 11-3 3"/><path d="M3 16h7a2 2 0 11-2 2"/>', rotate: '<path d="M21 5v5h-5"/><path d="M19.4 14a8 8 0 11-1.6-7.6L21 10"/>', box: '<path d="M20 16V8l-8-4.5L4 8v8l8 4.5z"/><path d="M4 8l8 4.5L20 8M12 12.5V21"/>', medkit: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7"/><path d="M12 11v5M9.5 13.5h5"/>', snowflake: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 5.3L12 7.2l2.5-1.9M14.5 18.7L12 16.8l-2.5 1.9"/><path d="M5.6 12.2l-.6-2.8 2.8-.6M18.4 11.8l.6 2.8-2.8.6M18.4 12.2l.6-2.8-2.8-.6M5.6 11.8l-.6 2.8 2.8.6"/>', // Wall Hack / Jump Drop / God Mode (added 2026-11-12) wall: '<path d="M3 5h18v14H3z"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19"/>', climb: '<path d="M12 20V5"/><path d="M6 11l6-6 6 6"/>', shield: '<path d="M12 3l7 3v5c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6l7-3z"/>', car: '<path d="M5 16H3.5v-4l2-5h13l2 5v4H19"/><path d="M5.5 12h13"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M9.5 16.5h5"/>', stairs: '<path d="M3 20h4v-4h4v-4h4V8h4V4"/><path d="M3 20h18V4"/>',  // ── skin tab ─────────────────────────────────────────────────────────── check: '<path d="M21 11v1a9 9 0 11-5.3-8.2"/><path d="M21.5 5L12 14.5l-2.7-2.7"/>', award: '<circle cx="12" cy="9" r="6"/><path d="M8.6 14L7 22l5-2.8L17 22l-1.6-8"/>', text: '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>',  // ── buttons ──────────────────────────────────────────────────────────── download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>', logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>', key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M14.5 8.5l2 2"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>',
  };  /** Returns an <svg> element, or null when the name is unknown. */
 function make(name,
  cls)  {
     var inner = P[name]; if (!inner) return null; var svg = document.createElementNS('http://www.w3.org/2000/svg',
    'svg'); svg.setAttribute('viewBox',
    '0 0 24 24'); svg.setAttribute('fill',
    'none'); svg.setAttribute('stroke',
    'currentColor'); svg.setAttribute('stroke-width',
    '1.8'); svg.setAttribute('stroke-linecap',
    'round'); svg.setAttribute('stroke-linejoin',
    'round'); svg.setAttribute('aria-hidden',
    'true'); svg.setAttribute('class',
    cls || 'ico'); svg.innerHTML = inner; return svg;
  }    return  {
    make: make,
    has: function (n)  {
      return !!P[n];
    }
  };
})();