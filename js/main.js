// =========================================================
// RÉGLAGE : demandes du mémoire
// Pour recevoir les adresses e-mail, créez un formulaire gratuit
// sur https://formspree.io puis collez son adresse ci-dessous,
// par exemple : "https://formspree.io/f/abcdwxyz"
// Tant que c'est vide, la demande ouvre un e-mail prérempli
// adressé à imarbacher@hotmail.fr.
// =========================================================
var ADRESSE_FORMULAIRE_MEMOIRE = "";
var EMAIL_CONTACT = "imarbacher@hotmail.fr";

(function () {
  // ---- Menu mobile ----
  var header = document.querySelector('.site-header');
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('menu');

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Onglet actif selon la section visible ----
  var links = menu ? Array.prototype.slice.call(menu.querySelectorAll('a')) : [];
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (l) { l.classList.remove('active'); });
          map[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) obs.observe(s);
    });
  }

  // ---- Ouvre le bon menu déroulant quand on arrive par un lien (#femme, #drainage…) ----
  function openFromHash() {
    var id = location.hash.slice(1);
    var el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // ---- Fenêtre « Recevoir le mémoire » ----
  var dialog = document.getElementById('memoire-dialog');
  var form = document.getElementById('memoire-form');
  var erreur = document.getElementById('memoire-erreur');

  function showStep(name) {
    form.querySelectorAll('.form-step').forEach(function (s) { s.hidden = s.dataset.step !== name; });
  }
  function ouvrir() {
    showStep('form');
    erreur.hidden = true;
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    var champ = document.getElementById('memoire-email');
    if (champ) champ.focus();
  }
  function fermer() {
    if (dialog.close) dialog.close(); else dialog.removeAttribute('open');
  }

  document.querySelectorAll('[data-open-memoire]').forEach(function (b) {
    b.addEventListener('click', ouvrir);
  });
  dialog.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', fermer);
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) fermer(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email.value.trim();
    var nom = form.nom.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      erreur.textContent = "Vérifiez votre adresse e-mail : elle semble incomplète.";
      erreur.hidden = false; return;
    }
    if (!form.consentement.checked) {
      erreur.textContent = "Cochez la case d'accord pour que je puisse vous envoyer le document.";
      erreur.hidden = false; return;
    }
    erreur.hidden = true;

    if (ADRESSE_FORMULAIRE_MEMOIRE) {
      var bouton = form.querySelector('button[type="submit"]');
      bouton.disabled = true;
      fetch(ADRESSE_FORMULAIRE_MEMOIRE, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: nom, email: email, demande: 'Mémoire fin de vie (PDF)' })
      }).then(function (r) {
        if (!r.ok) throw new Error();
        form.reset(); showStep('done');
      }).catch(function () {
        erreur.textContent = "L'envoi n'a pas abouti. Réessayez, ou écrivez-moi à " + EMAIL_CONTACT + ".";
        erreur.hidden = false;
      }).then(function () { bouton.disabled = false; });
    } else {
      // Sans service de formulaire : ouvre un e-mail prérempli
      var sujet = encodeURIComponent('Demande du mémoire (PDF)');
      var corps = encodeURIComponent('Bonjour,\n\nJe souhaiterais recevoir votre mémoire sur l\'accompagnement en fin de vie.\n\n' + (nom ? nom + '\n' : '') + email);
      window.location.href = 'mailto:' + EMAIL_CONTACT + '?subject=' + sujet + '&body=' + corps;
      form.querySelector('.form-done').textContent = "Votre messagerie va s'ouvrir avec un e-mail prérempli : il vous suffit de l'envoyer. Sinon, écrivez-moi à " + EMAIL_CONTACT + ".";
      showStep('done');
    }
  });

  var y = document.getElementById('annee');
  if (y) y.textContent = new Date().getFullYear();
})();
