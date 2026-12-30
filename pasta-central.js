/* Pasta central: uma só conexão de pasta para todos os painéis de comercialadrclaude-adr.github.io.
   Os sites desse endereço dividem o armazenamento do navegador. A pasta conectada em um deles fica em
   IndexedDB "aguas_central_pasta" > loja "pasta" > chave "raiz" (o mesmo combinado do painel de corte e religação).

   Uso em outro repositório:
     <script src="/Central-Comercial/pasta-central.js"></script>
     PastaCentral.ligar({
       nomes: ['Produtividade de Esgoto'],            // subpasta do painel dentro da pasta-raiz
       pronto: async (pasta, raiz) => { ... },        // já com permissão de leitura
       clique: (raiz) => { ... },                     // opcional: o navegador espera um clique para liberar
       semPasta: (raiz) => { ... }                    // opcional: nada conectado (raiz null) ou subpasta não achada
     });
     botao.onclick = () => PastaCentral.conectar();   // conecta e avisa os outros painéis abertos */
(() => {
  const BANCO = 'aguas_central_pasta', LOJA = 'pasta', CHAVE = 'raiz';
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel(BANCO) : null;
  const ouvintes = new Set();
  const suporta = () => 'showDirectoryPicker' in window;

  const banco = (modo, f) => new Promise((ok, erro) => {
    const q = indexedDB.open(BANCO, 1);
    q.onupgradeneeded = () => q.result.createObjectStore(LOJA);
    q.onerror = () => erro(q.error);
    q.onsuccess = () => {
      const db = q.result;
      db.onversionchange = () => db.close();
      try {
        const t = db.transaction(LOJA, modo), p = f(t.objectStore(LOJA));
        t.oncomplete = () => { db.close(); ok(p.result); };
        t.onerror = t.onabort = () => { db.close(); erro(t.error); };
      } catch (e) { db.close(); erro(e); }
    };
  });

  const avisa = (h) => ouvintes.forEach((f) => f(h));
  if (canal) canal.onmessage = async () => avisa(await ler());

  async function ler() {
    try { const h = await banco('readonly', (l) => l.get(CHAVE)); return h && h.kind === 'directory' ? h : null; } catch (e) { return null; }
  }
  /* devolve false quando o navegador não deixa guardar */
  async function guardar(h) {
    try { await banco('readwrite', (l) => l.put(h, CHAVE)); } catch (e) { return false; }
    navigator.storage?.persist?.();
    canal?.postMessage('mudou');
    return true;
  }
  async function remover() {
    try { await banco('readwrite', (l) => l.delete(CHAVE)); } catch (e) { return false; }
    canal?.postMessage('mudou');
    return true;
  }
  /* pedir=true só funciona dentro de um clique da pessoa */
  async function permitida(h, pedir) {
    try {
      if (await h.queryPermission({ mode: 'read' }) === 'granted') return true;
      return !!pedir && await h.requestPermission({ mode: 'read' }) === 'granted';
    } catch (e) { return false; }
  }
  /* chamar em um clique; devolve null se a pessoa cancelar */
  async function conectar() {
    let h;
    try { h = await window.showDirectoryPicker({ id: 'central-comercial', mode: 'read' }); } catch (e) { if (e.name === 'AbortError') return null; throw e; }
    await guardar(h);
    avisa(h);
    return h;
  }

  const simples = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  /* acha a subpasta do painel pelo nome (sem acento, maiúscula ou pontuação), a mais próxima da raiz */
  async function subpasta(raiz, nomes, fundo = 3) {
    const alvos = [].concat(nomes || []).map((n) => (n instanceof RegExp ? n : simples(n)));
    if (!alvos.length) return raiz;
    const serve = (n) => alvos.some((a) => (a instanceof RegExp ? n.search(a) >= 0 : simples(n) === a));
    if (serve(raiz.name)) return raiz;
    let nivel = [raiz];
    for (let i = 0; i < fundo && nivel.length; i++) {
      const prox = [];
      for (const d of nivel) for await (const [n, h] of d.entries()) {
        if (h.kind !== 'directory' || n[0] === '.') continue;
        if (serve(n)) return h;
        prox.push(h);
      }
      nivel = prox;
    }
    return null;
  }

  /* liga um painel à pasta central: abre sozinho, espera o clique se for preciso e acompanha as trocas */
  function ligar({ nomes, pronto, clique, semPasta }) {
    let atual = null, armado = false;
    async function abre(h, pedir) {
      atual = h;
      if (!h) return semPasta?.(null);
      if (!await permitida(h, pedir)) {
        if (atual !== h) return;
        clique?.(h);
        if (!armado) { armado = true; addEventListener('click', () => { armado = false; if (atual) abre(atual, true); }, { once: true, capture: true }); }
        return;
      }
      const p = await subpasta(h, nomes);
      if (atual !== h) return;                         // trocaram a pasta enquanto procurava
      return p ? pronto(p, h) : semPasta?.(h);
    }
    const muda = (h) => abre(h, false).catch((e) => { console.error(e); semPasta?.(h); });
    ouvintes.add(muda);
    ler().then(muda);
    return () => ouvintes.delete(muda);
  }

  window.PastaCentral = { suporta, ler, guardar, remover, permitida, conectar, subpasta, ligar, aoMudar: (f) => { ouvintes.add(f); return () => ouvintes.delete(f); } };
})();
