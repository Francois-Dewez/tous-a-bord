// Petites simulations à manipuler. Chaque labo : nom, theme (chapitre), txt (consigne), monter(element).
const LABS = {};
const L$ = (r, s) => r.querySelector(s);
const eur = (n) => Math.round(n).toLocaleString("fr-BE").replace(/\u202f/g, " ");
const melL = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const curseur = (id, nom, min, max, val, pas = 1) => `<label class="cur"><span>${nom}</span><output id="${id}o"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${pas}" value="${val}"></label>`;

LABS.tresorerie = { nom: "La cuve de cash", theme: "cash", txt: "Chaque vente rapporte. Pourtant, la caisse peut se vider. Joue avec les délais et regarde les 12 mois.",
 monter(r) {
  r.innerHTML = curseur("tc", "Les clients paient après", 0, 3, 2) + curseur("tf", "Tu paies les fournisseurs après", 0, 3, 0) + curseur("tg", "Les ventes montent chaque mois de", 0, 20, 10, 5) + `<svg viewBox="0 0 360 200" role="img" aria-label="Trésorerie mois par mois"></svg><p class="leg"><i class="c1"></i>Cash en caisse <i class="c2"></i>Bénéfice cumulé</p><p class="out" aria-live="polite"></p>`;
  const d = () => {
   const c = +L$(r, "#tc").value, f = +L$(r, "#tf").value, g = +L$(r, "#tg").value / 100, v = [], cash = [], ben = [];
   let k = 120, b = 0; // départ 120 ; pour 100 de ventes : 55 d'achats, 25 de salaires payés tout de suite
   for (let m = 0; m < 12; m++) { v.push(100 * (1 + g) ** m); b += v[m] * .2; k += (m - c >= 0 ? v[m - c] : 0) - (m - f >= 0 ? v[m - f] * .55 : 0) - v[m] * .25; cash.push(k); ben.push(b); }
   L$(r, "#tco").textContent = c ? `${c * 30} jours` : "comptant"; L$(r, "#tfo").textContent = f ? `${f * 30} jours` : "comptant"; L$(r, "#tgo").textContent = `${g * 100} %`;
   const hi = Math.max(...cash, ...ben, 10), lo = Math.min(...cash, 0), Y = (x) => 14 + (hi - x) / (hi - lo) * 162, z = Y(0);
   L$(r, "svg").innerHTML = cash.map((x, i) => `<rect x="${8 + i * 29}" width="21" y="${Math.min(z, Y(x))}" height="${Math.max(1.5, Math.abs(Y(x) - z))}" rx="3" fill="var(${x < 0 ? "--no" : "--ok"})"/><text x="${18.5 + i * 29}" y="196" text-anchor="middle" font-size="11" fill="var(--mut)">${i + 1}</text>`).join("") + `<line x1="0" x2="360" y1="${z}" y2="${z}" stroke="var(--ink)" stroke-width="1.5"/><polyline points="${ben.map((x, i) => `${18.5 + i * 29},${Y(x)}`).join(" ")}" fill="none" stroke="var(--lin)" stroke-width="3.5"/>`;
   const n = cash.findIndex((x) => x < 0), mi = Math.min(...cash);
   L$(r, ".out").textContent = n >= 0 ? `Panne sèche au mois ${n + 1}, alors que chaque vente est rentable. Il manque jusqu’à ${eur(-mi)} k€.` : `La caisse tient. Au plus bas : ${eur(mi)} k€. Bénéfice cumulé : ${eur(b)} k€.`;
  };
  r.oninput = d; d();
 } };

LABS.valeur = { nom: "Combien vaut ta compagnie ?", theme: "valeur", txt: "Change le bénéfice, les dettes et le profil de l’entreprise. Le multiple est un modèle simplifié : il part de 4 et gagne un ou deux points par qualité.",
 monter(r) {
  const Q = [["Croissance durable", 2], ["Revenus par abonnement", 1], ["Risque faible", 1]], on = new Set();
  r.innerHTML = curseur("ve", "EBITDA", 100, 1000, 350, 50) + curseur("vd", "Dettes financières", 0, 1500, 650, 50) + curseur("vt", "Trésorerie", 0, 800, 250, 50) + `<div class="chips">${Q.map((q, i) => `<button data-i="${i}" aria-pressed="false">${q[0]}</button>`).join("")}</div><div class="barres"></div><p class="out" aria-live="polite"></p>`;
  const d = () => {
   const e = +L$(r, "#ve").value, D = +L$(r, "#vd").value, t = +L$(r, "#vt").value, m = 4 + [...on].reduce((s, i) => s + Q[i][1], 0), V = e * m, T = V - (D - t), mx = Math.max(V, T, 1);
   [["ve", e], ["vd", D], ["vt", t]].forEach(([i, x]) => (L$(r, `#${i}o`).textContent = `${eur(x)} k€`));
   const B = (n, x, c) => `<div><span>${n}</span><b>${eur(x)} k€</b><i style="width:${Math.max(0, x) / mx * 100}%;background:${c}"></i></div>`;
   L$(r, ".barres").innerHTML = B(`Entreprise : ${e} × ${m}`, V, "var(--lin)") + B(D >= t ? `Dette nette : ${D} − ${t}` : `Trésorerie nette : ${t} − ${D}`, Math.abs(D - t), "var(--mut)") + B("Pour les actionnaires", T, "var(--ok)");
   L$(r, ".out").textContent = T < 0 ? "Les dettes dépassent la valeur : les actions ne valent plus rien." : m >= 8 ? "Multiple au maximum. À bénéfice égal, un profil rassurant double la valeur de l’entreprise." : `100 k€ d’EBITDA en plus ajouteraient ${eur(m * 100)} k€ de valeur.`;
  };
  r.oninput = d; L$(r, ".chips").onclick = (x) => { const b = x.target.closest("button"); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute("aria-pressed", on.has(i)); d(); }; d();
 } };

LABS.canvas = { nom: "Remplis le canvas", theme: "bmc", txt: "Lis l’étiquette, puis touche la bonne case. La grille a la même forme que dans le cours.",
 monter(r) {
  const B = [["pa", "Parte-naires"], ["ac", "Activités"], ["re", "Res-sources"], ["va", "Valeur"], ["rl", "Relation"], ["ca", "Canaux"], ["se", "Segments"], ["co", "Coûts"], ["rv", "Revenus"]];
  const E = { Zara: [["Fabricants de tissu", "pa"], ["Dessiner et produire vite", "ac"], ["Logistique bien intégrée", "re"], ["Mode à petit prix, souvent renouvelée", "va"], ["Libre-service en magasin", "rl"], ["Boutiques et application", "ca"], ["Jeunes adultes qui suivent la mode", "se"], ["Production et loyers des magasins", "co"], ["Vente de vêtements", "rv"]],
   Airbnb: [["Assureurs et villes", "pa"], ["Développer la plateforme et la communauté", "ac"], ["Marque et données", "re"], ["Un logement unique, une expérience locale", "va"], ["Confiance et entraide", "rl"], ["Site, app et e-mails", "ca"], ["Voyageurs et hôtes", "se"], ["Support et mise en conformité", "co"], ["Frais de service", "rv"]],
   Uber: [["Fournisseurs de paiement", "pa"], ["Recruter et garder les chauffeurs", "ac"], ["Technologie et marque", "re"], ["Une voiture disponible tout de suite", "va"], ["Notes et avis", "rl"], ["Application mobile", "ca"], ["Navetteurs et touristes", "se"], ["Paiement des chauffeurs", "co"], ["Commission sur la course", "rv"]] };
  let n = "Zara", l, i, f, ok;
  const go = (x) => { n = x; l = melL(E[n]); i = 0; f = 0; ok = {}; d(""); };
  const d = (m) => {
   r.innerHTML = `<div class="chips">${Object.keys(E).map((k) => `<button data-n="${k}" aria-pressed="${k === n}">${k}</button>`).join("")}</div><div class="etiq">${i < 9 ? l[i][0] : `Canvas complet, ${f} erreur${f > 1 ? "s" : ""}`}</div><div class="bmc">${B.map(([k, t]) => `<button data-b="${k}" class="${ok[k] ? "plein" : ""}" style="grid-area:${k}"><b>${t.replace("-", "&shy;")}</b>${ok[k] ? `<span>${ok[k]}</span>` : ""}</button>`).join("")}</div><p class="out" aria-live="polite">${m}</p>`;
  };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.n) return go(b.dataset.n); if (i > 8) return; if (b.dataset.b === l[i][1]) { ok[b.dataset.b] = l[i][0]; i++; d(i < 9 ? "Bien placé." : f ? "Recommence avec une autre entreprise." : "Sans faute. Essaie de le redessiner de mémoire."); } else { f++; const t = { pa: "Un partenaire : quelqu’un sur qui on s’appuie.", ac: "Une activité : quelque chose qu’on fait.", re: "Une ressource : quelque chose qu’on possède.", va: "La valeur : la raison de choisir cette offre.", rl: "La relation : comment on traite le client.", ca: "Un canal : par où on atteint le client.", se: "Un segment : un groupe de clients.", co: "Un coût : ce que l’entreprise paie.", rv: "Un revenu : ce que l’entreprise encaisse." }[b.dataset.b]; L$(r, ".out").textContent = `Pas ici. ${t}`; } };
  go("Zara");
 } };

LABS.smart = { nom: "Répare l’objectif", theme: "projet", txt: "Chaque objectif a un seul défaut. Touche la lettre de SMART qui manque.",
 monter(r) {
  const O = melL([["Réduire l’attente à l’embarquement de 40 à 25 minutes.", "T", "Bon début, mais pour quand ? Ajoute « avant le 1er juin »."], ["Rendre les passagers plus contents d’ici la fin juin.", "M", "Comment sauras-tu que c’est réussi ? Vise une note, par exemple 4,2 sur 5."], ["Diviser par 100 le temps de chargement du site d’ici lundi, avec un seul développeur.", "A", "C’est précis et daté, mais irréaliste."], ["Atteindre 10 000 abonnés sur un réseau que nos clients n’utilisent pas, d’ici décembre.", "R", "Mesurable et daté, mais inutile pour l’entreprise."], ["Gagner 10 % d’ici mars.", "S", "10 % de quoi ? De ventes, de temps, de marge ? On ne sait pas ce qu’il faut faire."]]), N = { S: "Spécifique", M: "Mesurable", A: "Atteignable", R: "Pertinent", T: "Daté" };
  let i = 0, f = 0;
  const d = () => { r.innerHTML = i < O.length ? `<div class="etiq">${O[i][0]}</div><div class="cinq">${Object.keys(N).map((k) => `<button data-k="${k}"><b>${k}</b>${N[k]}</button>`).join("")}</div><p class="out" aria-live="polite"></p>` : `<div class="etiq">${f ? `Terminé, avec ${f} essai${f > 1 ? "s" : ""} de trop` : "Cinq objectifs réparés, sans erreur"}</div><button class="pri full" data-z>Recommencer</button>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if ("z" in b.dataset) { i = f = 0; return d(); } if ("s" in b.dataset) { i++; return d(); } if (b.dataset.k === O[i][1]) { b.classList.add("good"); r.querySelectorAll("[data-k]").forEach((x) => (x.disabled = true)); L$(r, ".out").innerHTML = `${O[i][2]}<br><button class="pri full" data-s style="margin-top:12px">Suivant</button>`; } else { f++; b.classList.add("bad"); L$(r, ".out").textContent = `${N[b.dataset.k]} : ce n’est pas le plus gros défaut ici.`; } }; d();
 } };

LABS.triangle = { nom: "Le triangle qui grince", theme: "plan", txt: "Règle la portée, le budget et le temps. Au centre, la qualité réagit.",
 monter(r) {
  const S = [["Départ équilibré", 100, 100, 100], ["Date avancée", 100, 100, 70], ["Trois fonctions en plus", 135, 100, 100], ["Budget coupé", 100, 75, 100]];
  r.innerHTML = `<div class="chips">${S.map((s, i) => `<button data-i="${i}">${s[0]}</button>`).join("")}</div><svg viewBox="0 0 360 230" role="img" aria-label="Triangle portée, coût, temps, avec la qualité au centre"></svg>` + curseur("gp", "Portée", 60, 140, 100, 5) + curseur("gc", "Budget et ressources", 60, 140, 100, 5) + curseur("gt", "Temps", 60, 140, 100, 5) + `<p class="out" aria-live="polite"></p>`;
  const d = () => {
   const [p, c, t] = ["gp", "gc", "gt"].map((i) => { const x = +L$(r, "#" + i).value; L$(r, `#${i}o`).textContent = `${x} %`; return x; }), q = Math.round(Math.min(100, Math.min(c, 100 + (c - 100) * .7) * t / 100 / p * 100)), k = q >= 95 ? "--ok" : q >= 75 ? "--moy" : "--no";
   const cx = 180, cy = 138, pt = (a, v) => [cx + Math.cos(a) * v * .82, cy + Math.sin(a) * v * .82], P = [pt(-Math.PI / 2, p), pt(Math.PI * 5 / 6, c), pt(Math.PI / 6, t)];
   L$(r, "svg").innerHTML = `<polygon points="${[-Math.PI / 2, Math.PI * 5 / 6, Math.PI / 6].map((a) => pt(a, 100).join()).join(" ")}" fill="none" stroke="var(--mut)" stroke-dasharray="5 5" stroke-width="2"/><polygon points="${P.map((x) => x.join()).join(" ")}" fill="var(${k})" fill-opacity=".25" stroke="var(${k})" stroke-width="4" stroke-linejoin="round"/><text x="180" y="146" text-anchor="middle" font-size="26" font-weight="700" fill="var(--ink)">${q} %</text><text x="180" y="164" text-anchor="middle" font-size="13" fill="var(--ink)">qualité</text><text x="180" y="16" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">Portée</text><text x="34" y="224" font-size="15" font-weight="700" fill="var(--ink)">Coût</text><text x="326" y="224" text-anchor="end" font-size="15" font-weight="700" fill="var(--ink)">Temps</text>`;
   L$(r, ".out").textContent = q >= 95 ? (p < 100 ? "La portée a baissé, la qualité tient. C’est la solution MoSCoW." : c > 100 ? "Des ressources en plus sauvent la qualité. Le budget, lui, a monté." : "Équilibre. Choisis un imprévu en haut, puis répare.") : q >= 75 ? "Ça grince. Réduis la portée ou ajoute des ressources." : "La qualité s’effondre. Personne ne voudra de cette version.";
  };
  r.oninput = d; L$(r, ".chips").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const s = S[+b.dataset.i];["gp", "gc", "gt"].forEach((k, i) => (L$(r, "#" + k).value = s[i + 1])); d(); }; d();
 } };

LABS.raci = { nom: "Qui décide à bord ?", theme: "plan", txt: "Touche une case pour changer la lettre. Il faut quelqu’un qui réalise et une seule personne qui décide par tâche.",
 monter(r) {
  const T = ["Écrire le code", "Valider le budget", "Former l’équipage"], P = ["Chef", "Dév.", "Finance", "Marins"], C = ["", "R", "A", "C", "I"], g = T.map(() => P.map(() => 0));
  const d = (m = "", cl = "") => { r.innerHTML = `<table class="raci"><tr><th></th>${P.map((p) => `<th>${p}</th>`).join("")}</tr>${T.map((t, i) => `<tr><th>${t}</th>${P.map((p, j) => `<td><button data-i="${i}" data-j="${j}" class="r${C[g[i][j]]}" aria-label="${t}, ${p} : ${C[g[i][j]] || "vide"}">${C[g[i][j]] || "·"}</button></td>`).join("")}</tr>`).join("")}</table><p class="leg">R réalise · A décide · C consulté · I informé</p><button class="pri full" data-v>Vérifier</button><p class="out ${cl}" aria-live="polite">${m}</p>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if ("v" in b.dataset) { const pb = []; g.forEach((l, i) => { const a = l.filter((x) => x === 2).length; if (a !== 1) pb.push(`${T[i]} : ${a ? "plusieurs personnes décident" : "personne ne décide"}.`); else if (!l.includes(1)) pb.push(`${T[i]} : personne ne réalise.`); }); if (g[2][3] === 0) pb.push("Former l’équipage : les marins ne sont même pas prévenus !"); if (!pb.length && g[0][3] === 2) pb.push("Les marins décident du code : es-tu sûr ?"); return d(pb.length ? pb.join(" ") : "RACI solide : chaque tâche a un R et un seul A. Plusieurs réponses sont possibles.", pb.length ? "" : "bien"); } const { i, j } = b.dataset; g[i][j] = (g[i][j] + 1) % 5; d(); L$(r, `[data-i="${i}"][data-j="${j}"]`).focus({ preventScroll: true }); }; d();
 } };

LABS.sprint = { nom: "Charge le sprint", theme: "agile", txt: "L’équipe peut absorber 10 points d’effort. Choisis les fonctions qui apportent le plus de valeur, sans oublier les obligations.",
 monter(r) {
  const F = [["Acheter un billet", 10, 4, 1], ["Supprimer son compte (RGPD)", 4, 2, 1], ["Mot de passe oublié", 6, 1, 0], ["Horaires en direct", 8, 3, 0], ["Visite du bateau en 3D", 5, 8, 0], ["Avatar du passager", 1, 2, 0], ["Payer en plusieurs fois", 6, 5, 0], ["Mode sombre", 2, 1, 0]], CAP = 10, on = new Set();
  const som = (l, k) => l.reduce((s, i) => s + F[i][k], 0); let mx = 0;
  for (let m = 0; m < 2 ** F.length; m++) { const l = F.map((_, i) => i).filter((i) => m >> i & 1); if (som(l, 2) <= CAP && F.every((f, i) => !f[3] || l.includes(i))) mx = Math.max(mx, som(l, 1)); }
  const d = (m = "") => { const l = [...on], e = som(l, 2); r.innerHTML = `<div class="jauge"><i style="width:${Math.min(100, e / CAP * 100)}%;background:var(${e > CAP ? "--no" : "--lin"})"></i><span>${e} sur ${CAP} points d’effort</span></div><div class="opts">${F.map((f, i) => `<button data-i="${i}" aria-pressed="${on.has(i)}" class="${on.has(i) ? "pris" : ""}"><span>${f[0]}</span><small>valeur ${f[1]} · effort ${f[2]}</small></button>`).join("")}</div><button class="pri full" data-v style="margin-top:12px">Lancer le sprint</button><p class="out" aria-live="polite">${m}</p>`; };
  r.onclick = (x) => { const b = x.target.closest("button"); if (!b) return; if ("v" in b.dataset) { const l = [...on], e = som(l, 2), v = som(l, 1), ou = F.filter((f, i) => f[3] && !on.has(i)); return d(e > CAP ? "Trop chargé : l’équipe ne finira pas. Retire quelque chose." : ou.length ? `Il manque un Must : ${ou[0][0]}.` : v < mx ? `Livré, avec ${v} points de valeur. On peut atteindre ${mx}. Compare valeur et effort.` : `Sprint parfait : ${v} points de valeur, tous les Must inclus.`); } const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); d(); L$(r, `[data-i="${i}"]`).focus({ preventScroll: true }); }; d();
 } };

LABS.outil = { nom: "Le bon outil", theme: "projet", txt: "Une situation, quatre outils du cours. Un détail change, et l’outil change aussi.",
 monter(r) {
  const X = [["Deux chefs donnent des ordres contraires sur la même tâche.", "RACI", ["Gantt", "BMC", "SMART"], "On ne sait pas qui décide : il faut un seul A."], ["Deux tâches ont la même équipe et se chevauchent en mars.", "Gantt", ["RACI", "MoSCoW", "BMC"], "Le problème est dans le calendrier, pas dans les rôles."], ["Un ami a une idée d’entreprise et veut la vérifier sur une page.", "BMC", ["Project Canvas", "Cahier des charges", "Gantt"], "On étudie un modèle d’entreprise."], ["Un ami a un projet avec une fin, un sponsor et des livrables. Il veut le résumer sur une page.", "Project Canvas", ["BMC", "RACI", "Shareholder value"], "C’est un projet temporaire, pas un modèle d’entreprise."], ["Il reste 3 semaines et 12 fonctions à faire.", "MoSCoW", ["Golden Circle", "SMART", "BMC"], "On garde les Must et on réduit la portée."], ["L’objectif du projet est : « faire mieux qu’avant ».", "SMART", ["MoSCoW", "RACI", "Gantt"], "Il manque une cible, une mesure et une date."], ["L’équipe vend bien, mais personne ne sait dire pourquoi l’entreprise existe.", "Golden Circle", ["BMC", "Shareholder value", "SMART"], "On commence par le pourquoi."], ["Les actionnaires demandent sur quels leviers agir pour valoir plus.", "Shareholder value", ["BMC", "Golden Circle", "Triple contrainte"], "Revenus, marge, actifs, marque."], ["Le client veut plus de fonctions, à la même date et au même prix.", "Triple contrainte", ["Shareholder value", "Gantt", "Golden Circle"], "Si un sommet bouge, un autre doit bouger."], ["Le prestataire demande : « Que doit faire la solution, exactement ? »", "Cahier des charges", ["Project Canvas", "BMC", "RACI"], "Il a besoin des exigences et des contraintes."]];
  let l = melL(X), i = 0, b1 = 0, pr = true;
  const d = () => { pr = true; r.innerHTML = i < l.length ? `<p class="leg">${i + 1} sur ${l.length}</p><div class="etiq">${l[i][0]}</div><div class="opts">${melL([l[i][1], ...l[i][2]]).map((o) => `<button data-o="${o}">${o}</button>`).join("")}</div><p class="out" aria-live="polite"></p>` : `<div class="etiq">${b1} sur ${l.length} du premier coup</div><button class="pri full" data-z>Recommencer</button>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if ("z" in b.dataset) { l = melL(X); i = b1 = 0; return d(); } if ("s" in b.dataset) { i++; return d(); } if (b.dataset.o === l[i][1]) { b1 += pr; b.classList.add("ok"); r.querySelectorAll("[data-o]").forEach((x) => (x.disabled = true)); L$(r, ".out").innerHTML = `${l[i][3]}<br><button class="pri full" data-s style="margin-top:12px">Suivant</button>`; } else { pr = false; b.classList.add("no"); b.disabled = true; L$(r, ".out").textContent = "Pas celui-là. Quelle est la vraie question dans cette situation ?"; } }; d();
 } };
if (typeof module !== "undefined") module.exports = LABS;
