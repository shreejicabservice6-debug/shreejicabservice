/* ==========================================================================
   Shreeji Cab Service — Interactive Engine
   - Scroll progress bar & navbar glass transition
   - Scroll-reveal animations (IntersectionObserver + stagger delays)
   - Animated stat counters
   - Parallax hero motion & scroll-drawn highway line
   - 3D Tilt + Golden Spotlight Cards
   - Arrow-Hover Floating Preview Card (follows cursor smoothly)
   - Mobile drawer menu
   - Booking Modal (pre-fills route/car & launches WhatsApp message)
   - Filters, Search, FAQ accordion, Blog Article Reader
   ========================================================================== */

(() => {
  const PHONE_DISPLAY = '085308 51640';
  const PHONE_WA = '918530851640';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ----------------------------------------------------------------------
     1. Scroll Progress Bar + Sticky Header State + Hero Parallax
     ---------------------------------------------------------------------- */
  const progressBar = document.querySelector('.scroll-progress');
  const header = document.querySelector('.site-header');
  const heroBgImg = document.querySelector('.hero-bg img');
  const highwayPath = document.querySelector('#highwayPath');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      if (progressBar) {
        progressBar.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
      }
      if (header) {
        header.classList.toggle('scrolled', scrollY > 18);
      }
      if (heroBgImg && !reduceMotion && scrollY < 900) {
        heroBgImg.style.transform = `scale(1.06) translate3d(0, ${scrollY * 0.18}px, 0)`;
      }
      if (highwayPath && !reduceMotion) {
        const rect = highwayPath.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.max(0.08, Math.min(1, (vh - rect.top) / (vh * 0.65)));
        const len = highwayPath.getTotalLength ? highwayPath.getTotalLength() : 1000;
        highwayPath.style.strokeDasharray = `${len}`;
        highwayPath.style.strokeDashoffset = `${len * (1 - progress)}`;
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------------
     2. Mobile Drawer Navigation
     ---------------------------------------------------------------------- */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const mobileBackdrop = document.querySelector('.mobile-backdrop');
  const drawerClose = document.querySelector('.drawer-close');

  const setDrawer = (open) => {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.toggle('open', open);
    mobileBackdrop.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle) menuToggle.addEventListener('click', () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawer(false);
      closeAllModals();
    }
  });

  /* ----------------------------------------------------------------------
     3. Scroll-Reveal Animations + Staggering
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.stagger').forEach((group) => {
    Array.from(group.children).forEach((child, idx) => {
      if (!child.style.getPropertyValue('--delay')) {
        child.style.setProperty('--delay', `${Math.min(idx * 80, 480)}ms`);
      }
    });
  });

  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
  if ('IntersectionObserver' in window && !reduceMotion) {
    // Ensure above-the-fold hero / initial elements show immediately on mobile
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('in-view');
      }
    });
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => {
      if (!el.classList.contains('in-view')) revealObs.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ----------------------------------------------------------------------
     4. Animated Number Counters
     ---------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) {
      el.textContent = `${target.toLocaleString('en-IN')}${suffix}`;
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * target);
      el.textContent = `${val.toLocaleString('en-IN')}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const countObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              countObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => countObs.observe(c));
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ----------------------------------------------------------------------
     5. Simple Cursor-Following Mini Taxi Icon
        ("arrow hilaye to taxi jesa icon dikhe")
     ---------------------------------------------------------------------- */
  if (!isTouchDevice && !reduceMotion) {
    let taxi = document.getElementById('cursorTaxi');
    if (!taxi) {
      taxi = document.createElement('div');
      taxi.id = 'cursorTaxi';
      taxi.className = 'cursor-taxi';
      taxi.setAttribute('aria-hidden', 'true');
      taxi.innerHTML = `
        <svg viewBox="0 0 64 34" xmlns="http://www.w3.org/2000/svg">
          <rect x="22" y="2" width="14" height="6" rx="2" fill="#0B1240"/>
          <path d="M8 20l6-11c1.2-2.1 3.3-3 5.8-3h20.4c2.4 0 4.5 1 5.9 2.9l6.9 9.1H57c2.8 0 5 2.2 5 5v2c0 1.7-1.3 3-3 3h-5a6 6 0 0 1-12 0H22a6 6 0 0 1-12 0H5c-1.7 0-3-1.3-3-3v-2c0-1.9 1.6-3 3.5-3H8z" fill="#FCB714" stroke="#0B1240" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M16 17l4.2-7h10.8v7H16zm19 0v-7h8.2c1.1 0 2.1.5 2.8 1.4l4.1 5.6H35z" fill="#0B1240"/>
          <circle cx="16" cy="27" r="5" fill="#0B1240"/>
          <circle cx="16" cy="27" r="2.1" fill="#FCB714"/>
          <circle cx="48" cy="27" r="5" fill="#0B1240"/>
          <circle cx="48" cy="27" r="2.1" fill="#FCB714"/>
          <rect x="56" y="19" width="5" height="3.5" rx="1" fill="#FFF6D0"/>
        </svg>
      `;
      document.body.appendChild(taxi);
    }

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let lastX = 0;
    let visible = false;
    let rafId = null;

    const animateTaxi = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.2;
      curY += dy * 0.2;

      const tilt = Math.max(-12, Math.min(12, dy * 0.55));
      taxi.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

      if (visible || Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = requestAnimationFrame(animateTaxi);
      } else {
        rafId = null;
      }
    };

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const moveX = e.clientX - lastX;
      if (moveX < -1.2) taxi.classList.add('face-left');
      else if (moveX > 1.2) taxi.classList.remove('face-left');
      lastX = e.clientX;

      targetX = e.clientX + 16;
      targetY = e.clientY + 14;

      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        taxi.classList.add('visible');
      }

      const overInteractive = e.target.closest(
        '.feature-card, .route-card, .fleet-card, .blog-card, .review-card, .contact-item, .step-card, .route-hover-row, .hub-card, .place-card, a, button'
      );
      taxi.classList.toggle('on-box', Boolean(overInteractive));

      if (!rafId) rafId = requestAnimationFrame(animateTaxi);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      taxi.classList.remove('visible');
    });
  }

  /* ----------------------------------------------------------------------
     7. Hero Trip Type Tabs
     ---------------------------------------------------------------------- */
  const tripTabs = document.querySelectorAll('.trip-tab');
  const tripTypeInput = document.querySelector('#heroTripType');
  tripTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tripTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      if (tripTypeInput) tripTypeInput.value = tab.dataset.trip || 'One-Way';
    });
  });

  /* ----------------------------------------------------------------------
     8. Shared Toast Helper
     ---------------------------------------------------------------------- */
  const showToast = (msg) => {
    let toast = document.getElementById('appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  };

  /* ----------------------------------------------------------------------
     8.5 Live Automatic Fare Calculator (Exact All-Inclusive Per-KM Rates)
     ---------------------------------------------------------------------- */
  const CAB_RATES = {
    'swift':           { name: 'Swift / Sedan',   ow: 20,   rt: 12, rtMax: null },
    'sedan':           { name: 'Swift / Sedan',   ow: 20,   rt: 12, rtMax: null },
    'aura':            { name: 'Aura',            ow: 21,   rt: 13, rtMax: null },
    'ertiga':          { name: 'Ertiga',          ow: 25,   rt: 15, rtMax: null },
    'innova':          { name: 'Innova Crysta',   ow: null, rt: 22, rtMax: null },
    'fortuner':        { name: 'Fortuner',        ow: null, rt: 35, rtMax: null },
    'tempo':           { name: 'Tempo Traveller', ow: null, rt: 35, rtMax: null },
    'urbania':         { name: 'Force Urbania',   ow: null, rt: 40, rtMax: 50 }
  };

  // Highway one-way distance lookup (km) from the 4 pickup hubs
  const ROUTE_KM = {
    upleta: {
      rajkot: 105, hirasar: 135, 'hirasar airport': 135, 'rajkot airport': 135,
      ahmedabad: 320, 'ahmedabad airport': 330, amd: 330,
      morbi: 170, somnath: 125, dwarka: 165, 'bet dwarka': 195,
      junagadh: 60, porbandar: 70, jamnagar: 95, 'sasan gir': 110, gir: 110, diu: 175,
      gondal: 65, jetpur: 35, dhoraji: 20, vadodara: 410, surat: 520,
      'statue of unity': 470, 'rann utsav': 365, kutch: 330, bhuj: 300,
      jaisalmer: 740, udaipur: 560, 'mount abu': 515, mumbai: 760, pune: 910, jaipur: 950, delhi: 1220
    },
    rajkot: {
      upleta: 105, hirasar: 32, 'hirasar airport': 32, 'rajkot airport': 32,
      ahmedabad: 220, 'ahmedabad airport': 230, amd: 230,
      morbi: 65, somnath: 200, dwarka: 230, 'bet dwarka': 260,
      junagadh: 105, porbandar: 185, jamnagar: 90, 'sasan gir': 160, gir: 160, diu: 240,
      gondal: 40, vadodara: 310, surat: 420,
      'statue of unity': 370, 'rann utsav': 315, kutch: 270, bhuj: 240,
      jaisalmer: 640, udaipur: 470, 'mount abu': 415, mumbai: 660, pune: 810, jaipur: 860, delhi: 1130
    },
    morbi: {
      upleta: 170, rajkot: 65, hirasar: 65, 'hirasar airport': 65, 'rajkot airport': 65,
      ahmedabad: 240, 'ahmedabad airport': 250, amd: 250,
      somnath: 265, dwarka: 275, junagadh: 170, porbandar: 235, jamnagar: 120,
      'sasan gir': 225, diu: 300, vadodara: 335, surat: 450,
      'statue of unity': 395, 'rann utsav': 250, kutch: 215, bhuj: 190,
      jaisalmer: 575, udaipur: 430, 'mount abu': 365, mumbai: 690, pune: 840, jaipur: 820, delhi: 1090
    },
    ahmedabad: {
      upleta: 320, rajkot: 220, morbi: 240, hirasar: 195, 'hirasar airport': 195,
      'ahmedabad airport': 15, amd: 15, somnath: 410, dwarka: 440,
      junagadh: 320, porbandar: 395, jamnagar: 305, 'sasan gir': 365, diu: 375,
      vadodara: 115, surat: 265, 'statue of unity': 200,
      'rann utsav': 405, kutch: 370, bhuj: 335,
      jaisalmer: 540, udaipur: 260, 'mount abu': 225, mumbai: 525, pune: 660, jaipur: 660, delhi: 930
    }
  };

  const getCabRateObj = (carText) => {
    const key = (carText || '').toLowerCase();
    for (const k of Object.keys(CAB_RATES)) {
      if (key.includes(k)) return CAB_RATES[k];
    }
    return CAB_RATES.swift;
  };

  const lookupKm = (pickup, drop) => {
    const p = (pickup || '').trim().toLowerCase();
    const d = (drop || '').trim().toLowerCase();
    if (!p || !d) return null;
    const map = ROUTE_KM[p];
    if (!map) return null;
    if (map[d]) return map[d];
    for (const dest of Object.keys(map)) {
      if (d.includes(dest) || dest.includes(d)) return map[dest];
    }
    return null;
  };

  const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  const wireFareCalculator = (formEl) => {
    if (!formEl) return null;
    const box = formEl.querySelector('[data-fare-box]');
    if (!box) return null;
    const pickupEl = formEl.querySelector('[name="pickup"]');
    const dropEl = formEl.querySelector('[name="drop"]');
    const carEl = formEl.querySelector('[name="car"]');
    const tripEl = formEl.querySelector('[name="tripType"]');
    const kmEl = formEl.querySelector('[name="estKm"]');

    const amtEl = box.querySelector('[data-fare-amount]');
    const breakEl = box.querySelector('[data-fare-break]');
    const pillEl = box.querySelector('[data-fare-pill]');

    let manualKm = false;
    let lastSummary = '';

    const update = (autoLookup = false) => {
      if (autoLookup && kmEl && !manualKm) {
        const found = lookupKm(pickupEl?.value, dropEl?.value);
        if (found) kmEl.value = found;
      }

      const car = getCabRateObj(carEl?.value);
      const tripRaw = (tripEl?.value || 'One-Way').toLowerCase();
      const isOneWay = tripRaw.includes('one-way') || tripRaw.includes('one way');
      const oneWayKm = Math.max(0, Number(kmEl?.value || 0));

      box.classList.remove('warn');

      if (isOneWay && car.ow === null) {
        box.classList.add('warn');
        pillEl.textContent = 'Switch to Round Trip';
        amtEl.textContent = `${car.name}: One-Way Not Available`;
        breakEl.textContent = car.rtMax
          ? `Round Trip rate: ₹${car.rt}–₹${car.rtMax}/km (All Included, Festival Dependent)`
          : `Available for Round Trip at ₹${car.rt}/km (All Included)`;
        lastSummary = 'One-Way Not Available (Please confirm Round Trip quote)';
        return;
      }

      if (!oneWayKm) {
        pillEl.textContent = 'All Included';
        if (isOneWay) {
          amtEl.textContent = `₹${car.ow} / km`;
          breakEl.textContent = `Enter drop city or KM above for instant final amount (${car.name} One-Way).`;
          lastSummary = `₹${car.ow}/km (All Included)`;
        } else if (car.rtMax) {
          amtEl.textContent = `₹${car.rt} – ₹${car.rtMax} / km`;
          breakEl.textContent = `Enter drop city or KM above for instant estimate (depends on festival/season).`;
          lastSummary = `₹${car.rt}–₹${car.rtMax}/km (All Included, Festival Dependent)`;
        } else {
          amtEl.textContent = `₹${car.rt} / km`;
          breakEl.textContent = `Enter drop city or KM above for instant final amount (${car.name} Round Trip).`;
          lastSummary = `₹${car.rt}/km (All Included)`;
        }
        return;
      }

      if (isOneWay) {
        const total = oneWayKm * car.ow;
        pillEl.textContent = 'One-Way • All Incl.';
        amtEl.textContent = formatINR(total);
        breakEl.textContent = `${oneWayKm} km × ₹${car.ow}/km (${car.name}) — All Included`;
        lastSummary = `${formatINR(total)} (${oneWayKm} km × ₹${car.ow}/km All Included)`;
      } else {
        const totalKm = oneWayKm * 2;
        if (car.rtMax) {
          const minT = totalKm * car.rt;
          const maxT = totalKm * car.rtMax;
          pillEl.textContent = 'Festival Rate • All Incl.';
          amtEl.textContent = `${formatINR(minT)} – ${formatINR(maxT)}`;
          breakEl.textContent = `${totalKm} km total (${oneWayKm}×2) × ₹${car.rt}–₹${car.rtMax}/km — All Included`;
          lastSummary = `${formatINR(minT)}–${formatINR(maxT)} (${totalKm} km total, ₹${car.rt}–₹${car.rtMax}/km All Included)`;
        } else {
          const total = totalKm * car.rt;
          pillEl.textContent = 'Round Trip • All Incl.';
          amtEl.textContent = formatINR(total);
          breakEl.textContent = `${totalKm} km total (${oneWayKm}×2) × ₹${car.rt}/km (${car.name}) — All Included`;
          lastSummary = `${formatINR(total)} (${totalKm} km total × ₹${car.rt}/km All Included)`;
        }
      }
    };

    if (dropEl) dropEl.addEventListener('input', () => { manualKm = false; update(true); });
    if (pickupEl) pickupEl.addEventListener('change', () => { manualKm = false; update(true); });
    if (carEl) carEl.addEventListener('change', () => update(false));
    if (tripEl) tripEl.addEventListener('change', () => update(false));
    if (kmEl) kmEl.addEventListener('input', () => { manualKm = true; update(false); });

    update(true);
    return {
      update,
      setManualReset: () => { manualKm = false; },
      getSummary: () => lastSummary
    };
  };

  /* Add global datalist of popular destinations for autocomplete */
  if (!document.getElementById('indiaCitiesList')) {
    const dl = document.createElement('datalist');
    dl.id = 'indiaCitiesList';
    const cities = [
      'Rajkot', 'Hirasar Airport', 'Ahmedabad', 'Ahmedabad Airport', 'Morbi', 'Upleta',
      'Somnath', 'Dwarka', 'Bet Dwarka', 'Junagadh', 'Porbandar', 'Jamnagar',
      'Sasan Gir', 'Diu', 'Gondal', 'Vadodara', 'Surat', 'Statue of Unity',
      'Rann Utsav', 'Bhuj', 'Jaisalmer', 'Udaipur', 'Mount Abu', 'Jaipur',
      'Mumbai', 'Pune', 'Delhi'
    ];
    dl.innerHTML = cities.map((c) => `<option value="${c}">`).join('');
    document.body.appendChild(dl);
  }

  /* ----------------------------------------------------------------------
     9. Booking Modal & WhatsApp Message Generator
     ---------------------------------------------------------------------- */
  const openWhatsAppBooking = ({ tripType, pickup, drop, date, car, estKm, estFare, name, phone, notes }) => {
    const lines = [
      'Namaste *Shreeji Cab Service*,',
      'Mujhe taxi booking karni hai:',
      '',
      `• *Service:* ${tripType || 'One-Way Taxi'}`,
      `• *Pickup Hub:* ${pickup || 'Upleta'}`,
      `• *Drop City:* ${drop || 'Please confirm'}`,
      estKm ? `• *Distance (One-Way):* ${estKm} km` : null,
      date ? `• *Date:* ${date}` : null,
      car ? `• *Vehicle:* ${car}` : null,
      estFare ? `• *Est. Final Amount:* ${estFare}` : null,
      name ? `• *Name:* ${name}` : null,
      phone ? `• *Mobile:* ${phone}` : null,
      notes ? `• *Note:* ${notes}` : null,
      '',
      'Please availability & booking confirm karein.'
    ].filter(Boolean);

    const url = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Hero quick form + live calculator
  const heroForm = document.getElementById('heroBookingForm');
  let heroCalc = null;
  if (heroForm) {
    heroCalc = wireFareCalculator(heroForm);
    // Re-trigger calculator when Hero service tabs are clicked
    document.querySelectorAll('.trip-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (heroCalc) heroCalc.update(false);
      });
    });
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(heroForm);
      openWhatsAppBooking({
        tripType: fd.get('tripType') || 'One-Way Taxi',
        pickup: fd.get('pickup'),
        drop: fd.get('drop'),
        estKm: fd.get('estKm'),
        estFare: heroCalc ? heroCalc.getSummary() : '',
        date: fd.get('date'),
        car: fd.get('car'),
        phone: fd.get('phone')
      });
      showToast('Opening WhatsApp with your final fare estimate!');
    });
  }

  // Contact page form + live calculator
  const contactForm = document.getElementById('contactForm');
  let contactCalc = null;
  if (contactForm) {
    contactCalc = wireFareCalculator(contactForm);
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      openWhatsAppBooking({
        tripType: fd.get('tripType') || 'One-Way Taxi',
        pickup: fd.get('pickup') || 'Upleta',
        drop: fd.get('drop') || 'India',
        estKm: fd.get('estKm'),
        estFare: contactCalc ? contactCalc.getSummary() : '',
        date: fd.get('date'),
        car: fd.get('car'),
        name: fd.get('name'),
        phone: fd.get('phone'),
        notes: fd.get('message')
      });
      const feedback = document.getElementById('contactFeedback');
      if (feedback) {
        feedback.hidden = false;
      }
      showToast('Inquiry ready on WhatsApp! Calling 085308 51640 also works 24×7.');
    });
  }

  // Build global Booking Modal if not present
  const ensureBookingModal = () => {
    let modal = document.getElementById('bookingModal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'bookingModal';
    modal.className = 'modal-overlay';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="bmTitle">
        <button class="modal-close" type="button" aria-label="Close booking modal" data-close-modal>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
        <span class="eyebrow">24×7 Instant Booking</span>
        <h2 id="bmTitle" style="font-size:1.55rem;margin-bottom:0.35rem;">Book Shreeji Cab Service</h2>
        <p style="margin:0 0 1.2rem;color:var(--muted);font-size:0.92rem;">Send your trip details directly on WhatsApp or call <strong>${PHONE_DISPLAY}</strong>.</p>
        <form id="modalBookingForm" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="mbPickup">Pickup City (4 Hubs)</label>
              <select id="mbPickup" name="pickup" required>
                <option value="Upleta">Upleta</option>
                <option value="Rajkot">Rajkot</option>
                <option value="Morbi">Morbi</option>
                <option value="Ahmedabad">Ahmedabad</option>
              </select>
            </div>
            <div class="field">
              <label for="mbDrop">Drop Location (All India)</label>
              <input id="mbDrop" name="drop" type="text" list="indiaCitiesList" placeholder="Any city in India (e.g. Mumbai, Somnath)" required>
            </div>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="mbKm">One-Way Distance (KM)</label>
              <input id="mbKm" name="estKm" type="number" min="1" placeholder="Auto-filled or enter KM">
            </div>
            <div class="field">
              <label for="mbDate">Travel Date</label>
              <input id="mbDate" name="date" type="date">
            </div>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="mbCar">Preferred Cab</label>
              <select id="mbCar" name="car">
                <option value="Swift / Sedan (One-Way ₹20/km | Round ₹12/km)">Swift / Sedan (OW ₹20/km | RT ₹12/km)</option>
                <option value="Aura (One-Way ₹21/km | Round ₹13/km)">Aura (OW ₹21/km | RT ₹13/km)</option>
                <option value="Ertiga (One-Way ₹25/km | Round ₹15/km)">Ertiga (OW ₹25/km | RT ₹15/km)</option>
                <option value="Innova Crysta (Round Trip Only ₹22/km)">Innova Crysta (RT Only ₹22/km)</option>
                <option value="Fortuner (Round Trip ₹35/km)">Fortuner (RT ₹35/km)</option>
                <option value="Tempo Traveller (Round Trip ₹35/km)">Tempo Traveller (RT ₹35/km)</option>
                <option value="Urbania (₹40–₹50/km Festival Rate)">Urbania (₹40–₹50/km Festival Rate)</option>
              </select>
            </div>
            <div class="field">
              <label for="mbTrip">Service Type</label>
              <select id="mbTrip" name="tripType">
                <option value="One-Way Taxi">One-Way Taxi</option>
                <option value="Round Trip">Round Trip</option>
                <option value="Sightseeing Tour">Sightseeing Tour</option>
                <option value="Airport Taxi">Airport Taxi</option>
              </select>
            </div>
          </div>
          <div class="fare-estimate-box" data-fare-box>
            <div class="fare-est-top">
              <span class="fare-est-label">Estimated Final Amount</span>
              <span class="fare-est-pill" data-fare-pill>All Included</span>
            </div>
            <div class="fare-est-amount" data-fare-amount>₹20 / km</div>
            <div class="fare-est-break" data-fare-break>Select drop city or enter KM to calculate final amount instantly.</div>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="mbName">Your Name</label>
              <input id="mbName" name="name" type="text" placeholder="Full Name" required>
            </div>
            <div class="field">
              <label for="mbPhone">Mobile Number</label>
              <input id="mbPhone" name="phone" type="tel" placeholder="10-digit mobile" required>
            </div>
          </div>
          <button type="submit" class="btn btn-gold btn-lg" style="width:100%;margin-top:0.35rem;">
            Send Booking on WhatsApp
            <svg class="arrow-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          </button>
          <a href="tel:+${PHONE_WA}" class="btn btn-navy" style="width:100%;">
            Or Call Now: ${PHONE_DISPLAY}
          </a>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-modal]')) {
        closeAllModals();
      }
    });

    const form = modal.querySelector('#modalBookingForm');
    const modalCalc = wireFareCalculator(form);
    modal._calc = modalCalc;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      openWhatsAppBooking({
        tripType: fd.get('tripType'),
        pickup: fd.get('pickup'),
        drop: fd.get('drop'),
        estKm: fd.get('estKm'),
        estFare: modalCalc ? modalCalc.getSummary() : '',
        date: fd.get('date'),
        car: fd.get('car'),
        name: fd.get('name'),
        phone: fd.get('phone')
      });
      showToast('Booking & final fare sent to WhatsApp!');
      closeAllModals();
    });

    return modal;
  };

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.open').forEach((m) => {
      m.classList.remove('open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-booking]');
    if (!trigger) return;
    e.preventDefault();
    const modal = ensureBookingModal();
    const pickup = trigger.dataset.pickup || 'Upleta';
    const drop = trigger.dataset.drop || '';
    const car = trigger.dataset.car || '';
    const trip = trigger.dataset.trip || '';

    const pickupSel = modal.querySelector('#mbPickup');
    const pickupOpt = Array.from(pickupSel.options).find((o) => o.value.toLowerCase() === pickup.toLowerCase());
    if (pickupOpt) pickupSel.value = pickupOpt.value;
    modal.querySelector('#mbDrop').value = drop;
    if (car) {
      const sel = modal.querySelector('#mbCar');
      const opt = Array.from(sel.options).find((o) => o.value.toLowerCase().includes(car.toLowerCase()));
      if (opt) sel.value = opt.value;
    }
    if (trip) {
      const sel = modal.querySelector('#mbTrip');
      const opt = Array.from(sel.options).find((o) => o.value.toLowerCase().includes(trip.toLowerCase()));
      if (opt) sel.value = opt.value;
    }
    const dateEl = modal.querySelector('#mbDate');
    if (!dateEl.value) {
      dateEl.value = new Date().toISOString().split('T')[0];
    }
    if (modal._calc) {
      modal._calc.setManualReset();
      modal._calc.update(true);
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });

  // Set default date in any date input
  document.querySelectorAll('input[type="date"]').forEach((input) => {
    if (!input.value) input.value = new Date().toISOString().split('T')[0];
  });

  /* ----------------------------------------------------------------------
     10. FAQ Accordion
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
          other.querySelector('.faq-a').style.maxHeight = '0px';
        }
      });

      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? `${panel.scrollHeight}px` : '0px';
    });
  });

  /* ----------------------------------------------------------------------
     11. Category Filter Pills + Search (Routes / Blog / FAQ)
     ---------------------------------------------------------------------- */
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const targetSelector = group.dataset.filterGroup;
    const pills = group.querySelectorAll('.filter-pill');
    const searchInput = document.querySelector(`[data-search-target="${targetSelector}"]`);
    const items = document.querySelectorAll(targetSelector);
    const emptyState = document.querySelector(`[data-empty-for="${targetSelector}"]`);

    let activeCat = 'all';
    let query = '';

    const applyFilter = () => {
      let visible = 0;
      items.forEach((el) => {
        const cat = (el.dataset.category || '').toLowerCase();
        const text = (el.textContent + ' ' + (el.dataset.keywords || '')).toLowerCase();
        const catMatch = activeCat === 'all' || cat.includes(activeCat);
        const qMatch = !query || text.includes(query);
        const show = catMatch && qMatch;
        el.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (emptyState) emptyState.hidden = visible > 0;
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeCat = (pill.dataset.filter || 'all').toLowerCase();
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value.trim().toLowerCase();
        applyFilter();
      });
    }
  });

  /* ----------------------------------------------------------------------
     12. Blog Article Reader Modal
     ---------------------------------------------------------------------- */
  const articleModal = document.getElementById('articleModal');
  if (articleModal) {
    articleModal.addEventListener('click', (e) => {
      if (e.target === articleModal || e.target.closest('[data-close-modal]')) {
        closeAllModals();
      }
    });

    document.querySelectorAll('[data-open-article]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.openArticle;
        const tpl = document.getElementById(`article-${id}`);
        if (!tpl) return;
        const body = articleModal.querySelector('#articleModalBody');
        body.innerHTML = tpl.innerHTML;
        articleModal.classList.add('open');
        articleModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });
  }
})();
