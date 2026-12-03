# SatoTech — site oficial (página única)

Site da **SatoTech**. O layout, a ordem das seções, o ritmo e as animações foram inspirados na página
"Inference at the Edge" da Gcore, reproduzida a partir de um vídeo de referência analisado quadro a quadro.
**Todo o conteúdo é da SatoTech:** textos, serviços, contatos e identidade visual. Nenhum texto, preço ou
serviço da Gcore foi copiado.

- Publicação: GitHub Pages, em **https://araikun.github.io/satotech/** (veja a seção "Publicação")
- Contato principal: WhatsApp **+81 90-6464-0042** ([wa.me/819064640042](https://wa.me/819064640042))

## O que é a SatoTech

A SatoTech oferece **tecnologia prática e acessível para empresas no Japão, unindo presença digital,
gestão e automação em soluções sob medida**. O atendimento é online em todo o Japão, em português e,
quando necessário, em japonês. Quem conversa com o cliente é o mesmo profissional que projeta e
desenvolve a solução (Minoru Sato). Os serviços são:

- **Sites profissionais:** vitrines, páginas de serviço e um caminho curto até o contato.
- **Sistemas de gestão (Conecta+):** clientes, solicitações, agendamentos e processos num painel só,
  com status. A base é única, cada empresa tem login próprio e só acessa os próprios dados.
- **Automação empresarial:** menos tarefa repetida e digitação duplicada, com integração avaliada caso a caso.

Os planos são **sob proposta**: o valor é definido antes de começar, com escopo e prazo, e vem com contrato e recibo.

## Seções do site (na ordem da referência)

| # | Seção | Conteúdo SatoTech | Animação |
|---|---|---|---|
| 1 | Top bar + menu | Faixa de serviços, Instagram, e-mail, idiomas PT/日本語/EN; header que vira pílula flutuante depois do hero | Troca header → pílula em ~0,2 s |
| 2 | Hero | "Seu negócio merece mais do que um site bonito.", CTAs para o WhatsApp, chip Conecta+ com circuito | Loader com o "S", subida da página, título palavra a palavra, pulsos no circuito |
| 3 | Destaque claro | "Do site ao atendimento organizado", abas O que é? / Como funciona? | Card com feixe e "chuva" de luz, marquee de 3 linhas |
| 4 | Benefícios (escuro) | Onde o trabalho se perde e como a SatoTech resolve (7 cards) | Mini-globo, chip, órbita, blocos, hub, linhas, código |
| 5 | Globo | Atendimento online em todo o Japão | Globo pontilhado girando, que sobe e cresce com a rolagem; cidades do Japão pulsando |
| 6 | Conecta+ interativo | Demonstração: visitante → solicitação → painel → atendimento | Quadro Novo / Em andamento / Concluído em loop enquanto visível; o campo de texto vira um ticket |
| 7 | Casos de uso | Prestadores de serviço, lojas, salões/clínicas, restaurantes, escolas, escritórios (ilustrativos) | Ilustrações animadas por card |
| 8 | Planos | 3 planos sob proposta, chave Implantação / Mensal | Indicador deslizante, card central em destaque |
| 9 | FAQ | Custo, prazo, propriedade do site, mensalidade, suporte em português, recibo | Acordeão fluido, um item aberto por vez |
| 10 | CTA final | "Qual parte do seu negócio poderia funcionar melhor?" | Brilho em faixa de horizonte |
| 11 | Soluções + rodapé | 6 cards (serviços, Conecta+, Minoru Sato, suporte), contatos, idiomas, política de privacidade | Revelação em sequência, logo "digitado" |

## Celular: retrato e paisagem

- **Não há trava de orientação.** `screen.orientation.lock()` só funciona em tela cheia ou PWA instalado e
  não existe no Safari do iPhone, então não é confiável na web. Em vez disso, o celular deitado
  (`orientation: landscape` + altura ≤ 500 px + toque) recebe **o mesmo layout do retrato**: coluna única
  de até 520 px, mesma ordem, mesmas fontes, sem rolagem horizontal. Ao girar, a página volta para o mesmo
  ponto da seção em que estava.
- Animações que dependiam de hover têm equivalente no toque: o card no centro da tela ganha o destaque do
  hover, e botões respondem ao toque. O marquee não congela mais depois de um toque.
- Demo do Conecta+: os 8 ícones são botões. Tocar num deles mostra aquela etapa no quadro (com legenda) e
  pausa o ciclo por 9 s. O quadro usa células fixas: um ticket por célula, sem texto empilhado, altura estável.
- Animações em loop pausam quando a seção sai da tela (desempenho no celular).
- O menu superior (pílula e header ao rolar) é de vidro ("liquid glass": `backdrop-filter` blur + saturate,
  tingido de grafite/verde). Onde o navegador não suporta, vira grafite sólido. O `-webkit-backdrop-filter`
  usa valores literais: o Safari do iPhone ignora o efeito quando ele vem de uma variável CSS. O hambúrguer vira X
  e o menu abre com mola (easing `linear()` tipo iOS, com fallback).

## Identidade visual

Segue a prancha oficial **SATOTECH BRANDING**. As variáveis estão travadas em `:root` (`styles.css`):

| Variável | Valor | Uso |
|---|---|---|
| `--green` | `#00A651` | Verde Principal: CTAs, destaques, glows |
| `--green-dark` | `#0B6B3A` | Verde Escuro |
| `--graphite` | `#0F1115` | Grafite: fundo |
| `--white` | `#F5F7F9` | Branco/Claro |
| `--green-2`, `--green-3`, `--green-tint` | `#2BC873`, `#A8EBC6`, `#E6F6EE` | Tons derivados do verde principal |
| `--font-head` | Montserrat | Títulos, destaques, logotipo |
| `--font` | Inter | Textos, interface, botões, cards |

O japonês usa a fonte Noto Sans JP. Os ícones são de linha fina: Sites, Sistemas, Automação, Gestão, Mobile e Nuvem.
O padrão gráfico (formas diagonais verdes, linhas finas e grade de pontos) aparece no hero, nas seções e nos cards.
O favicon é o "S" oficial.

## Stack

- HTML, CSS e JavaScript puros, sem framework e **sem etapa de build**.
- Animações com `IntersectionObserver`, transições e keyframes de CSS. As contínuas usam só `transform`,
  `opacity` e `filter`.
- O globo é desenhado em Canvas 2D, com os pontos de terra pré-calculados a partir do Natural Earth 110m
  (`world-atlas`, `d3-geo` e `topojson-client` foram usados só para gerar o arquivo).
- Respeita `prefers-reduced-motion`. Não há dependências em tempo de execução além do Google Fonts.

## Estrutura de pastas

```
satotech/
├── index.html      # estrutura e conteúdo (sprite de ícones, 11 seções, rodapé)
├── styles.css      # identidade visual, layout, animações; blocos "Seção N" com os ajustes conferidos no vídeo
├── script.js       # loader, reveals, pílula, abas, marquee, planos, FAQ, demo Conecta+, globo
├── land-dots.js    # pontos de terra do globo (malha de 2,8°)
├── i18n.js         # idiomas: coleta o texto PT do HTML, aplica EN/JA/ES, seletor, localStorage, <html lang>
├── i18n-dict.js    # dicionário: chave = texto em português, valor = [en, ja, es]
├── version.json    # número da versão publicada (ver "Publicação")
├── assets/         # logos e favicons oficiais (satotech.jp) + variantes para fundo escuro
│   ├── logo-principal.svg / logo-branco.svg / logo-dark.svg
│   ├── mark-branco.svg / mark-dark.svg      # o "S" sozinho
│   ├── favicon.ico, favicon_16/32/180.png
│   └── og-share.png                         # imagem de compartilhamento
├── .nojekyll       # o GitHub Pages serve os arquivos como estão
├── README.md
└── docs/screenshots/  # antes/depois no celular (retrato 390×844, paisagem 844×390) e desktop
```

## Como rodar localmente

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000. Abrir o `index.html` direto no navegador também funciona.

- O loader roda **uma vez por sessão** do navegador. Para vê-lo de novo, abra uma aba nova.
- `?frame=1` mostra a moldura com glow verde, que imita o enquadramento do vídeo de referência.

## Idiomas (PT, EN, 日本語, ES)

- Português é o padrão. A escolha fica salva em `localStorage` (`st-lang`) e muda o `<html lang>`.
  `?lang=en|ja|es|pt` força um idioma (útil para testar e para links).
- O HTML continua sendo a única fonte do conteúdo em português. `i18n.js` lê os textos e atributos
  (`aria-label`, `alt`, `data-wa`, `title`...) antes do `script.js` rodar e troca pelo valor de
  `i18n-dict.js`. Os textos do demo (tickets, etapas, legenda) passam por `I18N.t()` no `script.js`.
- **Texto novo ou alterado no HTML precisa de entrada no dicionário**, com a chave igual ao texto PT.
  Para conferir, abra o site e rode `I18N.missing()` no console: a lista deve vir vazia.
- Nos títulos animados em japonês (`data-split`), os espaços do valor JA marcam onde a linha pode
  quebrar. Eles não aparecem na tela.
- Nomes que não se traduzem: SatoTech, Conecta+, Minoru Sato. O link do WhatsApp é o mesmo; só a
  mensagem pronta muda de idioma.

## Publicação (GitHub Pages)

O site é publicado pelo GitHub Pages a partir da branch `main`, pasta raiz:

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Em **Branch**, escolha **`main`** e a pasta **`/ (root)`**, e clique em **Save**.
4. Aguarde o deploy em **Actions** ("pages build and deployment"). O site fica em
   **https://araikun.github.io/satotech/**.

**A cada publicação, suba a versão:** troque `?v=N` em todos os `<link>`/`<script>` do `index.html`
e o mesmo número em `version.json`. O Pages manda cache de 10 min e o Safari pode restaurar abas
antigas. Com a versão nova, quem estiver com a página aberta recarrega sozinho uma vez ao voltar para a aba.

Os caminhos dos arquivos são relativos, e só `og:url`/`og:image` usam a URL absoluta do Pages.
Se o site passar para um domínio próprio, atualize essas duas tags em `index.html`.

## Fontes do conteúdo

- [satotech.jp](https://satotech.jp/): serviços, textos, contatos (WhatsApp e e-mail), logos e favicons
  oficiais, versões PT/日本語/EN e [política de privacidade](https://satotech.jp/privacidade.html).
- [instagram.com/satotech.jp](https://www.instagram.com/satotech.jp/): perfil e bio. As legendas dos posts exigem
  login e não foram usadas.
- Prancha oficial **SATOTECH BRANDING**: cores, tipografia, ícones, padrão gráfico e frase-conceito.

## Créditos

- Conteúdo, marca e logotipos: **SatoTech / Minoru Sato**.
- Referência de layout e animação: página "Inference at the Edge" da **Gcore**, usada só como estrutura e ritmo.
  Nenhum texto, preço, ícone ou marca da Gcore está no site.
- Dados geográficos do globo: **Natural Earth** (domínio público), via `world-atlas`.
- Fontes: Montserrat, Inter e Noto Sans JP (Google Fonts, SIL Open Font License).

## Divergências em relação à referência

Pontos em que o site, de propósito ou por limitação do stack, não é idêntico ao vídeo:

1. **Cores e tipografia:** o laranja e a fonte da Gcore foram trocados pela identidade oficial SatoTech
   (verde/grafite, Montserrat + Inter). Glows, gradientes, globo e CTAs são verdes.
2. **Globo em Canvas 2D:** a referência aparenta usar um globo 3D. Aqui ele é um canvas 2D com
   projeção ortográfica, malha de pontos de 2,8°, anel espesso e metade inferior apagada. A rotação
   (~20°/s) e a subida com a rolagem seguem o vídeo, mas o sombreamento é uma aproximação.
3. **Loader:** no vídeo, o anel vira o "G" num morph de forma. Aqui o anel e o ponto somem enquanto o "S"
   entra girando (crossfade com rotação), no mesmo tempo (0,6–0,9 s). Escala e tempos das letras e da subida
   da página foram medidos no vídeo; a curva da subida foi ajustada aos quadros, com diferença ≤ 1 quadro.
4. **Moldura com glow (`?frame=1`):** o brilho em volta da tela no vídeo vem do enquadramento da gravação,
   não da página. Por isso fica desligado por padrão e é opcional por parâmetro.
5. **Título do hero em 2 linhas:** o texto SatoTech é mais longo que o da referência (1 linha). Corpo e
   espaçamentos foram reduzidos para o chip Conecta+ cair na mesma altura do vídeo (588 px a 1440 px de largura).
6. **Demo Conecta+:** no lugar do "playground" de IA, há uma demonstração do fluxo site → painel, com o mesmo
   card, cúpula e opções 2×2. Ela roda sozinha 2,6 s depois de aparecer, repete em loop enquanto está na tela
   (pausa fora dela) e também responde ao campo de texto.
7. **Planos sem preço:** a referência mostra valores. Aqui os três planos são "Sob proposta", porque a SatoTech
   define o valor na proposta. Nenhum preço foi inventado.
8. **Casos de uso ilustrativos:** os 6 tipos de negócio são exemplos de aplicação, marcados como ilustrativos no site.
9. **Padrão gráfico da marca:** formas diagonais, linhas finas e grade de pontos não existem na referência.
   Vêm da prancha de branding.
10. **E-mail:** o site usa `satotech.jp@gmail.com`, publicado e verificado em satotech.jp. A prancha mostra
    `contato@satotech.jp`, que ainda depende de confirmação.
11. **Instagram:** usados só o perfil e a bio. As legendas exigem login.
