/* =========================================================
   CONFIG : la SEULE partie à modifier
   ========================================================= */
var CONFIG = {
  code: "FAPRONO",   // code promo 1xBet (à remplacer par le code Burkina quand il sera créé)
  lien: "https://2uxnecd9-ej7lb.com/L?tag=d_6516686m_97c_&site=6516686&ad=97",  // lien affilié dédié à pronos-etalons.pro
  googleId: "",      // ID Google Tag Manager (GTM-XXXXXXX) – à remplir à l'étape 7
  banniereOrdi: "/img/banniere-ordi.gif",
  banniereMobile: "/img/banniere-mobile.gif",
  whatsapp: "https://whatsapp.com/channel/0029Vb8ndj9GufIrQJ6QW42e"  // lien de la chaîne WhatsApp (vide = boutons cachés)
};
/* ========================================================= */

(function () {
  var tous = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var propre = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var mesure = function (nom) { if (window.gtag) window.gtag("event", nom, { page: location.pathname }); };

  // Code promo
  tous("[data-code]").forEach(function (el) { el.textContent = CONFIG.code; });

  // Liens partenaires
  tous("a[data-1x]").forEach(function (a) {
    a.href = CONFIG.lien; a.target = "_blank"; a.rel = "sponsored nofollow noopener";
    a.addEventListener("click", function () { mesure("clic_affilie"); });
  });

  // Copier le code
  tous("[data-copie]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ok = function () { var t = b.textContent; b.textContent = "Copié ✓"; setTimeout(function () { b.textContent = t; }, 1700); };
      if (navigator.clipboard) navigator.clipboard.writeText(CONFIG.code).then(ok, ok); else ok();
      mesure("copie_code");
    });
  });

  // Bannières : chaque <div class="pub"></div> (pub-mini = petite bannière)
  function poserPub(z) {
    var mini = z.classList.contains("pub-mini");
    var alt = "1xBet Burkina Faso – code promo " + propre(CONFIG.code);
    z.innerHTML = '<a href="' + propre(CONFIG.lien) + '" target="_blank" rel="sponsored nofollow noopener">' +
      (mini ? '<img src="' + propre(CONFIG.banniereMobile) + '" alt="' + alt + '" loading="lazy" width="300" height="50">'
            : '<picture><source media="(max-width:700px)" srcset="' + propre(CONFIG.banniereMobile) + '">' +
              '<img src="' + propre(CONFIG.banniereOrdi) + '" alt="' + alt + '" loading="lazy" width="750" height="100"></picture>') +
      "</a><small>Publicité · 18 ans et plus</small>";
    z.querySelector("img").onerror = function () { z.innerHTML = ""; };
    z.querySelector("a").addEventListener("click", function () { mesure("clic_banniere"); });
  }
  tous(".pub").forEach(poserPub);

  // Bannière automatique après chaque 2e intertitre des pages de contenu
  tous("[data-pubs-auto]").forEach(function (zone) {
    tous("[data-pubs-auto] > h2").forEach(function (h, i) {
      if (i > 0 && i % 2 === 0 && !(h.previousElementSibling && h.previousElementSibling.classList.contains("pub"))) {
        var d = document.createElement("div"); d.className = "pub"; zone.insertBefore(d, h); poserPub(d);
      }
    });
  });

  // WhatsApp
  if (CONFIG.whatsapp) {
    var svg = '<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.5 2.4 3.6 5.8 5c2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.2-.3-.5-.4z"/></svg>';
    tous("[data-wa]").forEach(function (z) {
      z.innerHTML = '<a class="wa" href="' + propre(CONFIG.whatsapp) + '" target="_blank" rel="noopener">' + svg +
        "<span><b>Chaîne WhatsApp</b><br>Les pronos du jour sur ton téléphone</span></a>";
    });
    var r = document.createElement("a");
    r.className = "wa-rond"; r.href = CONFIG.whatsapp; r.target = "_blank"; r.rel = "noopener";
    r.setAttribute("aria-label", "Chaîne WhatsApp"); r.innerHTML = svg;
    document.body.appendChild(r);
    tous(".wa,.wa-rond").forEach(function (a) { a.addEventListener("click", function () { mesure("clic_whatsapp"); }); });
  }

  // Menu mobile
  var bg = document.querySelector(".burger");
  if (bg) bg.addEventListener("click", function () { document.querySelector(".haut").classList.toggle("nav-ouverte"); });

  // Année
  tous("[data-an]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Contenus publiés depuis /admin (data/site.json)
  var zones = tous("[data-bloc]");
  if (zones.length) {
    fetch("/data/site.json?t=" + Date.now()).then(function (r) { return r.json(); })
      .then(function (d) { zones.forEach(function (z) { remplir(z, d || {}); }); })
      .catch(function () { zones.forEach(function (z) { remplir(z, {}); }); });
  }

  function vide(z, m) { z.innerHTML = '<p class="rien">' + m + "</p>"; }

  function remplir(z, d) {
    var bloc = z.getAttribute("data-bloc");
    var limite = parseInt(z.getAttribute("data-limite") || "0", 10);

    if (bloc === "pronos") {
      var tout = d.pronos || [];
      var montrer = function (liste) {
        if (limite) liste = liste.slice(0, limite);
        if (!liste.length) return vide(z, "Les pronos arrivent très bientôt. Repasse ce soir !");
        z.innerHTML = '<ul class="cartes">' + liste.map(function (p, i) {
          return (i > 0 && i % 3 === 0 ? '<li class="carte-pub"><div class="pub"></div></li>' : "") +
            '<li class="carte-prono"><div class="meta"><span>' + propre(p.date) + "</span><span>" + propre(p.competition) + "</span></div>" +
            '<div class="duel">' + propre(p.match) + "</div>" +
            '<span class="pari">' + propre(p.choix) + (p.cote ? " <em>@ " + propre(p.cote) + "</em>" : "") + "</span>" +
            "<p>" + propre(p.analyse) + "</p></li>";
        }).join("") + "</ul>";
        z.querySelectorAll(".pub").forEach(poserPub);
      };
      var ong = document.querySelector("[data-onglets]");
      if (ong && tout.length) {
        var comps = [];
        tout.forEach(function (p) { if (p.competition && comps.indexOf(p.competition) < 0) comps.push(p.competition); });
        ong.innerHTML = '<button class="on" data-c="">Tous</button>' + comps.map(function (c) {
          return '<button data-c="' + propre(c) + '">' + propre(c) + "</button>";
        }).join("");
        tous("[data-onglets] button").forEach(function (b) {
          b.onclick = function () {
            tous("[data-onglets] button").forEach(function (o) { o.classList.remove("on"); });
            b.classList.add("on");
            var c = b.getAttribute("data-c");
            montrer(c ? tout.filter(function (p) { return p.competition === c; }) : tout);
          };
        });
      }
      montrer(tout);
      return;
    }

    var modeles = {
      "etalons-prochains": { src: "etalons", garde: function (m) { return !m.score; },
        cols: [["date", "Date"], ["match", "Affiche"], ["competition", "Compétition"], ["lieu", "Lieu"]],
        rien: "Le prochain match des Étalons sera annoncé ici." },
      "etalons-scores": { src: "etalons", garde: function (m) { return !!m.score; },
        cols: [["date", "Date"], ["match", "Affiche"], ["score", "Score"], ["competition", "Compétition"]],
        rien: "Les scores seront ajoutés ici." },
      "expatries": { src: "expatries", cols: [["joueur", "Joueur"], ["club", "Club"], ["pays", "Pays"], ["nouvelle", "Dernière nouvelle"]],
        rien: "Le suivi des Étalons à l'étranger arrive bientôt." },
      "fasofoot": { src: "fasofoot", cols: [["journee", "J."], ["match", "Rencontre"], ["score", "Score"]],
        rien: "Les résultats du Fasofoot Ligue 1 arrivent bientôt." }
    };
    var m = modeles[bloc];
    if (!m) return;
    var lignes = (d[m.src] || []).filter(m.garde || function () { return true; });
    if (limite) lignes = lignes.slice(0, limite);
    if (!lignes.length) return vide(z, m.rien);
    z.innerHTML = '<div class="scroll"><table><thead><tr>' +
      m.cols.map(function (c) { return "<th>" + c[1] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      lignes.map(function (l) {
        return "<tr>" + m.cols.map(function (c) { return "<td>" + propre(l[c[0]]) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  // Google Tag Manager / Analytics (seulement si googleId est rempli)
  if (CONFIG.googleId) {
    var gtm = CONFIG.googleId.indexOf("GTM-") === 0;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    if (gtm) window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    else { window.gtag("js", new Date()); window.gtag("config", CONFIG.googleId); }
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/" + (gtm ? "gtm.js" : "gtag/js") + "?id=" + CONFIG.googleId;
    document.head.appendChild(s);
  }
})();
