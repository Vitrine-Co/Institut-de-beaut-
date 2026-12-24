/* Atelier Nacre : nuancier, choix du soin, statut du jour, formulaire de démonstration */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Nuancier : la teinte choisie colore les ongles, le site et la demande ---- */
  const garder = v => { try { return v ? sessionStorage.setItem('vernis', v) : sessionStorage.getItem('vernis'); } catch { return null; } };
  const appliquer = radio => {
    garder(radio.value);
    document.documentElement.dataset.teinte = radio.value;
    $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--c').trim();
    $('#mot').textContent = radio.dataset.mot;
    $('#recap').textContent = $('#champ-vernis').value = radio.dataset.nom;
  };
  $$('[name=teinte]').forEach(r => r.addEventListener('change', () => appliquer(r)));
  // Au retour arrière, le navigateur peut garder un autre choix coché.
  addEventListener('pageshow', () => { const g = garder() && $(`[name=teinte][value="${garder()}"]`); if (g) g.checked = true; const r = $('[name=teinte]:checked'); if (g || r.value !== document.documentElement.dataset.teinte) appliquer(r); lierVernis(); });
  // Le vernis n'accompagne la demande que pour un soin des ongles.
  const lierVernis = () => { const o = $('#soin').selectedOptions[0], non = o.parentElement.label !== 'Ongles, mains et pieds' || /^(Manucure sans|Dépose et soin)/.test(o.value); $('#ligne-vernis').hidden = $('#champ-vernis').disabled = non; $('#l-detail').textContent = o.value === 'Bon cadeau' ? 'Quel montant ou quel soin, et pour qui ?' : 'Un détail à nous dire ? (facultatif)'; };
  $('#soin').addEventListener('change', lierVernis);

  /* ---- Carte : familles à ouvrir, ou soins triés par durée ---- */
  const zone = $('.s-liste'), temps = $$('#temps button');
  const noms = { 20: '20 minutes ou moins', 30: 'De 30 à 35 minutes', 45: 'De 45 à 50 minutes', 60: 'Une heure', 75: 'Plus d’une heure' };
  const montrer = t => {
    let n = 0;
    $$('.famille').forEach(fam => {
      let vus = 0;
      $$('li', fam).forEach(li => { li.hidden = !!t && li.dataset.t !== t; if (!li.hidden) vus++; });
      fam.hidden = !vus;
      if (!fam.hidden) n += vus;
      // Toute la carte : familles repliées, sauf la première sur grand écran
      fam.open = !!t || (innerWidth > 760 && fam.dataset.f === 'visage');
      $('summary span', fam).hidden = !!t;
    });
    zone.classList.toggle('filtre', !!t);
    zone.classList.toggle('toute', !t);
    temps.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
    $('#etat').textContent = `${t ? noms[t] + ' : ' : ''}${n} soins${t ? ' possibles' : ''}, prix TTC, accueil compris.`;
  };
  $('#temps').hidden = false;
  temps.forEach(b => b.addEventListener('click', () => { montrer(b.dataset.t); if (innerWidth <= 760) $('#temps').scrollIntoView(); }));
  montrer('');
  $$('[data-soin]').forEach(a => a.addEventListener('click', () => { if ($('#merci')) $('#merci button').click(); $('#soin').value = a.dataset.soin; lierVernis(); signaler($('#soin'), ''); }));

  /* ---- Menu ---- */
  const menu = $('.menu');
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });

  /* ---- Ouvert ou fermé, à l'heure de Castres, jours fériés compris ---- */
  const heures = [null, null, [570, 1140], [570, 1140], [570, 1140], [570, 1140], [540, 1020]];
  const jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const ferie = d => {
    const a = d.getUTCFullYear(), md = `${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].includes(md)) return true;
    const c = Math.floor(a / 100), g = a % 19, h = (c - (c >> 2) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const l = i - (a + (a >> 2) + i + 2 - c + (c >> 2)) % 7, m = 3 + Math.floor((l + 40) / 44);
    const paques = Date.UTC(a, m - 1, l + 28 - 31 * (m >> 2));
    return [1, 39, 50].some(n => paques + n * 864e5 === d.getTime());
  };
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
  const jour0 = Date.UTC(p.year, p.month - 1, p.day), minute = p.hour * 60 + p.minute;
  const horaire = n => { const d = new Date(jour0 + n * 864e5); return ferie(d) ? null : heures[d.getUTCDay()]; };
  const dit = m => `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 : ''}`;
  const auj = horaire(0);
  let texte;
  if (auj && minute >= auj[0] && minute < auj[1]) texte = `Ouvert aujourd’hui jusqu’à ${dit(auj[1])}`;
  else {
    let n = auj && minute < auj[0] ? 0 : 1;
    while (!horaire(n)) n++;
    const quand = n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : jours[new Date(jour0 + n * 864e5).getUTCDay()];
    texte = `Fermé pour l’instant, ouvre ${quand} à ${dit(horaire(n)[0])}`;
  }
  $('#statut').textContent = texte;
  const ligne = $$('[data-j]').find(l => l.dataset.j.split(' ').includes(String(new Date(jour0).getUTCDay())));
  if (ligne) ligne.classList.add('jour');
  if (ferie(new Date(jour0)) && ligne) $('td', ligne).textContent = 'fermé aujourd’hui (férié)';

  /* ---- Formulaire : démonstration, rien n'est envoyé ----
     Vrai site : ajouter action="https://formspree.io/f/…" method="POST" et un champ caché _gotcha. */
  const form = $('#form');
  function signaler(champ, msg) {
    const id = 'e-' + champ.id;
    let e = document.getElementById(id);
    if (!msg) { if (e) e.remove(); champ.removeAttribute('aria-invalid'); champ.removeAttribute('aria-describedby'); return; }
    if (!e) { e = document.createElement('p'); e.id = id; e.className = 'erreur'; (champ.id === 'jour' ? champ.closest('.quand') : champ)[champ.id === 'jour' ? 'append' : 'after'](e); }
    e.textContent = msg; champ.setAttribute('aria-invalid', 'true'); champ.setAttribute('aria-describedby', id);
  }
  const regles = {
    soin: v => v ? '' : 'Choisissez un soin, ou « Conseillez-moi ».',
    jour: v => {
      if (!v) return '';
      const d = new Date(v + 'T00:00:00Z');
      if (d.getTime() < jour0) return 'Cette date est passée. Choisissez un autre jour.';
      return ferie(d) || !heures[d.getUTCDay()] ? 'L’institut est fermé ce jour-là. Choisissez du mardi au samedi, hors jours fériés.' : '';
    },
    prenom: v => v.trim() ? '' : 'Indiquez votre prénom.',
    tel: v => /^(?:\+33|0033|0)[1-9]\d{8}$/.test(v.replace(/[\s.()-]/g, '')) ? '' : 'Indiquez un numéro à 10 chiffres, par exemple 06 12 34 56 78.'
  };
  $('#jour').min = new Date(jour0).toISOString().slice(0, 10);
  const verifier = id => { const c = document.getElementById(id), m = regles[id](c.value); signaler(c, m); return !m; };
  Object.keys(regles).forEach(id => document.getElementById(id).addEventListener('input', e => { if (id === 'jour') return void (e.target.value.startsWith('2') && verifier(id));
    if (e.target.hasAttribute('aria-invalid') && !regles[id](e.target.value)) signaler(e.target, ''); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const faux = ['soin', 'prenom', 'tel', 'jour'].filter(id => !verifier(id));
    if (faux.length) { document.getElementById(faux[0]).focus(); return; }
    // Confirmation à la place du formulaire, toujours visible au-dessus de la barre du bas
    const merci = document.createElement('div');
    merci.className = 'merci'; merci.tabIndex = -1; merci.id = 'merci';
    merci.innerHTML = '<h3>Votre demande est prête</h3><p>Démonstration : sur le vrai site, votre demande arriverait directement à l’institut. Rien n’a été envoyé.</p><button class="bouton" type="button">Faire une autre demande</button>';
    $('button', merci).addEventListener('click', () => { merci.remove(); form.hidden = false; form.reset(); $('#recap').textContent = $('#champ-vernis').value; lierVernis(); $('#soin').focus(); });
    form.hidden = true; form.after(merci); merci.focus({ preventScroll: true }); merci.scrollIntoView({ block: 'center' });
  });
})();
