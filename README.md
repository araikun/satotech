# SatoTech — site

Página única estática (HTML/CSS/JS, sem build). A estrutura, o ritmo e as animações seguem a referência analisada em vídeo. Conteúdo, marca e contatos vêm de [satotech.jp](https://satotech.jp/) e do Instagram [@satotech.jp](https://www.instagram.com/satotech.jp/).

## Ver localmente
```bash
python3 -m http.server 8000
```
Depois abra http://localhost:8000. Abrir o `index.html` direto também funciona.

Variantes de vitrine:
- `?accent=green`: troca o laranja pelo verde da marca SatoTech.
- `?frame=1`: moldura com glow, como no enquadramento do vídeo de referência.

O loader roda uma vez por sessão do navegador. Para vê-lo de novo, abra uma aba nova.

## Arquivos
- `index.html`: estrutura e conteúdo, com 12 blocos na ordem da referência.
- `styles.css`: layout, animações e as duas variantes de cor (`--accent`).
- `script.js`: loader, reveals, pílula flutuante, globo em canvas, demo Conecta+, abas, acordeão e planos.
- `land-dots.js`: pontos de terra do globo, gerados a partir do Natural Earth 110m (`world-atlas`).
- `assets/`: logos e favicons oficiais baixados de satotech.jp. `mark-branco.svg` é um recorte do `logo-branco.svg`.

## Deploy
GitHub Pages (branch, raiz), Netlify, Vercel ou Cloudflare Pages. Não há comando de build.
