/* Choix de la version, puis interactions de la version légère.
   Écrit en JavaScript ancien (ES5) : ce fichier doit s'exécuter partout. */
(function (w, d) {
  var html = d.documentElement, moderne = false, i;
  try {
    new Function("a", "return a?.b ?? [...a]");
    moderne = !!(w.CSS && CSS.supports && CSS.supports("color", "var(--a)") && CSS.supports("display", "grid") &&
      CSS.supports("width", "clamp(1px, 2vw, 3px)") && CSS.supports("inset", "0") && w.IntersectionObserver) &&
      Object.prototype.toString.call(w.operamini) !== "[object OperaMini]";
  } catch (e) { moderne = false; }
  if (moderne) return;

  html.className += " basic";
  var liens = d.getElementsByTagName("link"), base = "css/";
  for (i = 0; i < liens.length; i++) {
    var href = liens[i].getAttribute("href") || "";
    if (/css\/(style|vitrine)\.css$/.test(href)) {
      base = href.replace(/[^\/]+$/, "");
      liens[i].media = "not all";
      liens[i].disabled = true;
    }
  }
  d.write('<link rel="stylesheet" href="' + base + 'legacy.css">');

  function val(id) { return (d.getElementById(id).value || "").replace(/^\s+|\s+$/g, ""); }

  function contact() {
    var form = d.getElementById("contact-form");
    if (!form) return;
    var boutons = form.getElementsByTagName("button");
    function envoyer(email) {
      return function () {
        var nom = val("nom"), profil = val("profil"), tel = val("tel"), msg = val("message");
        if (!nom || !profil || !msg) { alert("Merci de remplir votre nom, votre profil et votre message."); return false; }
        var t = encodeURIComponent("Bonjour MBMSport Agency,\n\nNom : " + nom + "\nProfil : " + profil + (tel ? "\nTéléphone : " + tel : "") + "\n\n" + msg);
        w.location.href = email
          ? "mailto:magnificatbalubamuzuy@gmail.com?subject=" + encodeURIComponent("Contact site – " + profil) + "&body=" + t
          : "https://wa.me/243826805775?text=" + t;
        return false;
      };
    }
    for (var b = 0; b < boutons.length; b++) boutons[b].onclick = envoyer(boutons[b].getAttribute("data-channel") === "email");
  }

  function fiche() {
    var lecteur = d.getElementById("lecteur"), video = d.getElementById("video-joueur");
    if (lecteur) {
      var img = lecteur.getElementsByTagName("img")[0], choix = lecteur.getElementsByTagName("select")[0];
      var btns = lecteur.getElementsByTagName("button"), chemin = lecteur.getAttribute("data-base");
      var montrer = function (n) {
        if (n < 1 || n > choix.options.length) return;
        choix.selectedIndex = n - 1;
        img.src = chemin + (n < 10 ? "0" + n : n) + ".jpg";
        img.alt = "Dossier, page " + choix.options[n - 1].text;
      };
      var aller = function (pas) { return function () { montrer(choix.selectedIndex + 1 + pas); return false; }; };
      choix.onchange = function () { montrer(choix.selectedIndex + 1); };
      for (var b = 0; b < btns.length; b++) {
        var pas = parseInt(btns[b].getAttribute("data-pas"), 10);
        if (pas) btns[b].onclick = aller(pas);
      }
      lecteur.oncontextmenu = function () { return false; };
    }
    if (video) {
      var src = video.getElementsByTagName("source")[0], a = d.createElement("a"), p = d.createElement("p");
      a.href = src ? src.getAttribute("src") : "";
      a.className = "btn";
      a.appendChild(d.createTextNode("Ouvrir la vidéo"));
      p.appendChild(a);
      video.parentNode.insertBefore(p, video.nextSibling);
    }
  }

  var avant = w.onload;
  w.onload = function () { if (avant) avant(); contact(); fiche(); };
})(window, document);
