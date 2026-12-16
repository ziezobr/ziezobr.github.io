import e from "./index-catalog-r4-20261214.js";
import { TMDBBrowse as t } from "./index-catalog-r4-20261214.js";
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
	return e && t.searchParams.set("v", String(Date.now())), a = fetch(t, { cache: "no-cache" }).then(async (e) => {
		if (!e.ok) throw Error("Não foi possível carregar o catálogo. Tente novamente.");
		let t = await e.json();
		if (!Array.isArray(t.items) || !t.updatedAt) throw Error("O catálogo está sendo atualizado. Tente novamente em instantes.");
		return i = t, t;
	}).finally(() => {
		a = void 0;
	}), a;
}
const raulsPosterPath = "/m25iRuAwxnYTEBVdOH1h5c2V0gg.jpg";
function isRaulsSeries(row) {
	return row[1] === "tv" && Number(row[0]) === 336108;
}
function s(e) {
	let t = e[8].map((e) => r[e] || e), posterPath = e[5] || (isRaulsSeries(e) ? raulsPosterPath : "");
	return {
		id: e[0],
		type: e[1],
		title: e[2],
		year: e[3],
		rating: e[4],
		poster: posterPath ? "https://image.tmdb.org/t/p/w500" + posterPath : "/stream/icons/icon-512.png",
		backdrop: e[6] ? "https://image.tmdb.org/t/p/original" + e[6] : posterPath ? "https://image.tmdb.org/t/p/w780" + posterPath : "/stream/icons/icon-512.png",
		overview: e[7] || "Abra os detalhes para saber mais sobre este título.",
		genres: t,
		genre: t[0] || "Outros",
		runtime: "Duração a confirmar",
		durationMinutes: 0,
		sourceUrl: `https://www.themoviedb.org/${e[1]}/${e[0]}`
	};
}
function c({ view: a, query: c, kids: l, onSelect: u, onSave: d, saved: f, user: p, onAuthRequest: m }) {
	let [h, g] = e.useState("auto"), [_, v] = e.useState(i), [y, b] = e.useState(""), [x, S] = e.useState(!i), [C, w] = e.useState(0), [T, E] = e.useState(a === "movies" ? "movie" : a === "series" ? "tv" : "all"), [D, O] = e.useState("catalog"), [k, A] = e.useState(36);
	e.useEffect(() => {
		let e = !0;
		return S(!0), b(""), o(C > 0).then((t) => {
			e && v(t);
		}).catch(() => {
			e && b("Não foi possível conectar ao catálogo. Confira sua conexão e tente novamente.");
		}).finally(() => {
			e && S(!1);
		}), () => {
			e = !1;
		};
	}, [C]), e.useEffect(() => {
		A(36);
	}, [
		c,
		T,
		D
	]), e.useEffect(() => {
		g("auto");
	}, [c]);
	let j = e.useMemo(() => {
		let e = n(c.trim()).split(/\s+/).filter(Boolean), rows = _?.items || [], hasRaulsSeries = e.length > 0 && e.every(token => "rauls".includes(token)) && rows.some(isRaulsSeries), t = rows.filter((t) => (!hasRaulsSeries || !(t[1] === "movie" && Number(t[0]) === 1875778 && n(t[2].trim()) === "rauls")) && (T === "all" || (T === "movie" || T === "tv" ? t[1] === T : t[8].includes(T))) && e.every((e) => n(t[2] + " " + t[9]).includes(e)));
		return D === "rating" && t.sort((e, t) => t[4] - e[4] || t[3].localeCompare(e[3])), D === "year" && t.sort((e, t) => t[3].localeCompare(e[3]) || t[4] - e[4]), D === "name" && t.sort((e, t) => e[2].localeCompare(t[2], "pt-BR")), t;
	}, [
		_,
		c,
		T,
		D
	]);
	if (l) return e.createElement("div", { className: "empty-state" }, e.createElement("h2", null, "Explore com o perfil adequado."), e.createElement("p", null, "Este catálogo não informa a classificação etária de todos os títulos. Use um perfil adulto para explorar a coleção completa."));
	if (h === "tmdb" || h === "auto" && _ && !j.length && c.trim() && p) return e.createElement(e.Fragment, null, e.createElement("button", {
		className: "secondary",
		onClick: () => g("provider")
	}, "Voltar ao catálogo EmbedMovies"), e.createElement(t, {
		view: a,
		query: c,
		kids: l,
		onSelect: u,
		onSave: d,
		saved: f,
		user: !!p,
		onAuthRequest: m || (() => {})
	}));
	let M = j.slice(0, k).map(s);
	return e.createElement("div", { className: "provider-catalog" }, e.createElement("div", { className: "browse-filters" }, e.createElement("div", null, e.createElement("strong", null, _ ? `${j.length.toLocaleString("pt-BR")} títulos` : "Catálogo EmbedMovies"), e.createElement("small", null, "Filmes, séries, animes e doramas")), e.createElement("div", null, e.createElement("select", {
		"aria-label": "Categoria do catálogo",
		value: T,
		onChange: (e) => E(e.target.value)
	}, Object.entries(r).map(([t, n]) => e.createElement("option", {
		key: t,
		value: t
	}, n))), e.createElement("select", {
		"aria-label": "Ordenar catálogo",
		value: D,
		onChange: (e) => O(e.target.value)
	}, e.createElement("option", { value: "catalog" }, "Seleção do catálogo"), e.createElement("option", { value: "year" }, "Mais recentes"), e.createElement("option", { value: "rating" }, "Melhor avaliação"), e.createElement("option", { value: "name" }, "De A a Z")), e.createElement("button", {
		className: "secondary",
		disabled: x,
		onClick: () => w((e) => e + 1)
	}, "Atualizar"))), _ && e.createElement("p", { className: "tmdb-hint" }, "Catálogo sincronizado em ", new Date(_.updatedAt).toLocaleDateString("pt-BR"), ". A reprodução depende da disponibilidade do player."), x && e.createElement("p", {
		className: "tmdb-status",
		role: "status"
	}, "Carregando o catálogo completo…"), y && e.createElement("div", {
		role: "alert",
		className: "tmdb-status"
	}, e.createElement("p", null, y), e.createElement("button", {
		className: "secondary",
		onClick: () => w((e) => e + 1)
	}, "Tentar novamente")), e.createElement("div", { className: "catalog-grid" }, M.map((t) => {
		let n = `${t.type}-${t.id}`;
		return e.createElement("article", {
			className: "title-card",
			key: n
		}, e.createElement("div", { className: "cover-wrap" }, e.createElement("button", {
			className: "cover-button",
			"aria-label": `Ver detalhes de ${t.title}`,
			onClick: () => u(t)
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
	})), !x && !y && !j.length && e.createElement("div", { className: "empty-state" }, e.createElement("h2", null, "Nenhum título encontrado."), e.createElement("p", null, "Tente outro nome ou selecione Todo o catálogo."), e.createElement("button", {
		className: "secondary",
		onClick: () => g("tmdb")
	}, "Buscar lançamentos no TMDB")), k < j.length && e.createElement("button", {
		className: "secondary load-more",
		onClick: () => A((e) => e + 36)
	}, "Carregar mais · ", Math.min(k, j.length), " de ", j.length.toLocaleString("pt-BR")));
}
export { c as ProviderCatalog };
