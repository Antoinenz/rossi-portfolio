const button = document.querySelector(".burger");
const nav = document.querySelector(".nav_horizontal");
const small = matchMedia("(max-width: 980px)");
function show(open) {
  button.classList.toggle("cmenu", open);
  button.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
  nav.classList.toggle("closed", !open);
}
function fit() {
  button.style.display = small.matches ? "block" : "none";
  nav.style.top = small.matches ? document.querySelector("#header").offsetHeight + "px" : "";
  if (!small.matches) show(false);
}
button.addEventListener("click", () => show(!nav.classList.contains("open")));
addEventListener("resize", fit);
fit();
