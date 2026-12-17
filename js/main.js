/* ==========================================================================
   ATELIER NACRE — interactions & animations
   GSAP + ScrollTrigger + Lenis (CDN), le reste en JavaScript vanilla.
   Tout fonctionne sans les librairies (repli propre) et sans animation
   si l'utilisateur a activé « réduire les animations ».
   ========================================================================== */
(() => {
  'use strict';

  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !reduce && !!(window.gsap && window.ScrollTrigger);

  if (hasGSAP) window.__anMotion = true;
  else root.classList.remove('has-motion');

  /* Courbe imposée par la DA : cubic-bezier(0.22, 1, 0.36, 1) */
  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = t => ((ax * t + bx) * t + cx) * t;
    const sy = t => ((ay * t + by) * t + cy) * t;
    const dx = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const err = sx(t) - x, der = dx(t);
        if (Math.abs(err) < 1e-5 || Math.abs(der) < 1e-6) break;
        t -= err / der;
      }
      return sy(Math.min(1, Math.max(0, t)));
    };
  };
  const EASE = bezier(0.22, 1, 0.36, 1);

  /* ---------- Préchargeur : marqué comme vu pour la session ---------- */
  const showPre = root.classList.contains('show-preload');
  try { sessionStorage.setItem('an-seen', '1'); } catch (e) {}
  const START = showPre ? 1.3 : 0.1;
  if (showPre) setTimeout(() => root.classList.remove('show-preload'), 1700);

  /* ---------- Scroll fluide (Lenis) ---------- */
  let lenis = null;
  if (hasGSAP && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const header = $('[data-header]');
  const headerOffset = () => (header ? header.offsetHeight : 0) + 8;

  const scrollToEl = (el) => {
    if (lenis) lenis.scrollTo(el, { offset: -headerOffset(), duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    /* Accessibilité : le focus suit l'ancre */
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  /* ---------- Header qui se réduit au scroll ---------- */
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile plein écran ---------- */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  let menuTimer;

  const openMenu = () => {
    clearTimeout(menuTimer);
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    root.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    $('.burger__label', burger).textContent = 'Fermer';
    d.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    setTimeout(() => { const first = $('a', menu); if (first) first.focus(); }, 350);
  };
  const closeMenu = (returnFocus = false) => {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    root.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    $('.burger__label', burger).textContent = 'Menu';
    d.body.style.overflow = '';
    if (lenis) lenis.start();
    menuTimer = setTimeout(() => { menu.hidden = true; }, 800);
    if (returnFocus) burger.focus();
  };

  if (burger && menu) {
    burger.addEventListener('click', () => (menu.classList.contains('is-open') ? closeMenu() : openMenu()));
    d.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeMenu(true);
      /* Piège à focus simple : burger + liens du menu */
      if (e.key === 'Tab') {
        const items = [burger, ...$$('a', menu)];
        const i = items.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) closeMenu(); });
  }

  /* ---------- Liens d'ancre (même page) ---------- */
  const giftSelect = () => {
    const sel = $('#f-soin');
    if (sel) sel.value = 'Bon cadeau';
  };

  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    const target = d.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    if (a.hasAttribute('data-gift')) giftSelect();
    const wasOpen = menu && menu.classList.contains('is-open');
    closeMenu();
    setTimeout(() => scrollToEl(target), wasOpen ? 350 : 0);
    history.pushState(null, '', url.hash);
  });

  /* Arrivée depuis un lien « ?soin=bon-cadeau » */
  if (new URLSearchParams(location.search).get('soin') === 'bon-cadeau') giftSelect();

  /* ---------- Accordéons (soins + FAQ) ---------- */
  let refreshTimer;
  const refreshST = () => {
    if (!hasGSAP) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => window.ScrollTrigger.refresh(), 650);
  };

  $$('.soin__head, .faq__item button').forEach((btn) => {
    const panel = d.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
      refreshST();
    });
  });

  /* ---------- Image qui suit le curseur (desktop, liste des soins) ---------- */
  const list = $('[data-soins]');
  const cursor = $('[data-cursor-media]');
  if (list && cursor && finePointer && !reduce && matchMedia('(min-width: 1024px)').matches) {
    const inner = $('.cursor-media__inner', cursor);
    cursor.classList.add('is-active');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = null, visible = false;
    const w = () => cursor.offsetWidth, h = () => cursor.offsetHeight;

    const loop = () => {
      cx += (x - cx) * 0.12;
      cy += (y - cy) * 0.12;
      const tilt = Math.max(-6, Math.min(6, (x - cx) * 0.04));
      cursor.style.transform = `translate3d(${cx - w() / 2 + 40}px, ${cy - h() / 2}px, 0) rotate(${tilt}deg)`;
      raf = (visible || Math.abs(x - cx) > 0.5) ? requestAnimationFrame(loop) : null;
    };

    list.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    $$('.soin', list).forEach((item) => {
      item.addEventListener('pointerenter', () => {
        if (!matchMedia('(min-width: 1024px)').matches) return;
        const img = item.dataset.img;
        if (img) {
          inner.className = 'cursor-media__inner';
          inner.style.backgroundImage = `url("${img}")`;
        } else {
          inner.style.backgroundImage = '';
          inner.className = `cursor-media__inner ph ph--${item.dataset.ph || 1}`;
        }
        visible = true;
        cursor.classList.add('is-visible');
        if (!raf) raf = requestAnimationFrame(loop);
      });
    });
    list.addEventListener('pointerleave', () => {
      visible = false;
      cursor.classList.remove('is-visible');
    });
  }

  /* ---------- Témoignages : boucle infinie (copie masquée aux lecteurs d'écran) ---------- */
  const avisTrack = $('.avis__track');
  if (avisTrack && !reduce) {
    $$('.quote', avisTrack).forEach((q) => {
      const clone = q.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      avisTrack.appendChild(clone);
    });
  }

  /* ---------- Modale mentions légales ---------- */
  const modal = $('#mentions');
  if (modal && typeof modal.showModal === 'function') {
    $$('[data-open-mentions]').forEach((b) => b.addEventListener('click', () => {
      modal.showModal();
      if (lenis) lenis.stop();
    }));
    $$('[data-close-mentions]').forEach((b) => b.addEventListener('click', () => modal.close()));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', () => { if (lenis) lenis.start(); });
  }

  /* ---------- Formulaire (Formspree) ---------- */
  const form = $('[data-form]');
  if (form) {
    const status = $('[data-form-status]', form);
    const messages = {
      nom: 'Indiquez votre nom pour que l\'on sache qui rappeler.',
      telephone: 'Indiquez un numéro de téléphone complet (10 chiffres).',
      soin: 'Choisissez un soin, ou « conseillez-moi ».'
    };

    const setError = (field, msg) => {
      const wrap = field.closest('.field');
      let err = $('.error', wrap);
      if (msg) {
        wrap.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        if (!err) {
          err = d.createElement('p');
          err.className = 'error';
          err.id = field.id + '-err';
          wrap.appendChild(err);
        }
        err.textContent = msg;
        const desc = (field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
        if (!desc.includes(err.id)) field.setAttribute('aria-describedby', [...desc, err.id].join(' '));
      } else {
        wrap.classList.remove('is-invalid');
        field.removeAttribute('aria-invalid');
        if (err) err.remove();
      }
    };

    $$('[required]', form).forEach((f) => {
      /* Effacement pendant la saisie (pas au blur : le bouton bougerait sous le doigt) */
      f.addEventListener('input', () => { if (f.closest('.is-invalid') && f.checkValidity() && f.value.trim()) setError(f, ''); });
      f.addEventListener('change', () => { if (f.checkValidity()) setError(f, ''); });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status';
      status.textContent = '';

      let firstInvalid = null;
      $$('[required]', form).forEach((f) => {
        const ok = f.value.trim() !== '' && f.checkValidity();
        setError(f, ok ? '' : messages[f.name]);
        if (!ok && !firstInvalid) firstInvalid = f;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      /* Maquette non reliée : message explicite au lieu d'une erreur */
      if (form.action.includes('VOTRE_ID')) {
        status.textContent = 'Maquette : le formulaire n\'est pas encore relié à Formspree (remplacer VOTRE_ID, voir README).';
        return;
      }

      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      $('span', btn).textContent = 'Envoi…';
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.classList.add('is-ok');
        status.textContent = 'Merci, votre demande est bien partie. Nous vous rappelons dans la journée (du mardi au samedi).';
      } catch (err) {
        status.classList.add('is-error');
        status.textContent = 'L\'envoi n\'a pas abouti. Appelez-nous directement au 05 63 00 00 00.';
      } finally {
        btn.disabled = false;
        $('span', btn).textContent = 'Envoyer la demande';
      }
    });
  }

  /* ---------- Page « Carte des soins » : filtres ---------- */
  const filters = $$('[data-filter]');
  const groups = $$('[data-cat]');
  if (filters.length && groups.length) {
    const apply = (cat, updateHash) => {
      if (!filters.some(f => f.dataset.filter === cat)) cat = 'tout';
      filters.forEach(f => f.setAttribute('aria-pressed', String(f.dataset.filter === cat)));
      groups.forEach(g => { g.hidden = cat !== 'tout' && g.dataset.cat !== cat; });
      const count = $('[data-filter-count]');
      if (count) {
        const n = groups.filter(g => !g.hidden).reduce((s, g) => s + $$('.carte__row', g).length, 0);
        count.textContent = `${n} soins affichés`;
      }
      if (updateHash) history.replaceState(null, '', cat === 'tout' ? location.pathname : '#' + cat);
      if (hasGSAP) {
        window.ScrollTrigger.refresh();
        gsap.fromTo(groups.filter(g => !g.hidden), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.06, ease: EASE });
      }
    };
    filters.forEach(f => f.addEventListener('click', () => apply(f.dataset.filter, true)));
    apply(location.hash.slice(1) || 'tout', false);
  }

  /* ---------- Année du pied de page ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ======================================================================
     ANIMATIONS GSAP
     ====================================================================== */
  if (!hasGSAP) return;

  gsap.registerPlugin(window.ScrollTrigger);
  gsap.defaults({ ease: EASE });

  const lines = el => $$('.line > span', el);

  /* Style d'apparition « filet puis fondu » :
     un trait fin se dessine de gauche à droite, puis le texte apparaît sur place.
     Aucun flou, aucun déplacement vertical. */
  const addFilet = (el) => {
    const f = d.createElement('span');
    f.className = 'filet';
    f.setAttribute('aria-hidden', 'true');
    el.prepend(f);
    return f;
  };
  const titleTl = (el, opts) => gsap.timeline(opts)
    .to(addFilet(el), { scaleX: 1, duration: 0.9 })
    .to(lines(el), { opacity: 1, duration: 1.3, stagger: 0.2 }, 0.55);

  /* Hero : au chargement, après le préchargeur */
  const hero = $('.hero, .page-hero');
  if (hero) {
    const heroTitle = $('[data-anim]', hero);
    if (heroTitle) titleTl(heroTitle, { delay: START });
    gsap.to($$('.hero__eyebrow, .hero__text, .hero__legend, .page-hero__text', hero), { opacity: 1, duration: 1.3, stagger: 0.12, delay: START + 0.9 });
    gsap.to($$('[data-reveal-media] .media__inner', hero), { opacity: 1, duration: 1.6, stagger: 0.25, delay: START + 0.3 });
  }

  /* Quelques titres choisis seulement (attribut data-anim) : filet puis fondu au défilement.
     Le reste du site est affiché tel quel, sans animation. */
  $$('[data-anim]').forEach((el) => {
    if (hero && hero.contains(el)) return;
    titleTl(el, { scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  /* Recalcul une fois les polices et images chargées */
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => window.ScrollTrigger.refresh());
  window.addEventListener('load', () => window.ScrollTrigger.refresh());
})();
