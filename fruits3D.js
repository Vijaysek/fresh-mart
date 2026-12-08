/* Fruit illustrations drawn in code: 3D-style shading, specular highlights and ground shadows. */
let _u = 0;
const FR = [
  ["green apple","apple","#e6f7a2","#8bc34a","#3f6d12"],["custard","orb","#dff0a0","#9ccc3a","#4a7a14"],
  ["wood apple","orb","#d8c8a0","#a0885a","#4a3a1c"],["ice apple","orb","#f4f4e6","#cfd8c0","#8a9a78"],
  ["rose apple","orb","#ffd0e0","#f48fb1","#b0486a"],["pineapple","pine","#ffe680","#f4b400","#a87000"],
  ["grapefruit","orb","#ffd0c0","#f48a6a","#b3452a"],["green grape","grapes","#e6f7a2","#9ccc3a","#4a7a12"],
  ["seedless","grapes","#eaf7a8","#a6d43f","#58801a"],["black grape","grapes","#9a7bd1","#5b2d91","#2a0f4d"],
  ["red grape","grapes","#ff9db0","#c2185b","#6a0f33"],["grape","grapes","#c9a8f0","#7b3fb8","#3b1a66"],
  ["white dragon","dragon","#ffffff","#f6c8e4","#c77aa8"],["red dragon","dragon","#ff8ad0","#d81b8a","#7a0a4e"],
  ["dragon","dragon","#ffd0ea","#f06ab0","#a02d73"],["watermelon","slice","#ff8a98","#f0364f","#b3122a"],
  ["strawberry","berry","#ff8a8a","#e0243a","#8a0f20"],["blueberry","blue","#8fa8ff","#3f51b5","#1a237e"],
  ["blackberry","blue","#9575cd","#4a2a73","#1d0f33"],["raspberry","blue","#ff8fa8","#d81b60","#7a0a33"],
  ["mulberry","blue","#b080c8","#6a2a8c","#2e0f4a"],["jamun","blue","#a07bc8","#5a2a85","#25103f"],
  ["golden berr","blue","#ffe28a","#f5a623","#a86a00"],["kiwi berr","blue","#d6ef8a","#8bc34a","#46701a"],
  ["cherry","cherry","#ff7a7a","#c4122e","#6b0716"],["red banana","banana","#ffb0a0","#c0504a","#6a1f1a"],
  ["banana","banana","#fff59d","#fdd835","#b8860b"],["yellow kiwi","half","#fff3a0","#f2c744","#a07d12"],
  ["kiwi","half","#e6f7a2","#8bc34a","#4a7a1a"],["avocado","avocado","#d5eba0","#7aa63a","#27440f"],
  ["mangosteen","orb","#b57ab8","#6a2a7a","#30103a"],["red pear","pear","#ffa0a0","#d84343","#8a1d1d"],
  ["green pear","pear","#e8f7a8","#9ccc3a","#4f7a14"],["pear","pear","#f4f7a0","#b5c93a","#6b7d14"],
  ["peach","apple","#ffd0b0","#ff9a76","#c75a3a"],["plum","orb","#c89ae0","#7b3fa0","#3b1a55"],
  ["pomegranate","pome","#ff8a9a","#c2185b","#6a0f33"],["apple","apple","#ff9a9a","#e53935","#8e1b1b"],
  ["orange","orb","#ffd180","#fb8c00","#a84f00"],["kinnow","orb","#ffd180","#fb8c00","#a84f00"],
  ["mandarin","orb","#ffd180","#fb8c00","#a84f00"],["sweet lime","orb","#f4f7a0","#cddc39","#7e8a10"],
  ["lime","orb","#d4f08a","#7cb518","#3d6b0a"],["lemon","lemon","#fffa9a","#fdd835","#b89600"],
  ["persimmon","orb","#ffc080","#f57c00","#a64400"],["raw mango","oval","#e6f7a2","#8bc34a","#3f6d12"],
  ["mango","oval","#ffe082","#ffa726","#c75a00"],["papaya","oval","#ffd699","#ff9a3d","#b85c00"],
  ["jackfruit","oval","#e8e07a","#a8a830","#5a5a10"],["sapota","oval","#d9b38c","#a67c52","#5a3a1c"],
  ["red guava","orb","#ffb0b8","#e8707e","#a03a48"],["guava","orb","#e6f7a2","#9ccc3a","#4a7a14"],
  ["dried fig","oval","#c9a88a","#8a6a4a","#3a2a18"],["fig","oval","#c9a0d8","#7b3f8a","#3b1a47"],
  ["dates","oval","#c98a5a","#7a3f1a","#3a1a08"],["dried apricot","oval","#ffc477","#e28a1c","#8a4a00"],
  ["apricot","orb","#ffd0a0","#ffa040","#c06010"],["prune","oval","#8a6a9a","#4a2a5a","#1f0f2a"],
  ["tender","coco","#d6f0b0","#8bc34a","#3f6d12"],["coconut","coco","#c89a62","#8b5a2b","#3b2410"],
  ["melon","melon","#ffe9a8","#f2c96b","#b58a2a"],["lychee","orb","#ffb0b0","#e5484d","#8f1c20"],
  ["rambutan","orb","#ff9a9a","#d62828","#7a1010"],["longan","orb","#e8c9a0","#b98a56","#6a4a22"],
  ["star fruit","orb","#fff59d","#fbc02d","#9a7000"],["amla","orb","#e2f3c6","#a6cc56","#587a1a"],
  ["gooseberry","orb","#e2f3c6","#a6cc56","#587a1a"],["jujube","orb","#e8b080","#b8662a","#6a3410"],
  ["breadfruit","orb","#d8e8a0","#9ab840","#4a6414"],["tamarind","oval","#d0a070","#8a5a2a","#3a2008"],
  ["passion","orb","#c8a0e0","#7b3f9a","#3a1a50"],["","apple","#d8f0a0","#8bc34a","#3f6d12"]
];
const RAILFRUIT = {"":"strawberry",apple:"apple",mango:"mango",banana:"banana",grape:"grapes",berry:"blueberry",orange:"orange",melon:"watermelon",dragon:"dragon fruit"};

function fruitSVG(name) {
  const n = String(name || "").toLowerCase();
  const [, k, c1, c2, c3] = FR.find(r => n.includes(r[0])) || FR[FR.length - 1];
  const id = "fg" + (_u++), F = `url(#${id})`;
  const grad = (i, a, b, c) => `<radialGradient id="${i}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const hi = (x, y, rx, ry, rot = -30, o = .5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
  const leaf = (x, y) => `<path d="M${x} ${y}q12-16 28-6q-12 16-28 6z" fill="#43a047"/><path d="M${x} ${y}q12-9 24-6" stroke="#1b5e20" stroke-width="1" fill="none"/>`;
  const stem = (x, y, x2, y2) => `<path d="M${x} ${y}Q${x} ${(y + y2) / 2} ${x2} ${y2}" stroke="#6d4c2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  let defs = grad(id, c1, c2, c3), b = "";
  const PEAR = "M50 14C58 14 60 26 62 34C66 44 82 52 82 68C82 84 66 90 50 90C34 90 18 84 18 68C18 52 34 44 38 34C40 26 42 14 50 14Z";

  if (k === "apple") b = `<path d="M50 30C42 20 17 25 17 54C17 76 33 91 50 87C67 91 83 76 83 54C83 25 58 20 50 30Z" fill="${F}"/>${stem(50, 30, 53, 14)}${leaf(53, 22)}${hi(34, 46, 7, 14, 20)}`;
  else if (k === "orb") {
    const dots = [[38,40],[60,36],[46,56],[66,58],[34,64],[54,72],[70,44],[44,78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join("");
    b = `<circle cx="50" cy="55" r="35" fill="${F}"/><g fill="#000" opacity=".1">${dots}</g><ellipse cx="50" cy="21" rx="6" ry="2.5" fill="#4a7a1a"/>${hi(36, 40, 8, 14, 25)}`;
  } else if (k === "pome") b = `<circle cx="50" cy="56" r="33" fill="${F}"/><path d="M38 26L43 12L50 22L57 12L62 26Z" fill="${c3}"/>${hi(36, 44, 7, 13, 25)}`;
  else if (k === "lemon") b = `<g transform="rotate(-12 50 52)"><path d="M10 52C15 50 18 46 22 40C34 22 66 22 78 40C82 46 85 50 90 52C85 54 82 58 78 64C66 82 34 82 22 64C18 58 15 54 10 52Z" fill="${F}"/>${hi(38, 40, 10, 5, -10)}</g>`;
  else if (k === "oval") b = `<g transform="translate(6 12) scale(.88) rotate(28 50 55)"><path d="M32 24C46 8 74 20 76 46C78 72 60 92 42 88C24 84 16 50 32 24Z" fill="${F}"/>${stem(50, 14, 52, 6)}${leaf(52, 8)}${hi(38, 38, 6, 14, 25, .45)}</g>`;
  else if (k === "pear") b = `<path d="${PEAR}" fill="${F}"/>${stem(50, 14, 54, 6)}${leaf(54, 9)}${hi(36, 62, 7, 14, 15)}`;
  else if (k === "banana") b = `<path d="M16 24C10 64 44 92 88 70C90 66 88 62 84 62C52 72 32 56 30 24C30 20 18 18 16 24Z" fill="${F}"/><path d="M16 24l2-7l12 2l0 6z" fill="#5a3b1e"/><circle cx="87" cy="66" r="3.2" fill="#5a3b1e"/><path d="M24 34C26 58 44 74 70 70" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>`;
  else if (k === "grapes") {
    const rows = [[30,[38,50,62]],[43,[32,44,56,68]],[56,[38,50,62]],[69,[44,56]],[81,[50]]];
    b = stem(50, 26, 54, 12) + leaf(54, 16) + rows.map(([y, xs]) => xs.map(x => `<circle cx="${x}" cy="${y}" r="9.5" fill="${F}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".6"/>`).join("")).join("");
  } else if (k === "berry") {
    const seeds = [[34,50],[46,48],[58,48],[68,52],[40,62],[52,60],[64,64],[46,74],[58,74],[52,84],[30,44],[72,42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="2.2" fill="#ffe08a"/>`).join("");
    b = `<path d="M50 90C28 76 14 56 18 40C22 26 40 26 50 32C60 26 78 26 82 40C86 56 72 76 50 90Z" fill="${F}"/>${seeds}<path d="M28 34Q50 22 72 34Q58 32 50 42Q42 32 28 34Z" fill="#43a047"/><path d="M50 34L50 16" stroke="#2e7d32" stroke-width="4" stroke-linecap="round"/>${hi(32, 48, 5, 11, 20, .45)}`;
  } else if (k === "blue") b = [[32,62,14],[62,66,14],[46,38,14],[72,42,11],[22,40,10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F}"/><circle cx="${x}" cy="${y - r * .35}" r="${r * .2}" fill="${c3}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .18}" fill="#fff" opacity=".6"/>`).join("");
  else if (k === "cherry") b = `<path d="M32 54Q36 28 50 14M66 58Q62 28 50 14" stroke="#4e7d2a" stroke-width="3" fill="none"/>${leaf(50, 16)}<circle cx="32" cy="70" r="17" fill="${F}"/><circle cx="66" cy="74" r="17" fill="${F}"/>${hi(26, 62, 4, 7, 20, .6)}${hi(60, 66, 4, 7, 20, .6)}`;
  else if (k === "slice") b = `<path d="M8 38A42 46 0 0 0 92 38Z" fill="#2e7d32"/><path d="M13 38A37 40 0 0 0 87 38Z" fill="#d6f0b0"/><path d="M17 38A33 36 0 0 0 83 38Z" fill="${F}"/>${[[36,52],[50,60],[64,52],[43,68],[57,70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.4" fill="#2b1810"/>`).join("")}${hi(30, 46, 9, 3, 10, .35)}`;
  else if (k === "half") {
    const seeds = Array.from({length: 14}, (_, i) => { const a = i * Math.PI * 2 / 14; return `<ellipse cx="${(50 + 16 * Math.cos(a)).toFixed(1)}" cy="${(54 + 16 * Math.sin(a)).toFixed(1)}" rx="1.3" ry="2.4" fill="#1b1b1b" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${(50 + 16 * Math.cos(a)).toFixed(1)} ${(54 + 16 * Math.sin(a)).toFixed(1)})"/>`; }).join("");
    b = `<circle cx="50" cy="54" r="37" fill="#8d6e4a"/><circle cx="50" cy="54" r="33" fill="${F}"/><circle cx="50" cy="54" r="8" fill="#f4f8d0"/>${seeds}${hi(34, 38, 8, 4, -35, .3)}`;
  } else if (k === "avocado") {
    defs += grad(id + "b", "#f3f7b0", "#c5dd6a", "#8fb83a") + grad(id + "c", "#b9824f", "#7a4a22", "#3f220c");
    b = `<path d="${PEAR}" fill="${F}"/><g transform="translate(6 7) scale(.88)"><path d="${PEAR}" fill="url(#${id}b)"/></g><circle cx="50" cy="68" r="15" fill="url(#${id}c)"/>${hi(45, 62, 4, 7, 25, .5)}`;
  } else if (k === "pine") {
    const lines = Array.from({length: 10}, (_, i) => `<path d="M${14 + i * 10} 28L${i * 10 + 62} 100M${86 - i * 10} 28L${38 - i * 10} 100" stroke="${c3}" stroke-width="1.2" opacity=".5"/>`).join("");
    const crown = [-40, -20, 0, 20, 40].map(a => `<path d="M50 38C44 26 38 16 42 4C48 16 50 26 50 38Z" fill="${a % 40 ? "#43a047" : "#2e7d32"}" transform="rotate(${a} 50 38)"/>`).join("");
    defs += `<clipPath id="${id}p"><ellipse cx="50" cy="64" rx="27" ry="31"/></clipPath>`;
    b = crown + `<ellipse cx="50" cy="64" rx="27" ry="31" fill="${F}"/><g clip-path="url(#${id}p)">${lines}</g>${hi(38, 52, 5, 14, 12, .4)}`;
  } else if (k === "coco") b = `<circle cx="50" cy="55" r="35" fill="${F}"/><g fill="#3b2410"><circle cx="42" cy="46" r="3.4"/><circle cx="58" cy="46" r="3.4"/><circle cx="50" cy="58" r="3.4"/></g>${hi(34, 38, 8, 13, 25, .35)}`;
  else if (k === "melon") {
    const net = [28,40,52,64,76].map(x => `<path d="M${x} 20Q${x + 10} 54 ${x} 90"/>`).join("") + [36,48,60,72].map(y => `<path d="M16 ${y}Q50 ${y + 8} 84 ${y}"/>`).join("");
    defs += `<clipPath id="${id}m"><circle cx="50" cy="55" r="35"/></clipPath>`;
    b = `<circle cx="50" cy="55" r="35" fill="${F}"/><g clip-path="url(#${id}m)" stroke="${c3}" stroke-width="1.2" fill="none" opacity=".4">${net}</g>${hi(36, 40, 8, 14, 25, .4)}`;
  } else if (k === "dragon") {
    const sp = [[26,38,-1],[24,56,-1],[28,74,-1],[74,38,1],[76,56,1],[72,74,1]].map(([x, y, s]) => `<path d="M${x} ${y}l${s * 16} -6l${-s * 4} 8l${s * 10} 4l${-s * 14} 0z" fill="#2e9e4f"/>`).join("");
    b = `<path d="M50 22L44 12L50 16L56 12Z" fill="#2e9e4f"/><ellipse cx="50" cy="56" rx="27" ry="34" fill="${F}"/>${sp}<ellipse cx="50" cy="56" rx="27" ry="34" fill="none"/>${hi(38, 42, 6, 14, 12, .45)}`;
  }
  const label = n.replace(/[^a-z0-9 ]/g, "");
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><defs>${defs}</defs><ellipse cx="50" cy="92" rx="28" ry="4" fill="#000" opacity=".16"/>${b}</svg>`;
}