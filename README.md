# Portfólio — José Rodrigo

Site estático feito só com HTML, CSS e JavaScript. Não precisa instalar nada.

## Estrutura

```
portfolio-profissional/
├── index.html      → todo o conteúdo (textos, projetos, links)
├── css/style.css   → visual (cores, fontes, espaçamentos)
├── js/main.js      → tema, tela de boas-vindas, digitação, animações, copiar e-mail e terminal
└── assets/         → prints dos projetos, currículo em PDF e (depois) sua foto
```

## Como abrir

Dê dois cliques no `index.html`, ou use a extensão **Live Server** do VS Code.

## O que falta fazer

- **Revisar os textos dos projetos:** confira se tudo está do jeito que aconteceu.
- **Foto:** salve como `assets/foto.jpg` e siga o comentário "SUA FOTO" no `index.html`.

## O que dá para mudar

- **Cores:** ficam nas variáveis do começo do `css/style.css` (uma lista para o tema claro e outra para o escuro).
- **Tema inicial:** o site abre no claro. Para abrir no escuro, troque `'claro'` por `'escuro'` no `<head>` do `index.html`.
- **Profissões digitadas no topo:** lista `papeis` no `js/main.js`.
- **Prints dos projetos:** ficam em `assets/projeto-*.jpg`. Para trocar, salve uma imagem nova com o mesmo nome.
- **Novo projeto:** copie um `<article class="project">` inteiro no `index.html` e troque textos, imagem, etiquetas e links.
- **Tela de boas-vindas:** aparece uma vez por aba. O texto fica no `index.html` (`loader__title`) e o tempo da barra em `duracao`, no `js/main.js`. Para vê-la de novo, abra o site numa aba nova.
- **Terminal escondido:** abre com a tecla `` ` ``. Os comandos ficam no objeto `comandos` do `js/main.js`.

## Versões anteriores

Guardadas só para comparar (podem ser apagadas):
`_versao-original/` (modelo inicial), `_versao-colorida/` (azul e roxo), `_versao-terminal/` (visual de IDE), `_versao-sobria/` (sem carrossel nem animações), `_versao-carrossel-simples/` (carrossel só com setas), `_versao-carrossel-fixo/` (sem digitação), `_versao-sem-loader/` (sem tela de boas-vindas) e `_versao-escura-carrossel/` (escura, com carrossel, antes do estilo claro).

## Publicar

Dá para hospedar de graça no GitHub Pages, Netlify ou Vercel. Antes de publicar, apague as pastas `_versao-*`.
