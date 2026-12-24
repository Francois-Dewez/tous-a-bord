{
// Données personnelles (date, planning, progression) : jamais dans ce fichier. Elles restent dans le navigateur et passent par le code du carnet.
const NOM = "tous-a-bord-1";
let EXAM = null, PLAN = {};
const COUL = ["#0a4a66", "#a3321f", "#1f6549", "#7a4a00", "#5a3d8a", "#0f6266", "#8f2f56", "#2b5597", "#4d5f12", "#963a0e", "#1d5c86", "#6b3f2a"];
const ICO = {
 ent: '<path d="M3 20h18M5 20V9l7-5 7 5v11M10 20v-6h4v6"/>', equipes: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2.500 19c0-7 11-7 11 0M15 14c4-1 6.500 1 6.500 5"/>', cash: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>', impots: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 14l6-6M9.500 8.500h.01M14.500 13.500h.01"/>',
 valeur: '<path d="M3 20h18M6 16v-4M11 16V8M16 16V4M4 9l5-4 4 1"/>', creer: '<path d="M14 6l4 4M4 20l9-9M12 5l3-3 6 6-3 3zM4 20h4"/>', bmc: '<path d="M3 5h18v14H3zM3 14h18M8 5v9M16 5v9M12 14v5"/>', digital: '<path d="M12 13v8M8 21h8M7.500 14a6 6 0 1 1 9 0M4.500 17a10 10 0 1 1 15 0"/><circle cx="12" cy="10" r="1.500"/>',
 tech: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>', projet: '<path d="M12 7v14M5 13c0 5 3 8 7 8s7-3 7-8M8 11h8"/><circle cx="12" cy="4.500" r="2.500"/>', plan: '<circle cx="12" cy="12" r="6"/><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/>', agile: '<path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4"/>' };

// ---------- outils ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Espaces insécables du français : pas de « ou de ? seul en début de ligne.
const typo = (s) => String(s).replace(/« /g, "«\u00a0").replace(/ ([»?!:;%€])/g, "\u00a0$1").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\d) (k€|M€|Md|h\b)/g, "$1\u00a0$2");
const esc = (s) => typo(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (s) => { const [a, m, j] = s.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const auj = () => num(jour());
const pl = (n) => (n > 1 ? "s" : "");
const dit = (d, o = { weekday: "long", day: "numeric", month: "long" }) => new Date(d + "T12:00").toLocaleDateString("fr-BE", o);
const hsh = (s) => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
const fr = (n) => (Math.round(n * 100) / 100).toLocaleString("fr-BE").replace(/\u202f/g, " ");
const tirage = (a, b, p) => a + p * Math.floor(Math.random() * ((b - a) / p + 1));
const net = (x) => { for (const k in x) if (typeof x[k] === "string") x[k] = typo(x[k]); else if (x[k] && typeof x[k] === "object") net(x[k]); };
[DATA, OUV, FICHES, LABS].forEach(net);
DATA.forEach((t, i) => { t.c = COUL[i]; t.q.forEach((q) => { q.th = t; q.k = t.id + "-" + hsh(q.t + q.q); }); });
const TH = Object.fromEntries(DATA.map((t) => [t.id, t])), TOUT = DATA.flatMap((t) => t.q), CLE = Object.fromEntries(TOUT.map((q) => [q.k, q]));

// ---------- sauvegarde ----------
const neuf = () => ({ v: 1, b: {}, enq: {}, vu: ["ent"], j: {}, ex: [], rec: 0, fe: { faces: 2, l: [], co: [] } });
let S = neuf();
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const bon = (x) => {
 if (!x || x.v !== 1 || !x.b || typeof x.b !== "object" || !Array.isArray(x.vu)) return null;
 const f = obj(x.fe), n = new Set(FICHES.map((y) => y.n)), g = (l) => (Array.isArray(l) ? l.filter((y) => n.has(y)) : []);
 const b = {}; Object.entries(x.b).forEach(([k, y]) => { if (CLE[k] && y) b[k] = { n: +y.n || 0, e: +y.e || 0, d: +y.d || 0 }; });
 return { ...neuf(), b, enq: Object.fromEntries(Object.entries(obj(x.enq)).filter(([k]) => TH[k]).map(([k, y]) => [k, +y || 0])), vu: x.vu.filter((i) => TH[i]), j: Object.fromEntries(Object.entries(obj(x.j)).map(([k, y]) => [k, +y || 0])), ex: Array.isArray(x.ex) ? x.ex.filter((e) => Array.isArray(e) && /^\d{4}-\d\d-\d\d$/.test(e[0])).map((e) => [e[0], +e[1] || 0, e[2] === "court" ? "court" : "complet"]) : [], rec: +x.rec || 0, fe: { faces: f.faces === 4 ? 4 : 2, l: g(f.l), co: g(f.co) }, perso: x.perso };
};
try { S = bon(JSON.parse(localStorage.getItem(NOM))) || S; } catch (e) { /* pas de mémoire : on joue quand même */ }
const perso = () => { const p = obj(S.perso); EXAM = /^\d{4}-\d\d-\d\d$/.test(p.exam) ? p.exam : null; PLAN = {}; Object.entries(obj(p.plan)).forEach(([d, x]) => { if (Array.isArray(x)) PLAN[d] = x; }); };
perso();
const sauve = () => { try { localStorage.setItem(NOM, JSON.stringify(S)); } catch (e) { /* idem */ } };
// Boîtes de Leitner : plus on réussit, plus on attend, mais tout revient avant l'examen.
const ATT = [0, 1, 2, 4, 7, 12];
function note(q, ok) {
 const b = S.b[q.k] || { n: 0, e: 0, d: 0 }, reste = EXAM ? num(EXAM) - 1 - auj() : 99;
 if (ok) b.n = Math.min(5, b.n + 1); else { b.n = 0; b.e++; }
 b.d = !ok ? auj() : auj() + (reste > 0 ? Math.min(ATT[b.n], reste) : Math.min(ATT[b.n], 3));
 S.b[q.k] = b; S.j[jour()] = (S.j[jour()] || 0) + 1; sauve();
}
const maitre = (t) => t.q.filter((q) => (S.b[q.k] || {}).n >= 1).length / t.q.length;
const crans = (t) => { const m = maitre(t); return (m >= .3) + (m >= .6) + (m >= .85 && !!S.enq[t.id]); };
const faibles = () => TOUT.filter((q) => { const b = S.b[q.k]; return b && b.e && b.n < 2; }).sort((a, b) => S.b[b.k].e - S.b[a.k].e);
const arevoir = () => TOUT.filter((q) => S.b[q.k] && S.b[q.k].d <= auj());
const du = (q) => { const b = S.b[q.k]; return !b ? 1 : b.d <= auj() ? 2 + b.e : 0; };
const serie = () => { let n = 0; const d = new Date(); if (!S.j[jour(d)]) d.setDate(d.getDate() - 1); while (S.j[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
const choisir = (l, n) => mel(l).map((q) => [du(q) + Math.random() * 1.5, q]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);

// ---------- affichage ----------
const app = $("#app"); let stop = null;
const IC = { accueil: '<path d="M3 14h18l-3 6H6zM6 14V9h12v5M10 9V4h4v5"/>', defi: '<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 2h6M12 2v3"/>', labo: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', examen: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>', carnet: '<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>' };
const NAV = [["accueil", "Ferry"], ["defi", "Défi"], ["labo", "Labos"], ["examen", "Examen"], ["carnet", "Carnet"]];
function aff(h, on, c) { if (stop) { stop(); stop = null; } app.innerHTML = h; app.style.setProperty("--c", c || "#0a4a66"); $("#nav").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" ${on === i ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</a>`).join(""); scrollTo(0, 0); }
const haut = (h, p, ret) => `<div class="top"><div class="w">${ret || ""}<h1>${h}</h1><p>${p}</p></div></div>`;

// Que faire aujourd'hui : planning du code s'il existe, sinon calcul selon la date et la progression.
function conseil() {
 const p = PLAN[jour()], j = EXAM ? num(EXAM) - auj() : null, rv = arevoir().length, nv = DATA.filter((t) => maitre(t) === 0), mou = [...DATA].sort((a, b) => crans(a) - crans(b) || maitre(a) - maitre(b))[0];
 const L = { examen: "Examen blanc", defi: "Défi rapide", carnet: "Ouvrir le carnet", feuille: "Mes deux pages", revoir: "Réviser", labo: "Les labos" };
 if (p && j !== null && j >= 0) { const l = (Array.isArray(p[2]) ? p[2] : []).filter((i) => TH[i]).map((i) => ["poste-" + i, TH[i].nom]); if (L[p[3]]) l.push([p[3], L[p[3]]]); return [p[0], p[1], l.length ? l : [["defi", L.defi]]]; }
 if (j === 0) return ["C’est aujourd’hui", "Relis les 12 pièges, prends tes deux pages, et respire.", [["carnet", "Voir les pièges"]]];
 if (j === 1) return ["Dernière escale", "Vérifie tes deux pages, fais une petite révision, puis dors.", [["feuille", L.feuille], ["revoir", "Réviser"]]];
 if (j !== null && j > 1 && nv.length) { const n = Math.max(1, Math.ceil(nv.length / Math.max(1, j - 3))); return [`${n} nouveau${n > 1 ? "x" : ""} poste${pl(n)} aujourd’hui`, `Il reste ${nv.length} chapitre${pl(nv.length)} à découvrir. Lis, fais l’enquête, puis un entraînement.`, nv.slice(0, Math.min(n, 3)).map((t) => ["poste-" + t.id, t.nom])]; }
 if (rv >= 8) return ["Garder la main", `${rv} questions reviennent aujourd’hui. Une série de 12 suffit pour avancer.`, [["revoir", "Réviser"]]];
 if (nv.length) return ["Prochain poste", "Lis le chapitre, fais l’enquête, puis un entraînement.", [["poste-" + nv[0].id, nv[0].nom]]];
 if (j !== null && j > 1 && j <= 6 && (S.ex.length ? S.ex[S.ex.length - 1][0] : "") !== jour()) return ["Répétition générale", "Fais un examen blanc, puis retravaille ce qui coince.", [["examen", L.examen]]];
 return ["Consolider", `Ton poste le moins prêt : ${mou.nom}.`, [["poste-" + mou.id, mou.nom], ["defi", L.defi]]];
}
const SHIP = `<svg class="ship" viewBox="0 0 360 118" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="fum"><circle cx="250" cy="20" r="9"/><circle cx="268" cy="11" r="7"/><circle cx="284" cy="5" r="5"/></g><path d="M214 34h44l6 60h-54z" fill="#c23b2e"/><path d="M215 46h45l1.200 12h-47.400z" fill="#fff"/><path d="M212 30h48v8h-48z" fill="#16323f"/><path d="M96 20v40M84 32h24" class="mat" stroke-width="4" stroke-linecap="round"/><path d="M98 20l20 6-20 7z" fill="#ffc62e"/><path d="M58 58h118l10 36H46z" fill="#fff"/><path d="M66 64h22v16H61zM94 64h22v16H94zM122 64h22v16h-22zM150 64h19l5 16h-24z" fill="#8fd0e4"/><path d="M50 84h134l2 10H46z" fill="#d9e6ea"/><path d="M0 94h360v24H0z" fill="#fff3d6"/><path d="M0 94h360v5H0z" fill="#c23b2e"/><path d="M16 94V80M40 94V80M296 94V80M320 94V80M344 94V80M8 80h40M288 80h64" stroke="#fff" stroke-width="3"/></svg>`;
const VAGUE = (c) => `<svg class="${c}" viewBox="0 0 720 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16q30-20 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0V40H0z"/></svg>`;
function accueil() {
 const j = EXAM ? num(EXAM) - auj() : null, fi = faibles().length, ouv = DATA.filter((t) => crans(t) === 3).length, [ti, tx, li] = conseil();
 aff(`<div class="mer"><div class="w"><div class="astre" aria-hidden="true"></div><h1>Tous à bord</h1><p class="sous">${j === null ? "" : j > 1 ? `Examen dans ${j} jours. ` : j === 1 ? "Examen demain. " : j === 0 ? "L’examen, c’est aujourd’hui. " : "Examen passé. "}${ouv ? `${ouv} poste${pl(ouv)} prêt${pl(ouv)} sur 12.` : "12 postes à préparer avant le départ."}</p>
 <div class="jour"><h2>${esc(ti)}</h2><p>${esc(tx)}</p><div class="row">${li.map(([a, n]) => `<a class="btn pri" href="#${esc(a)}">${esc(n)}</a>`).join("")}</div>${EXAM ? "" : `<label class="date">Date de l’examen<input type="date" id="da"></label>`}</div>
 ${SHIP}<div class="ponts">${DATA.map((t) => { const n = crans(t); return `<a class="hub ${n === 3 ? "pret" : ""}" href="#poste-${t.id}" aria-label="${esc(t.nom)}, chapitre ${t.ch}, niveau ${n} sur 3"><span class="ring n${n}"><span class="verre"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[t.id]}</svg></span></span><b>${esc(t.nom)}</b></a>`; }).join("")}</div></div>
 <div class="coque"><div class="w"><span>TOUS À BORD</span></div>${VAGUE("v1")}${VAGUE("v2")}</div></div>
 <div class="w"><div class="stats"><div><b>${serie()}</b>jour${pl(serie())} d’affilée</div><div><b>${S.j[jour()] || 0}</b>réponses aujourd’hui</div><div><b>${S.rec}</b>record en défi</div></div>
 ${fi ? `<a class="btn full" href="#carnet">${fi} point${pl(fi)} faible${pl(fi)} à retravailler</a>` : ""}
 <p class="petit">Chaque hublot a 3 niveaux : 30 % puis 60 % des questions réussies, puis 85 % avec l’enquête résolue. Au troisième, la lumière s’allume.</p></div>`, "accueil");
 const d = $("#da"); if (d) d.onchange = () => { if (d.value) { S.perso = { ...obj(S.perso), exam: d.value }; perso(); sauve(); accueil(); } };
}
function poste(t) {
 const n = Math.round(maitre(t) * 100), lb = Object.entries(LABS).filter(([, l]) => l.theme === t.id);
 aff(haut(t.nom, t.idee, `<a href="#accueil">← ${t.poste}</a>`) + `<div class="img"><div class="w"><h2>${t.image[0]}</h2><p>${t.image[1]}</p></div></div>
 <div class="w"><div class="acts"><a class="btn pri" href="#enquete-${t.id}">${S.enq[t.id] ? "Rejouer l’enquête" : "Enquête"}</a><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#cartes-${t.id}">Cartes</a>${lb.map(([k, l]) => `<a class="btn" href="#labo-${k}">${l.nom}</a>`).join("")}</div>
 <div class="bar" role="img" aria-label="${n} % réussi"><i style="width:${n}%"></i></div><p class="petit">${n} % des questions réussies${S.enq[t.id] ? ` · enquête : ${S.enq[t.id]} sur ${t.enq.et.length} du premier coup` : ""}</p>
 <h2>L’essentiel</h2><ul class="pts">${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><div class="piege"><h3>Le piège</h3><p>${esc(t.piege)}</p></div>
 <label class="tog"><input type="checkbox" id="vu" ${S.vu.includes(t.id) ? "checked" : ""}>J’ai vu ce chapitre (il entre dans les défis)</label></div>`, "accueil", t.c);
 $("#vu").onchange = (e) => { S.vu = S.vu.filter((i) => i !== t.id); if (e.target.checked) S.vu.push(t.id); sauve(); };
}

// ---------- une question, tous formats ----------
const COMP = '<span class="tag">Complément : pas écrit dans le cours</span>';
function poser(z, q, fini) {
 const exp = (ok, t, h = "") => { note(q, ok); const d = document.createElement("div"); d.innerHTML = `<div class="exp ${ok ? "o" : "n"}" role="status"><b>${ok ? mel(["Cap tenu !", "Exact !", "Bien vu !"])[0] : "Coup de roulis"}</b>${h}<p>${esc(t)}</p></div><button class="pri full" data-s>Continuer</button>`; z.append(d); const b = $("[data-s]", d); b.onclick = () => fini(ok); b.focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest" }); };
 z.innerHTML = `${q.x ? COMP : ""}<p class="q">${esc(q.q)}</p><div class="z"></div>`; const r = $(".z", z);
 if (q.t === "qcm") {
  r.className = "opts"; r.innerHTML = mel(q.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}">${esc(x)}</button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); const ok = b.dataset.i === "0"; if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "err") {
  r.className = "opts"; r.innerHTML = q.l.map((x, i) => `<button data-i="${i}">${esc(x)}</button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (+x.dataset.i === q.f) x.classList.add("ok"); }); const ok = +b.dataset.i === q.f; if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "cas") {
  let i = 0, f = 0; r.innerHTML = `<p class="situ">${esc(q.s)}</p><div class="et"></div>`; const et = $(".et", r);
  const pas = () => { const [qu, o, ex] = q.p[i], d = document.createElement("div"); d.innerHTML = `<p class="sq"><b>${i + 1}.</b> ${esc(qu)}</p><div class="opts">${mel(o.map((x, k) => [x, k])).map(([x, k]) => `<button data-i="${k}">${esc(x)}</button>`).join("")}</div>`; et.append(d); if (i) d.scrollIntoView({ block: "start", behavior: "smooth" });
   $(".opts", d).onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", d).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); if (b.dataset.i !== "0") { b.classList.add("no"); f++; } const p = document.createElement("p"); p.className = "ptit"; p.textContent = ex; d.append(p); i++; if (i < q.p.length) pas(); else exp(!f, q.e); }; }; pas();
 } else if (q.t === "calc") {
  const g = q.g(tirage); r.innerHTML = `<p class="situ">${esc(g.q)}</p><form class="num"><input type="text" inputmode="decimal" autocomplete="off" id="rn" aria-label="Ta réponse en ${g.u}"><span>${g.u}</span><button class="pri">Vérifier</button></form><p class="petit" id="av"></p>`;
  $("form", r).onsubmit = (e) => { e.preventDefault(); const s = $("#rn").value.replace(/[\s\u00a0\u202f€k]/g, "").replace(",", "."), v = Number(s); if (!s || !isFinite(v)) return ($("#av").textContent = "Écris un nombre, par exemple 1250 ou 12,5."); $$("input,button", r).forEach((x) => (x.disabled = true)); const ok = Math.abs(v - g.r) <= Math.max(.06, Math.abs(g.r) * .002); $("#rn").classList.add(ok ? "good" : "bad"); exp(ok, q.e, `<ol class="etapes">${g.s.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p><strong>Réponse : ${fr(g.r)} ${g.u}</strong></p>`); };
 } else if (q.t === "ordre") {
  let o = mel(q.o.map((_, i) => i)); while (o.every((x, i) => x === i)) o = mel(o); const p = []; let clos = false;
  const d = () => { r.innerHTML = `<div class="opts">${q.o.map((_, i) => `<button class="slot ${i < p.length ? "f" : ""}" data-r="${i}" ${i < p.length && !clos ? "" : "disabled"}><b>${i + 1}</b>${i < p.length ? esc(q.o[p[i]]) : "touche une étape"}</button>`).join("")}</div><p class="sq">${clos ? "" : p.length < o.length ? "Étapes à placer" : "Vérifie ton ordre"}</p><div class="opts">${o.filter((i) => !p.includes(i)).map((i) => `<button data-p="${i}">${esc(q.o[i])}</button>`).join("")}${p.length === o.length && !clos ? '<button class="pri mid" data-v>Vérifier</button>' : ""}</div>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if (b.dataset.p) p.push(+b.dataset.p); else if (b.dataset.r) p.splice(+b.dataset.r, 1); else { clos = true; d(); const ok = p.every((x, i) => x === i); $$(".slot", r).forEach((s, i) => s.classList.add(p[i] === i ? "good" : "bad")); exp(ok, (ok ? "" : "Bon ordre : " + q.o.join(" → ") + ". ") + q.e); return; } d(); }; d();
 } else if (q.t === "relie") {
  let a = null, f = 0, n = 0; const G = mel(q.p.map((x, i) => i)), D = mel(G);
  r.innerHTML = `<p class="petit">Touche une case à gauche, puis sa partenaire à droite.</p><div class="duo"><div>${G.map((i) => `<button data-g="${i}">${esc(q.p[i][0])}</button>`).join("")}</div><div>${D.map((i) => `<button data-d="${i}">${esc(q.p[i][1])}</button>`).join("")}</div></div>`;
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.g) { $$(".sel", r).forEach((x) => x.classList.remove("sel")); a = b; b.classList.add("sel"); return; } if (!a) return; if (a.dataset.g === b.dataset.d) { [a, b].forEach((x) => { x.className = "good"; x.disabled = true; }); n++; a = null; if (n === q.p.length) exp(f === 0, (f ? `${f} mauvais essai${pl(f)}. ` : "") + q.e); } else { f++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600); } };
 } else if (q.t === "tri") {
  const l = mel(q.i), f = []; let i = 0;
  const d = () => { r.innerHTML = `<div class="etiq">${esc(l[i][0])}</div><div class="row">${q.c.map((c, k) => `<button class="bord" data-k="${k}">${esc(c)}</button>`).join("")}</div><p class="petit">${i + 1} sur ${l.length}</p>`; };
  r.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || i >= l.length) return; f.push(+b.dataset.k === l[i][1]); i++; if (i < l.length) return d(); r.innerHTML = `<div class="opts">${l.map((x, k) => `<div class="slot f ${f[k] ? "good" : "bad"}">${esc(x[0])} : ${esc(q.c[x[1]])}</div>`).join("")}</div>`; exp(f.every(Boolean), q.e); }; d();
 } else if (q.t === "carte") {
  r.innerHTML = `<button class="flip">Dis la réponse à voix haute, puis touche la carte</button>`;
  $(".flip", r).onclick = () => { r.innerHTML = `<div class="flip r">${esc(q.r)}</div><div class="row"><button class="bord" data-n>À revoir</button><button class="pri" data-o>Je savais</button></div>`; $("[data-n]", r).onclick = () => { note(q, false); fini(false); }; $("[data-o]", r).onclick = () => { note(q, true); fini(true); }; };
 } else {
  r.innerHTML = `<textarea id="rep" aria-label="Ta réponse" placeholder="Explique avec tes mots, comme à l’examen"></textarea><div class="row"><button class="pri" data-c>Comparer</button></div>`;
  $("[data-c]", r).onclick = () => corriger(r, q, $("#rep", r).value, (x) => { const ok = x >= .6; note(q, ok); fini(ok); });
 }
}
function corriger(r, q, txt, fini) {
 r.innerHTML = `<div class="exp"><b>Ta réponse</b><p style="white-space:pre-wrap">${txt.trim() ? esc(txt) : "Rien d’écrit. Coche seulement ce que tu aurais dit."}</p></div><div class="exp o"><b>Une bonne réponse</b><p>${esc(q.m)}</p></div><h3 style="margin-top:20px">Coche ce que tu avais dit</h3>${q.idees.map((k) => `<label class="k"><input type="checkbox">${esc(k)}</label>`).join("")}<div class="row"><button class="pri" data-f>Valider</button></div>`;
 $("[data-f]", r).onclick = () => fini($$("input:checked", r).length / q.idees.length); scrollTo(0, 0);
}
const solution = (q) => q.t === "carte" ? q.r : q.t === "expl" ? q.m : q.t === "qcm" ? q.o[0] + ". " + q.e : q.t === "ordre" ? q.o.join(" → ") : q.t === "relie" ? q.p.map((x) => x.join(" : ")).join(" · ") : q.t === "tri" ? q.i.map((x) => x[0] + " : " + q.c[x[1]]).join(" · ") : q.t === "err" ? "La phrase fausse : « " + q.l[q.f] + " » " + q.e : q.t === "cas" ? q.p.map((x) => x[1][0]).join(" → ") + ". " + q.e : q.e;

// ---------- séries de questions ----------
function serieQ(liste, titre, retour, on, c, sec) {
 let i = 0, pts = 0, suite = 0; const rate = [], fin = sec ? Date.now() + sec * 1000 : 0;
 aff(`<div class="w"><div class="meta"><span id="ti">${esc(titre)}</span><span id="ho"></span></div><div class="bar"><i id="ba" style="width:0"></i></div><div id="zq"></div></div>`, on, c);
 const bilan = () => {
  if (stop) { stop(); stop = null; } const rec = sec && pts > S.rec; if (rec) { S.rec = pts; sauve(); }
  aff(`<div class="w"><p class="score">${sec ? pts : `${i - rate.length}/${i}`}</p><h2 style="margin-top:0">${sec ? (rec ? "Nouveau record !" : "points") : rate.length ? "Encore un peu de houle" : "Mer calme, sans faute !"}</h2>${rate.length ? `<h3>À revoir</h3><div class="list" style="margin-top:12px">${rate.map((q) => `<div><b>${esc(q.q)}</b>${esc(solution(q))}</div>`).join("")}</div>` : ""}<div class="row">${rate.length ? '<button class="pri" id="enc">Refaire celles-là</button>' : ""}<a class="btn" href="#${retour}" id="ret">Terminer</a></div></div>`, on, c);
  if (rate.length) $("#enc").onclick = () => serieQ(mel([...new Set(rate)]), "On reprend", retour, on, c);
  $("#ret").onclick = (e) => { if (location.hash === "#" + retour) { e.preventDefault(); route(); } };
 };
 const suiv = () => { if (i >= liste.length || (sec && Date.now() > fin)) return bilan(); const q = liste[i]; $("#ti").textContent = titre + (q.th ? " · " + q.th.nom : ""); if (!sec) { $("#ho").textContent = `${i + 1} sur ${liste.length}`; $("#ba").style.width = 100 * i / liste.length + "%"; }
  poser($("#zq"), q, (ok) => { i++; if (ok) { suite++; pts += 10 + Math.min(suite - 1, 5) * 2; } else { suite = 0; rate.push(q); } scrollTo(0, 0); suiv(); }); };
 if (sec) { const t = () => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $("#ho").textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")} · ${pts} pts${suite > 1 ? ` · combo ${suite}` : ""}`; $("#ba").style.width = 100 * r / sec + "%"; }; const h = setInterval(t, 250); stop = () => clearInterval(h); }
 suiv();
}
function defi() {
 const ch = new Set(S.vu); let mn = 3;
 aff(haut("Défi rapide", "Le plus de bonnes réponses avant la sirène. Chaque réponse juste d’affilée rapporte plus.") + `<div class="w"><h2>Combien de temps ?</h2><div class="chips" id="mn">${[2, 3, 5].map((n) => `<button data-n="${n}" aria-pressed="${n === 3}">${n} minutes</button>`).join("")}</div><h2>Quels chapitres ?</h2><div class="chips" id="ch">${DATA.map((t) => `<button data-t="${t.id}" aria-pressed="${ch.has(t.id)}">${esc(t.nom)}</button>`).join("")}</div><button class="pri full" id="go" ${ch.size ? "" : "disabled"}>C’est parti</button><p class="petit">Les questions ratées reviennent plus souvent. Tu peux toujours finir la question en cours. Record : ${S.rec} points.</p></div>`, "defi");
 $("#mn").onclick = (e) => { const b = e.target.closest("button"); if (b) { mn = +b.dataset.n; $$("#mn button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } };
 $("#ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; ch.has(b.dataset.t) ? ch.delete(b.dataset.t) : ch.add(b.dataset.t); b.setAttribute("aria-pressed", ch.has(b.dataset.t)); $("#go").disabled = !ch.size; };
 $("#go").onclick = () => serieQ(choisir(TOUT.filter((q) => ch.has(q.th.id) && !["expl", "cas", "calc"].includes(q.t)), 200), "Défi", "defi", "defi", null, mn * 60);
}
function enquete(t) {
 const E = t.enq; let i = 0, un = 0;
 const vue = () => {
  const s = E.et[i]; let premier = true;
  aff(`<div class="case"><div class="w"><h1>${esc(E.titre)}</h1>${i ? "" : `<p><b>Ton rôle : ${esc(E.role.toLowerCase())}.</b> ${esc(E.intro)}</p>`}</div></div><div class="w"><div class="meta"><span>Étape ${i + 1} sur ${E.et.length}</span><a href="#poste-${t.id}" style="color:inherit">Quitter</a></div><p class="recit">${esc(s.s)}</p><p class="q">${esc(s.q)}</p><div class="opts">${mel(s.o.map((x, k) => [x, k])).map(([x, k]) => `<button data-k="${k}">${esc(x[0])}</button>`).join("")}</div><div id="co" aria-live="polite"></div></div>`, "accueil", t.c);
  $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const o = s.o[+b.dataset.k]; b.classList.add(o[1] ? "ok" : "no"); b.disabled = true;
   if (o[1]) { un += premier; $$(".opts button").forEach((x) => (x.disabled = true)); }
   premier = false; $("#co").innerHTML = `<div class="exp ${o[1] ? "o" : "n"}"><b>${o[1] ? "Ça marche" : "Mauvais cap"}</b><p>${esc(o[2])}${o[1] ? "" : " Essaie autre chose."}</p></div>${o[1] ? `<button class="pri full" id="su">${i < E.et.length - 1 ? "Continuer" : "Conclure"}</button>` : ""}`; const n = $("#su"); if (n) { n.onclick = () => { i++; i < E.et.length ? vue() : fin(); }; n.focus({ preventScroll: true }); } $("#co").scrollIntoView({ block: "nearest" }); };
 };
 const fin = () => { if (!S.vu.includes(t.id)) S.vu.push(t.id); S.j[jour()] = (S.j[jour()] || 0) + 1; S.enq[t.id] = Math.max(S.enq[t.id] || 0, un, 1); sauve();
  aff(`<div class="case"><div class="w"><h1>Mission accomplie</h1><p>${esc(E.fin)}</p></div></div><div class="w"><p class="score">${un}/${E.et.length}</p><h2 style="margin-top:0">du premier coup</h2><div class="row"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#poste-${t.id}">Retour au poste</a></div></div>`, "accueil", t.c); };
 vue();
}
function labo(n) {
 if (!LABS[n]) return aff(haut("Les labos", "Rien à réciter : tu touches, ça bouge, tu comprends.") + `<div class="w list" style="padding-top:18px"><a class="phare" href="#feuille"><b>Mes deux pages</b>Choisis quoi écrire sur tes pages autorisées à l’examen</a>${Object.entries(LABS).map(([k, l]) => `<a href="#labo-${k}"><b>${l.nom}</b>${TH[l.theme].nom}</a>`).join("")}</div>`, "labo");
 const l = LABS[n], t = TH[l.theme]; aff(haut(l.nom, l.txt, '<a href="#labo">← Labos</a>') + `<div class="w"><div class="lab"></div><a class="btn full" href="#poste-${t.id}">Voir le chapitre : ${t.nom}</a></div>`, "labo", t.c); l.monter($(".lab"));
}

// ---------- mes deux pages ----------
const lignes = (f) => 1 + (f.l || Math.ceil(f.c.length / 52)), PAGE = 30;
function feuille() {
 const F = S.fe, cap = () => F.faces * PAGE, pris = () => FICHES.filter((f) => F.l.includes(f.n)), tot = () => pris().reduce((s, f) => s + lignes(f), 0);
 const fa = (f) => { const t = TH[f.th], e = t.q.reduce((s, q) => s + ((S.b[q.k] || {}).e || 0), 0); return f.p * 2 + Math.min(3, e / 2) + (maitre(t) > .85 ? -1 : 0); };
 const vue = () => {
  const n = tot(), c = cap();
  aff(haut("Mes deux pages", "Écrire tout le cours ne sert à rien. Garde ce que tu risques d’oublier.", '<a href="#labo">← Labos</a>') + `<div class="w"><h2>Combien de place ?</h2><div class="chips" id="fc"><button data-f="2" aria-pressed="${F.faces === 2}">2 faces (une feuille)</button><button data-f="4" aria-pressed="${F.faces === 4}">4 faces (deux feuilles)</button></div>
  <div class="jauge colle"><i style="width:${Math.min(100, n / c * 100)}%;background:var(${n > c ? "--no" : "--lin"})"></i><span>${n} lignes sur ${c}${n > c ? " : trop plein" : ""}</span></div>
  <div class="row"><button class="pri" id="fa">Choisir pour moi</button><button id="fz">Vider</button></div><p class="petit">« Choisir pour moi » tient compte de l’importance de chaque fiche et de tes erreurs. Compte environ 30 lignes manuscrites par face.</p>
  ${DATA.map((t) => { const l = FICHES.filter((f) => f.th === t.id); return l.length ? `<h3 class="sth">${t.ch}. ${esc(t.nom)}</h3>${l.map((f) => `<label class="fiche ${F.l.includes(f.n) ? "in" : ""}"><input type="checkbox" data-n="${esc(f.n)}" ${F.l.includes(f.n) ? "checked" : ""}><span><b>${esc(f.n)}</b><small>${lignes(f)} lignes${f.p === 3 ? " · presque indispensable" : ""}</small>${esc(f.c)}</span></label>`).join("")}` : ""; }).join("")}
  ${n ? `<h2>À recopier à la main</h2><p class="petit">Coche au fur et à mesure. Écrire toi-même, c’est déjà réviser.</p>${pages().map((p, i) => `<div class="page"><h3>Face ${i + 1}</h3>${p.map((f) => `<label class="k"><input type="checkbox" data-c="${esc(f.n)}" ${F.co.includes(f.n) ? "checked" : ""}><span><b>${esc(f.n)}</b><br>${esc(f.c)}</span></label>`).join("")}</div>`).join("")}` : ""}</div>`, "labo");
  $("#fc").onclick = (e) => { const b = e.target.closest("button"); if (b) { F.faces = +b.dataset.f; maj(); } };
  $("#fa").onclick = () => { F.l = []; let s = 0; [...FICHES].sort((a, b) => fa(b) - fa(a)).forEach((f) => { if (s + lignes(f) <= cap()) { s += lignes(f); F.l.push(f.n); } }); maj(); };
  $("#fz").onclick = () => { F.l = []; F.co = []; maj(); };
  $$("[data-n]").forEach((x) => (x.onchange = () => { F.l = F.l.filter((y) => y !== x.dataset.n); if (x.checked) F.l.push(x.dataset.n); maj(); }));
  $$("[data-c]").forEach((x) => (x.onchange = () => { F.co = F.co.filter((y) => y !== x.dataset.c); if (x.checked) F.co.push(x.dataset.c); sauve(); }));
 };
 const pages = () => { const P = [[]]; let s = 0; pris().forEach((f) => { if (s + lignes(f) > PAGE && P[P.length - 1].length) { P.push([]); s = 0; } P[P.length - 1].push(f); s += lignes(f); }); return P; };
 const maj = () => { sauve(); const y = scrollY; vue(); scrollTo(0, y); };
 vue();
}

// ---------- examen blanc ----------
const EXK = NOM + "-examen";
const lireEx = () => { try { const x = JSON.parse(localStorage.getItem(EXK)); return x && Array.isArray(x.q) && x.q.length && x.q.every((k) => CLE[k]) && (x.o[0] === "ouv" ? OUV[x.o[1]] : CLE[x.o[1]]) ? x : null; } catch (e) { return null; } };
const ecrEx = (x) => { try { x ? localStorage.setItem(EXK, JSON.stringify(x)) : localStorage.removeItem(EXK); } catch (e) { /* idem */ } };
function examen() {
 const enc = lireEx();
 aff(haut("Examen blanc", "Un QCM et une question ouverte, comme le vrai. Aucune correction avant la fin.") + `<div class="w">${enc ? '<button class="pri full" id="er" style="margin-top:18px">Reprendre mon examen en cours</button>' : ""}<h2>Quelle version ?</h2><div class="list"><button class="carte" id="e1"><b>Complet</b>20 QCM et un grand sujet qui mélange plusieurs chapitres. Environ 45 minutes.</button><button class="carte" id="e2"><b>Court</b>10 QCM et une petite question ouverte. Environ 15 minutes.</button></div><p class="petit">Le vrai examen dure 2 h. Le nombre de questions et le partage des points ne sont pas annoncés : ici, le QCM compte pour 10 et la question ouverte pour 10. Les questions sont inventées à partir du cours, ce ne sont pas celles du prof.</p>${S.ex.length ? `<h2>Tes résultats</h2><div class="list">${S.ex.slice(-8).reverse().map((x) => `<div><b>${fr(x[1])}/20</b>${esc(dit(x[0], { day: "numeric", month: "long" }))}, version ${x[2]}</div>`).join("")}</div>` : ""}</div>`, "examen");
 const creer = (type) => {
  const n = type === "complet" ? 20 : 10, par = mel(DATA).map((t) => choisir(t.q.filter((q) => q.t === "qcm"), 99)), q = []; for (let k = 0; q.length < n; k++) par.forEach((l) => { if (q.length < n && l[k]) q.push(l[k]); });
  const l = TOUT.filter((x) => x.t === "expl"); return { type, q: mel(q).map((x) => x.k), m: q.map(() => mel([0, 1, 2, 3])), r: q.map(() => null), o: type === "complet" ? ["ouv", Math.floor(Math.random() * OUV.length)] : ["cle", choisir(l, 1)[0].k], t: "", i: 0, s: 0 };
 };
 $("#e1").onclick = () => passer(creer("complet")); $("#e2").onclick = () => passer(creer("court")); if (enc) $("#er").onclick = () => passer(enc);
}
function passer(X) {
 const n = X.q.length, O = X.o[0] === "ouv" ? OUV[X.o[1]] : CLE[X.o[1]], deb = Date.now() - X.s * 1000; let sur = false;
 const vue = () => {
  const ouv = X.i === n, q = ouv ? O : CLE[X.q[X.i]]; ecrEx(X); sur = false;
  aff(`<div class="w"><div class="meta"><span>${ouv ? "Question ouverte" : `QCM ${X.i + 1} sur ${n}`}</span><span id="ho"></span></div><div class="bar"><i style="width:${100 * X.i / (n + 1)}%"></i></div><p class="q">${esc(q.q)}</p>${ouv ? `<p class="petit">Un plan qui marche : diagnostic, notion du cours, application au cas, décision et limite.</p><textarea id="rep" style="min-height:260px" aria-label="Ta réponse">${esc(X.t)}</textarea>` : `<div class="opts">${X.m[X.i].filter((k) => q.o[k]).map((k) => `<button data-k="${k}" class="${X.r[X.i] === k ? "pris" : ""}" aria-pressed="${X.r[X.i] === k}">${esc(q.o[k])}</button>`).join("")}</div>`}<div class="row">${X.i ? '<button id="av">Précédente</button>' : ""}<button class="pri" id="ap">${ouv ? "Rendre ma copie" : "Suivante"}</button></div><p class="petit" id="ms" aria-live="polite"></p></div>`, "examen");
  const ti = () => { X.s = Math.floor((Date.now() - deb) / 1000); $("#ho").textContent = `${Math.floor(X.s / 60)} min`; }; ti(); const h = setInterval(() => { ti(); ecrEx(X); }, 5000); stop = () => { clearInterval(h); };
  if (ouv) $("#rep").oninput = (e) => { X.t = e.target.value; ecrEx(X); }; else $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; X.r[X.i] = +b.dataset.k; ecrEx(X); $$(".opts button").forEach((x) => { x.classList.toggle("pris", x === b); x.setAttribute("aria-pressed", x === b); }); };
  if (X.i) $("#av").onclick = () => { X.i--; vue(); };
  $("#ap").onclick = () => { if (!ouv) { X.i++; return vue(); } const v = X.r.filter((x) => x === null).length; if (v && !sur) { sur = true; return ($("#ms").textContent = `${v} question${pl(v)} du QCM sans réponse. Touche encore pour rendre quand même.`); } cor(); };
 };
 const cor = () => { aff(`<div class="w"><div class="meta"><span>Correction de la question ouverte</span></div><p class="q">${esc(O.q)}</p><div id="co"></div></div>`, "examen"); corriger($("#co"), O, X.t, (x) => { const bonnes = X.r.filter((k) => k === 0).length, s = Math.round((bonnes / n * 10 + x * 10) * 2) / 2; X.q.forEach((k, i) => note(CLE[k], X.r[i] === 0)); if (O.k) note(O, x >= .6); S.ex.push([jour(), s, X.type]); sauve(); ecrEx(null); fin(s, bonnes, x); }); };
 const fin = (s, b, x) => { const ra = X.q.map((k, i) => [CLE[k], X.r[i]]).filter((y) => y[1] !== 0); aff(`<div class="w"><p class="score">${fr(s)}/20</p><h2 style="margin-top:0">${s >= 16 ? "Prêt à appareiller" : s >= 12 ? "Bon cap, encore un réglage" : "On sait maintenant quoi retravailler"}</h2><p>QCM : ${b} sur ${n}. Question ouverte : ${Math.round(x * O.idees.length)} idée${pl(Math.round(x * O.idees.length))} sur ${O.idees.length}, selon tes propres coches.</p>${ra.length ? `<h3>Les questions à revoir</h3><div class="list" style="margin-top:12px">${ra.map(([q, k]) => `<div><b>${esc(q.q)}</b>${k === null ? "Pas de réponse." : `Toi : ${esc(q.o[k])}.`}<br><strong>${esc(q.o[0])}.</strong> ${esc(q.e)}</div>`).join("")}</div>` : ""}<div class="row"><a class="btn pri" href="#carnet">Voir mes points faibles</a><a class="btn" href="#accueil">Retour au ferry</a></div></div>`, "examen"); };
 vue();
}

// ---------- carnet ----------
function carnet() {
 const f = faibles(), rv = arevoir().length;
 aff(haut("Carnet de bord", "Ce qui coince encore, et les pièges à relire avant d’entrer dans la salle.") + `<div class="w"><h2>Points faibles</h2>${f.length ? `<button class="pri full" id="tr">Retravailler ${Math.min(f.length, 15)} question${pl(f.length)}</button><div class="list" style="margin-top:12px">${f.slice(0, 15).map((q) => `<div><b>${esc(q.q)}</b>${esc(q.th.nom)} · ratée ${S.b[q.k].e} fois</div>`).join("")}</div>` : "<p>Rien pour l’instant. Les questions ratées arriveront ici.</p>"}
 ${rv ? `<a class="btn full" href="#revoir">${rv} question${pl(rv)} à revoir aujourd’hui</a>` : ""}<a class="btn full" href="#feuille" style="margin-top:10px">Mes deux pages d’examen</a>
 <h2>Les 12 pièges</h2><div class="list">${DATA.map((t) => `<a href="#poste-${t.id}"><b>${esc(t.nom)}</b>${esc(t.piege)}</a>`).join("")}</div>
 <h2>Date de l’examen</h2><input type="date" id="da" value="${EXAM || ""}" aria-label="Date de l’examen">
 <h2>Ma progression</h2><p>Elle reste dans ce navigateur. Pour la passer sur un autre appareil, copie ce code et colle-le là-bas. Un code de planning se colle au même endroit, sans effacer ta progression.</p><textarea id="code" style="min-height:90px" aria-label="Code de progression"></textarea><div class="row"><button id="cp">Copier</button><button id="im">Charger le code collé</button></div><p id="ms" aria-live="polite" style="font-weight:700"></p><button id="rz">Tout effacer</button></div>`, "carnet");
 if ($("#tr")) $("#tr").onclick = () => serieQ(f.slice(0, 15), "Points faibles", "carnet", "carnet");
 $("#da").onchange = (e) => { S.perso = { ...obj(S.perso), exam: e.target.value || null }; perso(); sauve(); };
 const c = $("#code"), m = $("#ms"); c.value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
 $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(c.value); m.textContent = "Code copié."; } catch (e) { c.select(); m.textContent = "Sélectionné : copie-le à la main."; } };
 $("#im").onclick = () => { let x = null; try { x = JSON.parse(decodeURIComponent(escape(atob(c.value.replace(/\s/g, ""))))); } catch (e) { x = null; } const seul = x && x.perso && !x.b, y = seul ? { ...S, perso: x.perso } : bon(x); if (!y) return (m.textContent = "Ce code n’est pas valide. Ta progression n’a pas bougé."); S = y; perso(); sauve(); carnet(); $("#ms").textContent = seul ? "Planning chargé. Ta progression n’a pas bougé." : "Progression chargée."; $("#ms").scrollIntoView({ block: "center" }); };
 let sur = false; $("#rz").onclick = (e) => { if (!sur) { sur = true; e.target.textContent = "Toucher encore pour tout effacer"; return; } S = { ...neuf(), perso: S.perso }; ecrEx(null); sauve(); carnet(); };
}
function route() {
 let h = "accueil"; try { h = decodeURIComponent(location.hash.slice(1)) || h; } catch (e) { /* adresse abîmée */ }
 const k = h.indexOf("-"), a = k < 0 ? h : h.slice(0, k), b = k < 0 ? "" : h.slice(k + 1), t = Object.hasOwn(TH, b) ? TH[b] : null;
 if (a === "poste" && t) return poste(t); if (a === "enquete" && t) return enquete(t);
 if (a === "entrainement" && t) return serieQ(choisir(t.q, 10), "Entraînement", "poste-" + t.id, "accueil", t.c);
 if (a === "cartes" && t) return serieQ(mel(t.q.filter((q) => q.t === "carte")), "Cartes", "poste-" + t.id, "accueil", t.c);
 if (a === "revoir") { const l = arevoir(); return l.length ? serieQ(choisir(l, 12), "Révision", "accueil", "accueil") : defi(); }
 if (a === "defi") return defi(); if (a === "labo") return labo(Object.hasOwn(LABS, b) ? b : ""); if (a === "feuille") return feuille(); if (a === "examen") return examen(); if (a === "carnet") return carnet(); accueil();
}
$("#nav").addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); route(); } });
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && (location.hostname.endsWith("github.io") || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
