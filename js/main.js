// =========================================================
// Portfólio — interações
// =========================================================

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const poucoMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Tema claro / escuro ----------
$('.theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const novo = root.dataset.theme === 'escuro' ? 'claro' : 'escuro';
  root.dataset.theme = novo;
  localStorage.setItem('tema-site', novo);
});

// ---------- Menu: destaca a seção que está na tela ----------
const navLinks = $$('.nav a');
if ('IntersectionObserver' in window) {
  const secoes = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      // a seção "Onde quero atuar" não tem botão no menu: conta como Projetos
      const id = entry.target.id === 'areas' ? 'projetos' : entry.target.id;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach((s) => secoes.observe(s));
}

// ---------- Efeito de digitação ----------
// Leitores de tela recebem o texto inteiro de uma vez (span .sr-only);
// na tela, as letras aparecem uma a uma, como alguém digitando.
const textoDe = (el) => el.dataset.texto || el.textContent.trim();

async function digitar(el, { velocidade = 55, manterCursor = false } = {}) {
  const texto = textoDe(el);
  el.dataset.texto = texto;
  const token = (el._digitacao = {});
  el.textContent = '';
  const leitor = document.createElement('span');
  leitor.className = 'sr-only';
  leitor.textContent = texto;
  const tela = document.createElement('span');
  tela.setAttribute('aria-hidden', 'true');
  const cursor = document.createElement('span');
  cursor.className = 'cursor cursor--digitando';
  cursor.setAttribute('aria-hidden', 'true');
  el.append(leitor, tela, cursor);

  for (const letra of texto) {
    if (el._digitacao !== token) return;
    tela.textContent += letra;
    // ritmo humano: varia um pouco e pausa mais depois de espaço e pontuação
    let ms = velocidade * (0.6 + Math.random() * 0.8);
    if (letra === ' ') ms += velocidade * 0.6;
    if (/[.,·]/.test(letra)) ms += velocidade * 3;
    await espera(ms);
  }
  cursor.classList.remove('cursor--digitando');
  if (!manterCursor) cursor.hidden = true;
}

// ---------- Tela de boas-vindas ----------
const loader = $('#loader');
const loaderPronto = (async () => {
  if (!document.documentElement.classList.contains('com-loader')) { loader.hidden = true; return; }

  // pular com clique ou tecla
  let pular;
  const pulou = new Promise((r) => { pular = r; });
  loader.addEventListener('click', () => pular());
  addEventListener('keydown', () => pular(), { once: true });

  const barra = $('.loader__bar span', loader);
  const pct = $('.loader__pct', loader);
  const status = $('.loader__status', loader);
  const etapas = ['carregando projetos', 'organizando experiências', 'conectando contatos', 'pronto!'];

  const progresso = (async () => {
    const duracao = 2600;
    const t0 = performance.now();
    let agora = 0;
    while (agora < 1) {
      agora = Math.min(1, (performance.now() - t0) / duracao);
      const v = 1 - Math.pow(1 - agora, 2.2);       // começa rápido e desacelera no fim
      barra.style.transform = `scaleX(${v})`;
      pct.textContent = Math.round(v * 100) + '%';
      status.textContent = etapas[Math.min(etapas.length - 1, Math.floor(v * (etapas.length - 1) + 0.02))];
      await new Promise(requestAnimationFrame);
    }
  })();
  const titulo = (async () => {
    await espera(250);
    await digitar($('.loader__title', loader), { velocidade: 55, manterCursor: true });
  })();

  await Promise.race([Promise.all([progresso, titulo]).then(() => espera(450)), pulou]);

  sessionStorage.setItem('boasVindas', '1');
  loader.classList.add('loader--saindo');
  await espera(poucoMovimento ? 500 : 750);
  document.documentElement.classList.remove('com-loader');
  loader.hidden = true;
})();

// ---------- Profissão digitada e apagada em loop ----------
// Troque ou acrescente frases nesta lista:
const papeis = ['Desenvolvedor Back-end', 'Análise de Dados', 'Estudante de ADS', 'Java · Python · SQL'];
const roleTexto = $('.role__text');
const roleCursor = $('.role .cursor');

async function loopPapeis() {
  let i = 0;
  roleTexto.textContent = '';
  for (;;) {
    const frase = papeis[i % papeis.length];
    roleCursor.classList.add('cursor--digitando');
    for (const letra of frase) {
      roleTexto.textContent += letra;
      await espera(70 + Math.random() * 60);
    }
    roleCursor.classList.remove('cursor--digitando');
    await espera(1800);
    roleCursor.classList.add('cursor--digitando');
    while (roleTexto.textContent.length) {
      roleTexto.textContent = roleTexto.textContent.slice(0, -1);
      await espera(35);
    }
    await espera(350);
    i++;
  }
}

// ---------- Elementos aparecem ao rolar a página ----------
const heroItens = $$('.hero > *');
const animaveis = $$('.section__title, .section__sub, .about, .about__text, .block, .project, .more, .area, .section .center, .contact-card, .footer');

heroItens.forEach((el, i) => { el.dataset.reveal = ''; el.style.setProperty('--d', i * 110 + 'ms'); });
if ('IntersectionObserver' in window) {
  // pequeno atraso entre itens vizinhos, para entrarem em sequência
  animaveis.forEach((el) => {
    const irmaos = animaveis.filter((o) => o.parentElement === el.parentElement);
    el.style.setProperty('--d', Math.min(irmaos.indexOf(el), 5) * 90 + 'ms');
    el.dataset.reveal = '';
  });
  const revelar = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revelar.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  animaveis.forEach((el) => revelar.observe(el));
}

// Depois da tela de boas-vindas: a apresentação entra e a profissão começa a ser digitada
(async () => {
  await loaderPronto;
  await espera(150);
  heroItens.forEach((el) => el.classList.add('is-visible'));
  await espera(700);
  loopPapeis();
})();

// ---------- "Sobre mim" digitado quando aparece na tela ----------
// Mantém negritos e outras marcações: digita nó de texto por nó de texto.
// Esvazia o elemento já no carregamento e devolve a função que o digita depois.
function prepararDigitacao(el) {
  const copia = el.cloneNode(true);             // leitores de tela leem o texto inteiro
  copia.classList.add('sr-only');
  el.before(copia);
  el.setAttribute('aria-hidden', 'true');
  // reserva o espaço para o texto não "pular" enquanto é digitado
  el.style.minHeight = el.offsetHeight + 'px';
  const lado = getComputedStyle(el).display.startsWith('inline') || getComputedStyle(el.parentElement).display.includes('flex');
  if (lado) el.style.minWidth = el.offsetWidth + 'px';   // etiquetas lado a lado não empurram as vizinhas
  el.style.visibility = 'hidden';

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nos = [];
  while (walker.nextNode()) nos.push(walker.currentNode);
  const textos = nos.map((n) => n.textContent.replace(/\s+/g, ' '));
  nos.forEach((n) => { n.textContent = ''; });
  const tamanho = textos.join('').trim().length;

  return async () => {
    // textos longos são digitados mais rápido, para ninguém ficar esperando
    const velocidade = tamanho > 80 ? 9 : tamanho > 30 ? 20 : 32;
    el.style.visibility = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor cursor--digitando';
    for (let i = 0; i < nos.length; i++) {
      nos[i].after(cursor);
      for (const letra of textos[i]) {
        nos[i].textContent += letra;
        let ms = velocidade * (0.5 + Math.random());
        if (/[.,]/.test(letra)) ms += velocidade * 6;
        await espera(ms);
      }
    }
    cursor.remove();
    el.style.minHeight = '';
    el.style.minWidth = '';
    el.removeAttribute('aria-hidden');
    copia.remove();
  };
}

// Cada grupo é digitado, em ordem, quando aparece na tela:
// o nome e os parágrafos do "Sobre mim", depois Formação, Experiência, Habilidades e Idiomas.
const gruposDigitados = [
  { gatilho: $('.about__name'), itens: [$('.about__name'), ...$$('.about__text p')] },
  ...$$('#sobre .block').map((bloco) => ({
    gatilho: bloco,
    itens: $$('.block__title, p, dt, .tag', bloco),
  })),
].filter((g) => g.gatilho);

if ('IntersectionObserver' in window) {
  let fila = Promise.resolve();                 // um grupo só começa quando o anterior termina
  gruposDigitados.forEach((grupo) => {
    const digitadores = grupo.itens.map(prepararDigitacao);
    const observar = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observar.disconnect();
      fila = fila.then(async () => {
        for (const digitarItem of digitadores) await digitarItem();
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    observar.observe(grupo.gatilho);
  });
}

// ---------- Brilho que segue o mouse nos cards de áreas ----------
$$('.area').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', e.clientX - r.left + 'px');
    card.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

// ---------- Copiar e-mail ----------
$$('.copy').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'copiado!';
    } catch {
      btn.textContent = 'erro ao copiar';
    }
    setTimeout(() => { btn.textContent = 'copiar'; }, 1800);
  });
});

// ---------- Ano atual no rodapé ----------
$('#ano').textContent = new Date().getFullYear();

// =========================================================
// Terminal escondido: abre com a tecla `
// =========================================================
const term = $('#terminal');
const out = $('#term-out');
const form = $('#term-form');
const input = $('#term-input');
const historico = [];
let pos = 0;

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const escreve = (html, cls = '') => {
  const div = document.createElement('div');
  if (cls) div.className = cls;
  div.innerHTML = html;
  out.appendChild(div);
  out.scrollTop = out.scrollHeight;
};
const projetos = () => $$('.project');

const comandos = {
  help: ['lista os comandos', () => {
    escreve(Object.entries(comandos).map(([n, [d]]) => `  ${n.padEnd(10)}<span class="dim">${d}</span>`).join('\n'));
  }],
  whoami: ['quem sou eu', () => {
    escreve('José Rodrigo Pereira de Andrade\nestudante de ADS, procurando estágio em back-end ou dados');
  }],
  projetos: ['lista os projetos', () => {
    escreve(projetos().map((p, i) => {
      const tags = $$('.project__tags li', p).map((li) => li.textContent).join(' · ');
      return `  ${i + 1}  ${esc($('h3', p).textContent)}  <span class="dim">${esc(tags)}</span>`;
    }).join('\n') + '\n<span class="dim">digite "ver 1" para ir até um projeto</span>');
  }],
  ver: ['vai até um projeto: ver 2', (arg) => {
    const p = projetos()[parseInt(arg, 10) - 1];
    if (!p) { escreve('uso: ver <número>  (veja a lista com "projetos")', 'err'); return; }
    term.close();
    p.scrollIntoView({ behavior: poucoMovimento ? 'auto' : 'smooth', block: 'center' });
    p.classList.add('is-destaque');
    setTimeout(() => p.classList.remove('is-destaque'), 1800);
  }],
  contato: ['meus contatos', () => {
    escreve($$('.contact-card').map((c) =>
      `  ${esc($('.contact-card__label', c).textContent).padEnd(10)}${$('a', c).outerHTML}`).join('\n'));
  }],
  cv: ['baixa o currículo', () => {
    escreve('baixando...', 'ok');
    $('a[download]').click();
  }],
  tema: ['troca o tema', () => {
    $('.theme-toggle').click();
    escreve(`tema: ${document.documentElement.dataset.theme}`, 'ok');
  }],
  clear: ['limpa a tela', () => { out.innerHTML = ''; }],
  exit: ['fecha o terminal', () => term.close()],
};

function executar(linha) {
  const texto = linha.trim();
  escreve(`<span class="ok">~ $</span> ${esc(texto)}`);
  if (!texto) return;
  historico.push(texto);
  pos = historico.length;
  const [nome, ...resto] = texto.split(/\s+/);
  if (nome === 'sudo') { escreve('permissão negada (mas um estágio resolveria isso)', 'err'); return; }
  const cmd = comandos[nome.toLowerCase()];
  if (!cmd) { escreve(`comando não encontrado: ${esc(nome)}  (tente "help")`, 'err'); return; }
  cmd[1](resto.join(' '));
}

function abrirTerminal() {
  if (!out.childElementCount) escreve('<span class="dim">digite "help" para ver os comandos</span>');
  term.showModal();
  input.focus();
}

document.addEventListener('keydown', (e) => {
  const digitando = /input|textarea/i.test(document.activeElement.tagName);
  if (e.key === '`' && !digitando && !term.open && loader.hidden) { e.preventDefault(); abrirTerminal(); }
});
$('.terminal__close').addEventListener('click', () => term.close());
term.addEventListener('click', (e) => { if (e.target === term) term.close(); else input.focus(); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  executar(input.value);
  input.value = '';
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && pos > 0) { e.preventDefault(); input.value = historico[--pos]; }
  else if (e.key === 'ArrowDown') { e.preventDefault(); pos = Math.min(historico.length, pos + 1); input.value = historico[pos] || ''; }
  else if (e.key === 'Tab') {
    e.preventDefault();
    const achados = Object.keys(comandos).filter((c) => c.startsWith(input.value.toLowerCase()));
    if (achados.length === 1) input.value = achados[0] + ' ';
  }
});
