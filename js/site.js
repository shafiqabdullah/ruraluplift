// TRUWA — The Rural Uplift & Welfare Association (ruraluplift.org)
(() => {
  const root = document.documentElement;
  const header = document.getElementById('siteHeader');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Persistent Theme Mode (Sunlit Paper default, optional Warm Earth Night)
  const savedTheme = localStorage.getItem('truwa-theme') || 'day';
  const applyTheme = (mode) => {
    root.setAttribute('data-theme', mode);
    localStorage.setItem('truwa-theme', mode);
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.textContent = mode === 'night' ? '☀' : '☾';
      btn.setAttribute('aria-label', mode === 'night' ? 'Switch to warm daylight theme' : 'Switch to warm night theme');
      btn.title = mode === 'night' ? 'Switch to Sunlit Paper mode' : 'Switch to Warm Night mode';
    });
  };
  applyTheme(savedTheme);
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'night' ? 'day' : 'night');
    });
  });

  // 2. Mobile Navigation Drawer
  const burgerBtn = document.getElementById('burgerBtn');
  const burgerIcon = document.getElementById('burgerIcon');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', open);
      if (burgerIcon) burgerIcon.textContent = open ? '✕' : '☰';
    });
    mobileDrawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      burgerBtn.setAttribute('aria-expanded', 'false');
      if (burgerIcon) burgerIcon.textContent = '☰';
    }));
  }

  // 3. Sticky Header Shadow & Editorial Scroll Reveals
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  root.classList.add('js-anim');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.05 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // 4. Living Number Count-Up
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('[data-count]').forEach(el => {
        const target = +el.dataset.count;
        if (prefersReduced) {
          el.textContent = target >= 2000 ? target.toLocaleString('en-US') : target;
          return;
        }
        const startVal = target === 1998 ? 1970 : 0;
        const dur = 750;
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = Math.round(startVal + (target - startVal) * eased);
          el.textContent = target >= 2000 ? cur.toLocaleString('en-US') : cur;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      countObs.unobserve(e.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.ledger-strip').forEach(s => countObs.observe(s));

  // 5. Concept A — Calm Auto-Crossfade Hero Archival Carousel
  const HERO_CAPTIONS = [
    '<strong style="color:var(--ink);">Makhandi, Badin:</strong> Free medical care for underserved families',
    '<strong style="color:var(--ink);">Village Schools:</strong> Boys &amp; girls lining up outside our free primary schoolhouse',
    '<strong style="color:var(--ink);">Community Scale:</strong> Morning assembly beneath mature village shade trees'
  ];
  const heroBox = document.getElementById('heroConceptA');
  if (heroBox) {
    const hSlides = heroBox.querySelectorAll('.hero-slide');
    const hDots = heroBox.querySelectorAll('.hero-pill-dot');
    const hFills = heroBox.querySelectorAll('.hero-pill-fill');
    const hCap = document.getElementById('heroSlideCaption');
    let hIdx = 0, hPaused = false, hElapsed = 0;
    const H_DUR = 4800;

    const setHeroSlide = (next) => {
      hIdx = (next + hSlides.length) % hSlides.length;
      hSlides.forEach((s, i) => s.classList.toggle('active', i === hIdx));
      hDots.forEach((d, i) => {
        d.classList.toggle('active', i === hIdx);
        hFills[i].style.width = i < hIdx ? '100%' : '0%';
      });
      if (hCap) {
        hCap.style.opacity = '0.3';
        setTimeout(() => {
          hCap.innerHTML = HERO_CAPTIONS[hIdx];
          hCap.style.opacity = '1';
        }, 150);
      }
      hElapsed = 0;
    };

    hDots.forEach(d => d.addEventListener('click', () => setHeroSlide(+d.dataset.heroGo)));
    heroBox.addEventListener('mouseenter', () => { hPaused = true; });
    heroBox.addEventListener('mouseleave', () => { hPaused = false; });

    if (!prefersReduced && hSlides.length > 1) {
      let hLast = performance.now();
      const hLoop = (now) => {
        const dt = now - hLast;
        hLast = now;
        if (!hPaused) {
          hElapsed += dt;
          if (hFills[hIdx]) hFills[hIdx].style.width = Math.min(100, (hElapsed / H_DUR) * 100) + '%';
          if (hElapsed >= H_DUR) setHeroSlide(hIdx + 1);
        }
        requestAnimationFrame(hLoop);
      };
      requestAnimationFrame(hLoop);
    }
  }

  // 6. Interactive District Badin Village Map + Side-by-Side Closed Ring & 52-Dot Cohort Matrix
  const VILLAGES = {
    makhandi: {
      tag: 'Clinic Hub + Largest Primary',
      title: 'Makhandi Village',
      desc: 'Home to Haji Haroon Bhilwani Clinic (our free Tuesday & Saturday dispensary treating ~650+ patients a month) and Haji Haroon Bhilwani Primary School with 98 enrolled village students.',
      stat: 'Active Services: Haji Haroon Bhilwani Clinic (Tue/Sat) · 98 Primary Pupils'
    },
    molvi: {
      tag: 'Dedicated Girls’ Education',
      title: 'Molvi Mubarak',
      desc: 'Site of Hajani Rukaya Bhilwani Girls Primary School (KG to Class 5). Built close to village homes so families feel confident educating their daughters — 33 of its 40 pupils are girls.',
      stat: 'Active Services: Girls’ Primary School · 40 Pupils (KG–Class 5)'
    },
    bhalidino: {
      tag: 'Free Village Primary',
      title: 'Bhalidino Village',
      desc: 'Home to Tayyab Primary School, giving 68 children from farming households free daily reading, writing, and numeracy close to home.',
      stat: 'Active Services: Tayyab Primary School · 68 Enrolled Children'
    },
    bakhsha: {
      tag: 'Free Village Primary',
      title: 'Bakhsha Village',
      desc: 'Home to Haji Haroon Bhilwani Primary School at Bakhsha, educating 57 boys and girls completely free of tuition fees.',
      stat: 'Active Services: Free Village Primary · 57 Enrolled Children'
    },
    allahabad: {
      tag: 'Birthplace of TRUWA (1998)',
      title: 'Allahabad Parhiar',
      desc: 'Where educated young people of Badin first pooled money in the late 1990s to keep underprivileged students in class. Today TRUWA continues supporting the government high school and primaries here.',
      stat: 'Active Services: Founding Village · Support to Govt High & Primary Schools'
    }
  };

  const COHORT_SCHOOLS = [
    { key: 'makhandi', dots: 20, color: 'var(--c-makhandi)', label: 'Makhandi', countStr: '98' },
    { key: 'bhalidino', dots: 13, color: 'var(--madder)', label: 'Bhalidino', countStr: '68' },
    { key: 'bakhsha', dots: 11, color: 'var(--gold)', label: 'Bakhsha', countStr: '57' },
    { key: 'molvi', dots: 8, color: 'var(--sage)', label: 'Girls’ School', countStr: '40' }
  ];

  const donutNum = document.getElementById('donutCenterNum');
  const donutSub = document.getElementById('donutCenterSub');

  const highlightSchoolGraphic = (schoolKey) => {
    const match = COHORT_SCHOOLS.find(s => s.key === schoolKey);
    document.querySelectorAll('.donut-seg').forEach(seg => {
      seg.classList.toggle('highlighted', !!match && seg.dataset.school === schoolKey);
      seg.classList.toggle('dimmed', !!match && seg.dataset.school !== schoolKey);
    });
    document.querySelectorAll('.waffle-dot').forEach(dot => {
      dot.classList.toggle('highlighted', !!match && dot.dataset.school === schoolKey);
      dot.classList.toggle('dimmed', !!match && dot.dataset.school !== schoolKey);
    });
    if (donutNum && donutSub) {
      donutNum.textContent = match ? match.countStr : '260+';
      donutSub.textContent = match ? match.label.toUpperCase() : 'ACTIVE PUPILS';
    }
  };

  const selectVillage = (key) => {
    const d = VILLAGES[key];
    if (!d) {
      highlightSchoolGraphic(key);
      return;
    }
    document.querySelectorAll('.village-pin').forEach(p => p.classList.toggle('active', p.dataset.village === key));
    document.querySelectorAll('.village-tab').forEach(t => t.classList.toggle('active', t.dataset.village === key));
    const card = document.getElementById('villageCard');
    if (card) {
      card.style.opacity = '0.45';
      setTimeout(() => {
        document.getElementById('vTag').textContent = d.tag;
        document.getElementById('vTitle').textContent = d.title;
        document.getElementById('vDesc').textContent = d.desc;
        document.getElementById('vStat').textContent = d.stat;
        card.style.opacity = '1';
      }, 110);
    }
    highlightSchoolGraphic(key === 'allahabad' ? null : key);
  };

  document.querySelectorAll('[data-village]').forEach(el => {
    el.addEventListener('click', () => selectVillage(el.dataset.village));
  });

  const waffleGrid = document.getElementById('waffleCohortGrid');
  if (waffleGrid) {
    COHORT_SCHOOLS.forEach(s => {
      for (let i = 0; i < s.dots; i++) {
        const dot = document.createElement('div');
        dot.className = 'waffle-dot';
        dot.style.background = s.color;
        dot.dataset.school = s.key;
        dot.title = `${s.label}: ${s.countStr} students`;
        dot.addEventListener('mouseenter', () => highlightSchoolGraphic(s.key));
        dot.addEventListener('mouseleave', () => highlightSchoolGraphic(null));
        dot.addEventListener('click', () => selectVillage(s.key));
        waffleGrid.appendChild(dot);
      }
    });
  }
  document.querySelectorAll('.donut-seg, .enrol-legend-item').forEach(el => {
    el.addEventListener('mouseenter', () => highlightSchoolGraphic(el.dataset.school));
    el.addEventListener('mouseleave', () => highlightSchoolGraphic(null));
    el.addEventListener('click', () => selectVillage(el.dataset.school));
  });

  // 7. Interactive Donation Currency, Frequency & Zakat Calculator
  const RATES = {
    PKR: { sym: 'PKR ', rate: 1 },
    USD: { sym: '~$', rate: 1 / 278 },
    GBP: { sym: '~£', rate: 1 / 352 }
  };
  let state = {
    curr: 'PKR',
    freq: 'monthly',
    fund: 'Sadaqah / General',
    pkr: 15000,
    impact: 'Supports an entire clinic day of free consultations and three-day medicine courses for 80–100 rural patients in Makhandi.'
  };

  const fmtMoney = (pkr) => {
    const r = RATES[state.curr];
    return r.sym + Math.round(pkr * r.rate).toLocaleString('en-US');
  };

  const syncDonationUI = () => {
    document.querySelectorAll('[data-tier-amt]').forEach(el => {
      el.textContent = fmtMoney(+el.dataset.tierAmt);
    });
    const freqWord = state.freq === 'monthly' ? 'MONTHLY' : 'ONE-TIME';
    const amtStr = fmtMoney(state.pkr);

    const rh = document.getElementById('receiptHeader');
    const ri = document.getElementById('receiptImpact');
    if (rh) rh.textContent = `YOUR ${freqWord} ${state.fund.toUpperCase()} GIFT · ${amtStr}`;
    if (ri) ri.textContent = state.impact;

    const summaryStr = `${state.freq === 'monthly' ? 'Monthly' : 'One-Time'} · ${amtStr} · ${state.fund}`;
    const ps = document.getElementById('pledgeSummaryInput');
    if (ps) ps.value = summaryStr;

    const emailLink = document.getElementById('directEmailLink');
    if (emailLink) {
      const subj = encodeURIComponent(`Donation Pledge to TRUWA (${summaryStr})`);
      const body = encodeURIComponent(`Assalam-o-Alaikum TRUWA team,\n\nI would like to contribute ${amtStr} (${state.freq === 'monthly' ? 'Monthly' : 'One-Time'} · ${state.fund}).\n\nPlease reply with donation coordination details.\n\nThank you.`);
      emailLink.href = `mailto:info@ruraluplift.org?subject=${subj}&body=${body}`;
    }
  };

  document.querySelectorAll('.curr-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.curr = btn.dataset.curr;
      document.querySelectorAll('.curr-btn').forEach(b => b.classList.toggle('active', b.dataset.curr === state.curr));
      syncDonationUI();
    });
  });

  document.querySelectorAll('.tier-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.tier-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.pkr = +card.dataset.pkr;
      state.impact = card.dataset.impact;
      syncDonationUI();
    });
  });

  document.querySelectorAll('.freq-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.freq = btn.dataset.freq;
      document.querySelectorAll('.freq-btn').forEach(b => b.classList.toggle('active', b === btn));
      syncDonationUI();
    });
  });

  document.querySelectorAll('.fund-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.fund = btn.dataset.fund;
      document.querySelectorAll('.fund-btn').forEach(b => b.classList.toggle('active', b === btn));
      syncDonationUI();
    });
  });

  document.querySelectorAll('.channel-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.channel-tab').forEach(t => t.classList.toggle('active', t === tab));
      ['pledge', 'email'].forEach(id => {
        const pane = document.getElementById('pane-' + id);
        if (pane) pane.style.display = (id === tab.dataset.tab) ? 'block' : 'none';
      });
    });
  });

  syncDonationUI();

  // 8. Google Apps Script Form Submission (saves to Google Sheet + sends email alert)
  const FORMS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxfvjx-_i59zpfGAJ7UAnsOmJ9ngUbzAMdBWHnRfWOjHyw17DZ2OlStaMrmbLyN7jQb/exec';

  document.querySelectorAll('form[data-truwa-form]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const okBox = form.parentElement.querySelector('.form-success');
      const errBox = form.parentElement.querySelector('.form-error');
      const origLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      if (okBox) okBox.style.display = 'none';
      if (errBox) errBox.style.display = 'none';

      try {
        const fd = new FormData(form);
        const payload = {};
        fd.forEach((v, k) => { payload[k] = v; });
        payload.form_name = payload.form_name || form.dataset.truwaForm || form.getAttribute('name') || '';
        payload.page_url = window.location.href;

        const res = await fetch(FORMS_ENDPOINT, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });

        let data = null;
        try { data = await res.json(); } catch { data = null; }

        if (res.ok && data && data.ok) {
          form.reset();
          syncDonationUI();
          if (okBox) okBox.style.display = 'block';
        } else {
          if (errBox) errBox.style.display = 'block';
        }
      } catch {
        if (errBox) errBox.style.display = 'block';
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
      }
    });
  });

  // 9. Documentary Photo Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCap');
  const lbClose = document.getElementById('lightboxClose');
  if (lb && lbImg && lbCap) {
    document.querySelectorAll('.lightbox-trigger').forEach(img => {
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = img.dataset.caption || img.alt;
        lb.classList.add('open');
      });
    });
    const closeLb = () => lb.classList.remove('open');
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
  }

  // Footer dynamic year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
