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
     8.5 Live Slider-Based Fare Calculator (Exact All-Inclusive Per-KM Rates)
     No pickup/drop city matching — pure Vehicle + Trip Type + Days + KM counting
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

  const getCabRateObj = (carText) => {
    const key = (carText || '').toLowerCase();
    for (const k of Object.keys(CAB_RATES)) {
      if (key.includes(k)) return CAB_RATES[k];
    }
    return CAB_RATES.swift;
  };

  const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  const updateRangeTrack = (rangeEl) => {
    if (!rangeEl) return;
    const min = Number(rangeEl.min || 0);
    const max = Number(rangeEl.max || 100);
    const val = Math.min(max, Math.max(min, Number(rangeEl.value || min)));
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    rangeEl.style.setProperty('--range-pct', `${pct}%`);
  };

  const wireFareCalculator = (formEl) => {
    if (!formEl) return null;
    const box = formEl.querySelector('[data-fare-box]');
    if (!box) return null;
    const carEl = formEl.querySelector('[name="car"]');
    const tripEl = formEl.querySelector('[name="tripType"]');
    const presetEl = formEl.querySelector('[name="preset"]');
    const daysEl = formEl.querySelector('[name="days"]');
    const kmEl = formEl.querySelector('[name="estKm"]');
    const rangeEl = formEl.querySelector('[data-km-range]');
    const kmLabelEl = formEl.querySelector('[data-km-label]');

    const amtEl = box.querySelector('[data-fare-amount]');
    const breakEl = box.querySelector('[data-fare-break]');
    const pillEl = box.querySelector('[data-fare-pill]');

    let lastSummary = '';

    const setKm = (rawVal, syncPreset = false) => {
      const n = Math.max(10, Math.min(5000, Math.round(Number(rawVal) || 50)));
      if (kmEl) kmEl.value = n;
      if (rangeEl) {
        rangeEl.value = Math.min(Number(rangeEl.max || 2000), Math.max(Number(rangeEl.min || 10), n));
        updateRangeTrack(rangeEl);
      }
      if (syncPreset && presetEl) {
        const match = Array.from(presetEl.options).find((o) => o.value === String(n));
        presetEl.value = match ? match.value : 'custom';
      }
      return n;
    };

    const update = () => {
      const car = getCabRateObj(carEl?.value);
      const tripRaw = (tripEl?.value || 'Round Trip').toLowerCase();
      const isOneWay = tripRaw.includes('one-way') || tripRaw.includes('one way');
      const days = Math.max(1, Math.min(30, Math.round(Number(daysEl?.value || 1))));
      if (daysEl && Number(daysEl.value) !== days && document.activeElement !== daysEl) {
        daysEl.value = days;
      }

      const km = Math.max(1, Math.round(Number(kmEl?.value || 50)));
      if (rangeEl) {
        rangeEl.value = Math.min(Number(rangeEl.max || 2000), Math.max(Number(rangeEl.min || 10), km));
        updateRangeTrack(rangeEl);
      }

      if (kmLabelEl) {
        kmLabelEl.innerHTML = isOneWay
          ? `One-Way Distance: <span data-km-display>${km}</span> KM`
          : `1-Side Distance: <span data-km-display>${km}</span> KM`;
      }

      box.classList.remove('warn');

      if (isOneWay && car.ow === null) {
        box.classList.add('warn');
        pillEl.textContent = 'Switch to Round Trip';
        amtEl.textContent = `${car.name}: One-Way Not Available`;
        breakEl.textContent = car.rtMax
          ? `Round Trip rate: ₹${car.rt}–₹${car.rtMax}/km (All Included, Festival Dependent)`
          : `Available for Round Trip at ₹${car.rt}/km (All Included)`;
        lastSummary = 'One-Way Not Available (Please select Round Trip)';
        return;
      }

      if (isOneWay) {
        const total = km * car.ow;
        pillEl.textContent = 'One-Way • All Incl.';
        amtEl.textContent = formatINR(total);
        breakEl.textContent = `${km} km × ₹${car.ow}/km (${car.name}) — All Included`;
        lastSummary = `${formatINR(total)} (${km} km × ₹${car.ow}/km All Included)`;
      } else {
        const totalKm = km * 2;
        const dayText = days > 1 ? ` • ${days} Days` : '';
        if (car.rtMax) {
          const minT = totalKm * car.rt;
          const maxT = totalKm * car.rtMax;
          pillEl.textContent = 'Festival Rate • All Incl.';
          amtEl.textContent = `${formatINR(minT)} – ${formatINR(maxT)}`;
          breakEl.textContent = `${km} km × 2 = ${totalKm} km × ₹${car.rt}–₹${car.rtMax}/km${dayText} — All Included`;
          lastSummary = `${formatINR(minT)}–${formatINR(maxT)} (${totalKm} km total, ₹${car.rt}–₹${car.rtMax}/km${dayText}, All Included)`;
        } else {
          const total = totalKm * car.rt;
          pillEl.textContent = days > 1 ? `Round Trip • ${days} Days` : 'Round Trip • All Incl.';
          amtEl.textContent = formatINR(total);
          breakEl.textContent = `${km} km × 2 = ${totalKm} km × ₹${car.rt}/km (${car.name})${dayText} — All Included`;
          lastSummary = `${formatINR(total)} (${totalKm} km total × ₹${car.rt}/km${dayText}, All Included)`;
        }
      }
    };

    if (carEl) carEl.addEventListener('change', update);
    if (tripEl) tripEl.addEventListener('change', update);
    if (daysEl) daysEl.addEventListener('input', update);
    if (presetEl) {
      presetEl.addEventListener('change', () => {
        if (presetEl.value !== 'custom') {
          setKm(presetEl.value, false);
        }
        update();
      });
    }
    if (rangeEl) {
      rangeEl.addEventListener('input', () => {
        if (kmEl) kmEl.value = rangeEl.value;
        if (presetEl) {
          const match = Array.from(presetEl.options).find((o) => o.value === String(rangeEl.value));
          presetEl.value = match ? match.value : 'custom';
        }
        update();
      });
    }
    if (kmEl) {
      kmEl.addEventListener('input', () => {
        if (presetEl) {
          const match = Array.from(presetEl.options).find((o) => o.value === String(kmEl.value));
          presetEl.value = match ? match.value : 'custom';
        }
        update();
      });
    }

    update();
    return {
      update,
      setKm,
      getSummary: () => lastSummary
    };
  };

  /* ----------------------------------------------------------------------
     9. Booking Modal & WhatsApp Message Generator
     ---------------------------------------------------------------------- */
  const openWhatsAppBooking = ({ tripType, days, date, car, estKm, estFare, name, phone, routeNote, notes }) => {
    const isOneWay = (tripType || '').toLowerCase().includes('one-way') || (tripType || '').toLowerCase().includes('one way');
    const lines = [
      'Namaste *Shreeji Cab Service*,',
      'Mujhe taxi booking / fare confirmation chahiye:',
      '',
      car ? `• *Vehicle:* ${car}` : null,
      `• *Trip Type:* ${tripType || 'Round Trip'}`,
      !isOneWay && days ? `• *Days:* ${days}` : null,
      estKm ? `• *Distance (${isOneWay ? 'One-Way' : '1-Side'}):* ${estKm} km` : null,
      estFare ? `• *Est. Final Amount:* ${estFare}` : null,
      routeNote ? `• *Route Ref:* ${routeNote}` : null,
      date ? `• *Date:* ${date}` : null,
      name ? `• *Name:* ${name}` : null,
      phone ? `• *Mobile:* ${phone}` : null,
      notes ? `• *Note:* ${notes}` : null,
      '',
      'Please availability & booking confirm karein.'
    ].filter(Boolean);

    const url = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Hero quick calculator + WhatsApp button
  const heroForm = document.getElementById('heroBookingForm');
  let heroCalc = null;
  if (heroForm) {
    heroCalc = wireFareCalculator(heroForm);
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(heroForm);
      openWhatsAppBooking({
        tripType: fd.get('tripType') || 'Round Trip',
        days: fd.get('days') || '1',
        estKm: fd.get('estKm') || '50',
        estFare: heroCalc ? heroCalc.getSummary() : '',
        car: fd.get('car')
      });
      showToast('Opening WhatsApp with your fare calculation!');
    });
  }

  // Contact page form + live slider calculator
  const contactForm = document.getElementById('contactForm');
  let contactCalc = null;
  if (contactForm) {
    contactCalc = wireFareCalculator(contactForm);
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      openWhatsAppBooking({
        tripType: fd.get('tripType') || 'Round Trip',
        days: fd.get('days') || '1',
        estKm: fd.get('estKm') || '50',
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
        <span class="eyebrow">Instant Fare & Booking</span>
        <h2 id="bmTitle" style="font-size:1.55rem;margin-bottom:0.35rem;">Shreeji Cab Fare Calculator</h2>
        <p style="margin:0 0 1.2rem;color:var(--muted);font-size:0.92rem;">Simple KM-based counting — send directly on WhatsApp or call <strong>${PHONE_DISPLAY}</strong>.</p>
        <form id="modalBookingForm" class="form-grid" data-fare-form>
          <input type="hidden" id="mbRouteNote" name="routeNote" value="">
          <div class="form-row-2">
            <div class="field">
              <label for="mbCar">Select Vehicle</label>
              <select id="mbCar" name="car">
                <option value="Swift / Sedan">Swift / Sedan</option>
                <option value="Aura">Aura</option>
                <option value="Ertiga">Ertiga</option>
                <option value="Innova Crysta">Innova Crysta</option>
                <option value="Fortuner">Fortuner</option>
                <option value="Tempo Traveller">Tempo Traveller</option>
                <option value="Force Urbania">Force Urbania</option>
              </select>
            </div>
            <div class="field">
              <label for="mbTrip">Trip Type</label>
              <select id="mbTrip" name="tripType">
                <option value="Round Trip">Round Trip</option>
                <option value="One-Way Taxi">One-Way Taxi</option>
                <option value="Sightseeing Tour">Sightseeing Tour</option>
                <option value="Airport Taxi">Airport Taxi</option>
              </select>
            </div>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="mbPreset">Distance Preset</label>
              <select id="mbPreset" name="preset">
                <option value="custom">Custom Distance</option>
                <option value="50">50 KM</option>
                <option value="100">100 KM</option>
                <option value="150">150 KM</option>
                <option value="200">200 KM</option>
                <option value="300">300 KM</option>
                <option value="500">500 KM</option>
                <option value="750">750 KM</option>
                <option value="1000">1000 KM</option>
              </select>
            </div>
            <div class="field">
              <label for="mbDays">Number of Days</label>
              <input id="mbDays" name="days" type="number" min="1" max="30" value="1" required>
            </div>
          </div>
          <div class="calc-slider-group">
            <div class="calc-slider-head">
              <label for="mbKmRange" data-km-label>Estimated Distance: <span data-km-display>50</span> KM</label>
              <div class="calc-km-inline">
                <input id="mbKm" name="estKm" type="number" min="10" max="5000" value="50" aria-label="Enter distance in KM">
                <span>KM</span>
              </div>
            </div>
            <div class="calc-range-track">
              <input id="mbKmRange" class="calc-range" type="range" min="10" max="2000" step="5" value="50" data-km-range aria-label="Distance slider in KM">
            </div>
            <div class="calc-scale-marks">
              <span>10 km</span>
              <span>500 km</span>
              <span>1000 km</span>
              <span>2000 km</span>
            </div>
          </div>
          <div class="fare-estimate-box" data-fare-box>
            <div class="fare-est-top">
              <span class="fare-est-label">Estimated Final Amount</span>
              <span class="fare-est-pill" data-fare-pill>All Included</span>
            </div>
            <div class="fare-est-amount" data-fare-amount>₹1,200</div>
            <div class="fare-est-break" data-fare-break>50 km × 2 = 100 km × ₹12/km (Swift / Sedan) — All Included</div>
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
          <div class="field">
            <label for="mbDate">Travel Date</label>
            <input id="mbDate" name="date" type="date">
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
        days: fd.get('days'),
        estKm: fd.get('estKm'),
        estFare: modalCalc ? modalCalc.getSummary() : '',
        routeNote: fd.get('routeNote'),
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
    const pickup = trigger.dataset.pickup || '';
    const drop = trigger.dataset.drop || '';
    const car = trigger.dataset.car || '';
    const trip = trigger.dataset.trip || '';

    const routeNoteEl = modal.querySelector('#mbRouteNote');
    if (routeNoteEl) {
      routeNoteEl.value = (pickup && drop) ? `${pickup} → ${drop}` : (drop || pickup || '');
    }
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
      modal._calc.update();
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
