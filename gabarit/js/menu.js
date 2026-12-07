/* Menu repliable sur téléphone et tablette ; se ferme avec Échap. */
(function () {
  var bouton = document.querySelector(".menu-bouton");
  var menu = document.getElementById("menu");
  if (!bouton || !menu) return;
  var libelle = bouton.querySelector("span");
  function basculer(ouvrir) {
    menu.classList.toggle("ouvert", ouvrir);
    bouton.setAttribute("aria-expanded", ouvrir ? "true" : "false");
    libelle.textContent = ouvrir ? "Fermer" : "Menu";
  }
  bouton.addEventListener("click", function () {
    basculer(!menu.classList.contains("ouvert"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("ouvert")) {
      basculer(false);
      bouton.focus();
    }
  });
})();
