/* Fiche joueur : lecteur du dossier et repères vidéo.
   Les pages sont des images filigranées ; le PDF original n'est jamais mis en ligne. */
document.addEventListener("DOMContentLoaded", () => {
  // Version légère active (voir legacy.js) : ne rien animer
  if (document.documentElement.classList.contains("basic")) return;
  const lecteur = document.getElementById("lecteur");
  if (lecteur) {
    const img = lecteur.querySelector(".lecteur-page img");
    const select = lecteur.querySelector("select");
    const dialog = lecteur.querySelector("dialog");
    const grand = dialog.querySelector("img");
    const pas = [...lecteur.querySelectorAll("[data-pas]")];
    const total = select.options.length;
    const joueur = document.querySelector("h1").textContent.replace(/([a-z])([A-Z])/g, "$1 $2");
    const url = n => `${lecteur.dataset.base}${String(n).padStart(2, "0")}.jpg`;

    const afficher = n => {
      if (n < 1 || n > total) return;
      select.value = String(n);
      img.src = url(n);
      img.alt = `Dossier de ${joueur}, page ${select.options[n - 1].text}`;
      pas.forEach(b => { b.disabled = n + Number(b.dataset.pas) < 1 || n + Number(b.dataset.pas) > total; });
      if (n < total) new Image().src = url(n + 1);
    };
    const agrandir = () => { grand.src = img.src; grand.alt = img.alt; dialog.showModal(); };

    pas.forEach(b => b.addEventListener("click", () => afficher(Number(select.value) + Number(b.dataset.pas))));
    select.addEventListener("change", () => afficher(Number(select.value)));
    lecteur.querySelector(".lecteur-page").addEventListener("click", agrandir);
    lecteur.querySelector(".lecteur-zoom").addEventListener("click", agrandir);
    dialog.querySelector(".lecteur-fermer").addEventListener("click", () => dialog.close());
    lecteur.addEventListener("contextmenu", e => e.preventDefault());
    pas[0].disabled = true;
  }

  const video = document.getElementById("video-joueur");
  if (video) {
    const reperes = [...document.querySelectorAll(".chapitres button")];
    video.addEventListener("contextmenu", e => e.preventDefault());
    reperes.forEach(b => b.addEventListener("click", () => {
      const aller = () => { video.currentTime = Number(b.dataset.t); };
      if (video.readyState >= 1) aller();
      else video.addEventListener("loadedmetadata", aller, { once: true });
      video.play().catch(() => {});
      if (window.matchMedia("(max-width: 900px)").matches) video.scrollIntoView({ block: "center" });
    }));
    video.addEventListener("timeupdate", () => {
      const actif = reperes.filter(b => Number(b.dataset.t) <= video.currentTime + 0.3).pop();
      reperes.forEach(b => b.setAttribute("aria-current", String(b === actif)));
    });
  }
});
