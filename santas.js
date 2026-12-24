import { animate } from "animejs";

const santaSvg = (face, id) => `
<svg viewBox="0 0 200 290" aria-hidden="true">
  <defs>
    <clipPath id="head-${id}"><path d="M40 35H160V120Q158 165 100 170Q42 165 40 120Z"/></clipPath>
  </defs>
  <ellipse cx="100" cy="278" rx="66" ry="9" fill="#0004"/>
  <g class="boots" fill="#23180f"><rect x="58" y="250" width="36" height="28" rx="12"/><rect x="106" y="250" width="36" height="28" rx="12"/></g>
  <path d="M55 165Q100 145 145 165L160 258Q100 272 40 258Z" fill="#d62839"/>
  <rect x="89" y="160" width="22" height="104" fill="#fff"/>
  <rect x="44" y="222" width="112" height="17" rx="4" fill="#23180f"/>
  <rect x="86" y="218" width="28" height="25" rx="5" fill="none" stroke="#ffc94a" stroke-width="6"/>
  <g class="arm-still"><path d="M58 172Q22 190 28 228" fill="none" stroke="#d62839" stroke-width="24" stroke-linecap="round"/><circle cx="28" cy="232" r="14" fill="#2f8f5b"/></g>
  <g class="arm-wave"><path d="M142 174Q180 170 180 128" fill="none" stroke="#d62839" stroke-width="24" stroke-linecap="round"/><circle cx="180" cy="120" r="15" fill="#2f8f5b"/></g>
  <image href="${face}" x="40" y="35" width="120" height="131" preserveAspectRatio="xMidYMin slice" clip-path="url(#head-${id})"/>
  <path d="M52 116Q62 150 100 145Q138 150 148 116Q168 150 148 172Q156 190 132 190Q128 212 100 206Q72 212 68 190Q44 190 52 172Q32 150 52 116Z" fill="#fff"/>
  <g class="hat">
    <path d="M50 62Q62 6 112 8Q160 12 176 66Q150 46 142 62Z" fill="#d62839"/>
    <rect x="44" y="52" width="112" height="19" rx="9.5" fill="#fff"/>
    <circle cx="176" cy="68" r="13" fill="#fff"/>
  </g>
</svg>`;

export function createSantas(container, faces) {
  faces.forEach((face, i) => {
    const santa = document.createElement("button");
    santa.type = "button";
    santa.className = "santa";
    santa.setAttribute("aria-label", "Papai Noel ajudante, toque para pular");
    santa.innerHTML = `<span class="bubble">Ho, ho, ho!</span>${santaSvg(face, i)}`;
    santa.onclick = () => {
      santa.classList.add("talking");
      setTimeout(() => santa.classList.remove("talking"), 1500);
      animate(santa.querySelector("svg"), {
        translateY: [{ to: -45, duration: 250, ease: "outQuad" }, { to: 0, duration: 700, ease: "outBounce" }],
        rotate: [{ to: i % 2 ? -12 : 12, duration: 250 }, { to: 0, duration: 700, ease: "outElastic(1, .4)" }],
      });
    };
    container.append(santa);
  });
}
