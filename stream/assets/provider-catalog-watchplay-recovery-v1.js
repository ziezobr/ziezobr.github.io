import e from "./index-watchplay-recovery-v1.js";
import { TMDBBrowse as t } from "./index-watchplay-recovery-v1.js";
// .local/provider-catalog-entry.js
var n = (e) => e.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), r = {
	all: "Todo o catálogo",
	movie: "Filmes",
	tv: "Séries",
	anime: "Animes",
	dorama: "Doramas"
}, i, a;
function o(e = !1) {
	if (i && !e) return Promise.resolve(i);
	if (a) return a;
	let t = new URL("catalog/embedmovies.json", new URL(".", location.href));
	e && t.searchParams.set("v", String(Date.now()));
	let n = new AbortController(), r = setTimeout(() => n.abort(), 2e4);
	return a = fetch(t, {
		cache: "no-cache",
		signal: n.signal
	}).then(async (e) => {
		if (!e.ok) throw Error("Não foi possível carregar o catálogo. Tente novamente.");
		let t = await e.json();
		if (!Array.isArray(t.items) || !t.updatedAt) throw Error("O catálogo está sendo atualizado. Tente novamente em instantes.");
		return i = t, t;
	}).finally(() => {
		clearTimeout(r), a = void 0;
	}), a;
}
function s(e) {
	let t = e[8].map((e) => r[e] || e);
	return {
		id: e[0],
		type: e[1],
		title: e[2],
		year: e[3],
		rating: e[4],
		poster: e[1] === "tv" && e[0] === 336108 || e[1] === "movie" && e[0] === 1875778 ? "/stream/assets/rauls-poster.webp" : e[5] ? "https://image.tmdb.org/t/p/w500" + e[5] : "/stream/icons/icon-512.png",
		backdrop: e[6] ? "https://image.tmdb.org/t/p/original" + e[6] : e[5] ? "https://image.tmdb.org/t/p/w780" + e[5] : "/stream/icons/icon-512.png",
		overview: e[7] || "Abra os detalhes para saber mais sobre este título.",
		genres: t,
		genre: t[0] || "Outros",
		runtime: "Duração a confirmar",
		durationMinutes: 0,
		sourceUrl: `https://www.themoviedb.org/${e[1]}/${e[0]}`
	};
}
function c({ view: a, query: c, kids: l, onSelect: u, onSave: d, saved: f, user: p, onAuthRequest: m }) {
	let h = (e) => {
		e.type === "tv" && e.id === 336108 || e.type === "movie" && e.id === 1875778 ? window.location.assign("/stream/institucional/") : u(e);
	}, g = a === "search" ? c : "", [_, v] = e.useState("auto"), [y, b] = e.useState(i), [x, S] = e.useState(""), [C, w] = e.useState(!i), [T, E] = e.useState(0), [D, O] = e.useState(a === "movies" ? "movie" : a === "series" ? "tv" : "all"), [k, A] = e.useState("catalog"), [j, M] = e.useState(36);
	e.useEffect(() => {
		let e = !0;
		return w(!0), S(""), o(T > 0).then((t) => {
			e && b(t);
		}).catch(() => {
			e && S("Não foi possível conectar ao catálogo. Confira sua conexão e tente novamente.");
		}).finally(() => {
			e && w(!1);
		}), () => {
			e = !1;
		};
	}, [T]), e.useEffect(() => {
		M(36);
	}, [
		g,
		D,
		k
	]), e.useEffect(() => {
		v("auto");
	}, [g]), e.useEffect(() => {
		O(a === "movies" ? "movie" : a === "series" ? "tv" : "all"), v("auto"), M(36);
	}, [a]);
	let N = e.useMemo(() => {
		let e = n(g.trim()).split(/\s+/).filter(Boolean), t = (y?.items || []).filter((t) => (D === "all" || (D === "movie" || D === "tv" ? t[1] === D : t[8].includes(D))) && e.every((e) => n(t[2] + " " + t[9]).includes(e)));
		return k === "rating" && t.sort((e, t) => t[4] - e[4] || t[3].localeCompare(e[3])), k === "year" && t.sort((e, t) => t[3].localeCompare(e[3]) || t[4] - e[4]), k === "name" && t.sort((e, t) => e[2].localeCompare(t[2], "pt-BR")), t;
	}, [
		y,
		g,
		D,
		k
	]);
	if (l) return e.createElement("div", { className: "empty-state" }, e.createElement("h2", null, "Explore com o perfil adequado."), e.createElement("p", null, "Este catálogo não informa a classificação etária de todos os títulos. Use um perfil adulto para explorar a coleção completa."));
	if (_ === "tmdb" || _ === "auto" && y && !N.length && g.trim() && p) return e.createElement(e.Fragment, null, e.createElement("button", {
		className: "secondary",
		onClick: () => v("provider")
	}, "Voltar ao catálogo EmbedMovies"), e.createElement(t, {
		view: a,
		query: g,
		kids: l,
		onSelect: h,
		onSave: d,
		saved: f,
		user: !!p,
		onAuthRequest: m || (() => {})
	}));
	let P = N.slice(0, j).map(s);
	return e.createElement("div", { className: "provider-catalog" }, e.createElement("div", { className: "browse-filters" }, e.createElement("div", null, e.createElement("strong", null, y ? `${N.length.toLocaleString("pt-BR")} títulos` : "Catálogo EmbedMovies"), e.createElement("small", null, "Filmes, séries, animes e doramas")), e.createElement("div", null, e.createElement("select", {
		"aria-label": "Categoria do catálogo",
		value: D,
		onChange: (e) => O(e.target.value)
	}, Object.entries(r).map(([t, n]) => e.createElement("option", {
		key: t,
		value: t
	}, n))), e.createElement("select", {
		"aria-label": "Ordenar catálogo",
		value: k,
		onChange: (e) => A(e.target.value)
	}, e.createElement("option", { value: "catalog" }, "Seleção do catálogo"), e.createElement("option", { value: "year" }, "Mais recentes"), e.createElement("option", { value: "rating" }, "Melhor avaliação"), e.createElement("option", { value: "name" }, "De A a Z")), e.createElement("button", {
		className: "secondary",
		disabled: C,
		onClick: () => E((e) => e + 1)
	}, "Atualizar"))), y && e.createElement("p", { className: "tmdb-hint" }, "Catálogo sincronizado em ", new Date(y.updatedAt).toLocaleDateString("pt-BR"), ". A reprodução depende da disponibilidade do player."), C && e.createElement("p", {
		className: "tmdb-status",
		role: "status"
	}, "Carregando o catálogo completo…"), x && e.createElement("div", {
		role: "alert",
		className: "tmdb-status"
	}, e.createElement("p", null, x), e.createElement("button", {
		className: "secondary",
		onClick: () => E((e) => e + 1)
	}, "Tentar novamente")), e.createElement("div", { className: "catalog-grid" }, P.map((t) => {
		let n = `${t.type}-${t.id}`;
		return e.createElement("article", {
			className: "title-card",
			key: n
		}, e.createElement("div", { className: "cover-wrap" }, e.createElement("button", {
			className: "cover-button",
			"aria-label": `Ver detalhes de ${t.title}`,
			onClick: () => h(t)
		}, e.createElement("img", {
			src: t.poster,
			alt: t.title,
			loading: "lazy",
			decoding: "async"
		}), e.createElement("span", { className: "cover-shade" }), e.createElement("span", { className: "card-play" }, "▶")), e.createElement("button", {
			className: "save-button",
			"aria-label": `${f.has(n) ? "Remover" : "Adicionar"} ${t.title} ${f.has(n) ? "da" : "à"} Minha Lista`,
			onClick: () => d(t)
		}, f.has(n) ? "✓" : "+")), e.createElement("div", { className: "card-copy" }, e.createElement("h3", null, t.title), e.createElement("p", null, t.year || "Ano a confirmar", " · ", t.type === "tv" ? "Série" : "Filme", t.rating > 0 ? ` · ★ ${t.rating.toFixed(1)}` : "")));
	})), !C && !x && !N.length && e.createElement("div", { className: "empty-state" }, e.createElement("h2", null, "Nenhum título encontrado."), e.createElement("p", null, "Tente outro nome ou selecione Todo o catálogo."), e.createElement("button", {
		className: "secondary",
		onClick: () => v("tmdb")
	}, "Buscar lançamentos no TMDB")), j < N.length && e.createElement("button", {
		className: "secondary load-more",
		onClick: () => M((e) => e + 36)
	}, "Carregar mais · ", Math.min(j, N.length), " de ", N.length.toLocaleString("pt-BR")));
}
export { c as ProviderCatalog };
