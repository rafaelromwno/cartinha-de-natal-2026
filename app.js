import confetti from "canvas-confetti";
import { content } from "./content.js";
import { createScene } from "./scene.js";
import { createMusic } from "./music.js";

const $ = (selector) => document.querySelector(selector);
const element = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

function placeholderPhoto(label) {
  const canvas = element("canvas", { width: 600, height: 600 });
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 600, 600);
  gradient.addColorStop(0, "#2c4a7c");
  gradient.addColorStop(1, "#a8232f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, 600);
  ctx.fillStyle = "#fbf4e6";
  ctx.textAlign = "center";
  ctx.font = "160px serif";
  ctx.fillText("📷", 300, 300);
  ctx.font = "54px Georgia";
  ctx.fillText(label, 300, 430);
  return canvas.toDataURL("image/jpeg", 0.85);
}

const lightbox = $("#lightbox");
function showPhoto(src) {
  lightbox.querySelector("img").src = src;
  lightbox.showModal();
}

$("#env-to").textContent = content.envelope.para;
$("#env-from").textContent = content.envelope.de;
$("#title").textContent = content.hero.titulo;
$("#subtitle").textContent = content.hero.subtitulo;

const revealOnScroll = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach((entry) => entry.target.classList.add("seen"));
}, { threshold: 0.2 });

content.retrospectiva.forEach((moment) => {
  const src = moment.foto || placeholderPhoto(moment.titulo);
  const photo = element("button", { type: "button", className: "polaroid", onclick: () => showPhoto(src) },
    element("img", { src, alt: moment.titulo }));
  const item = element("li", {},
    element("p", { className: "when", textContent: moment.quando }),
    element("h3", { textContent: moment.titulo }),
    element("p", { textContent: moment.texto }),
    photo);
  $("#timeline").append(item);
  revealOnScroll.observe(item);
});

const pages = content.carta.map((page, i) => {
  const node = element("article", { className: "page" },
    element("h3", { textContent: page.titulo }),
    ...page.paragrafos.map((text) => element("p", { textContent: text })));
  if (page.assinatura) node.append(element("p", { className: "signature", textContent: page.assinatura }));
  node.style.zIndex = content.carta.length - i;
  return node;
});
$("#book").append(...pages);

let currentPage = 0;
function turnTo(index) {
  currentPage = Math.max(0, Math.min(pages.length - 1, index));
  pages.forEach((page, i) => {
    page.classList.toggle("flipped", i < currentPage);
    page.inert = i !== currentPage;
  });
  $("#prev").disabled = currentPage === 0;
  $("#next").disabled = currentPage === pages.length - 1;
  $("#page-count").textContent = `${currentPage + 1} de ${pages.length}`;
}
$("#prev").onclick = () => turnTo(currentPage - 1);
$("#next").onclick = () => turnTo(currentPage + 1);
turnTo(0);

const party = () => confetti({
  particleCount: 140, spread: 90, origin: { y: 0.65 }, zIndex: 40,
  colors: ["#e8c27a", "#a8232f", "#2f7d4f", "#fbf4e6"],
  disableForReducedMotion: true,
});

content.recados.forEach((note) => {
  const gift = element("button", { type: "button", className: "gift" },
    element("strong", { textContent: note.nome }),
    element("span", { textContent: note.texto }));
  gift.onclick = () => {
    if (gift.classList.toggle("open")) party();
  };
  $("#gifts").append(gift);
});
$("#celebrate").onclick = party;

const music = createMusic();
const musicButton = $("#music");
function setMusic(on) {
  on ? music.play() : music.stop();
  musicButton.setAttribute("aria-pressed", String(on));
}
musicButton.onclick = () => setMusic(musicButton.getAttribute("aria-pressed") !== "true");

$("#envelope").onclick = () => {
  if ($("#envelope").classList.contains("open")) return;
  $("#envelope").classList.add("open");
  setMusic(true);
  setTimeout(() => {
    $("#intro").classList.add("gone");
    document.body.classList.remove("closed");
    party();
  }, 1600);
};

createScene($("#scene"), content.fotosDaArvore.map((src, i) => src || placeholderPhoto(`Foto ${i + 1}`)), showPhoto);
