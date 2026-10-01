# 🍌 A Zunga

**Da bacia ao mercado.** Um jogo de *idle management* sobre comércio de rua angolano:
começas com uma bacia de banana na rua e terminas a controlar uma rede de bancadas,
lojas, armazéns e mercados.

Este repositório contém o **MVP jogável** descrito no documento de design
([`docs/GDD.md`](docs/GDD.md)): uma rua, uma vendedora, cinco produtos, três pontos de
venda, duas funcionárias e um fornecedor, cobrindo os primeiros 20–30 minutos de jogo.

## Jogar

Não há dependências nem passo de build: é HTML, CSS e JavaScript (módulos ES).

```bash
npm start          # http://localhost:8080
```

Também funciona com qualquer servidor estático (`npx serve .`, `python3 -m http.server`).
Feito para telemóvel em modo retrato; no computador fica numa coluna ao centro.

## Testes

```bash
npm test           # lógica do jogo (economia, stock, offline, missões) em Node
```

## Como se joga

| Acção | Como |
|---|---|
| Comprar stock | **Stock** → *Comprar à vizinha* |
| Chamar cliente | Toca nas pessoas com balão 💬 |
| Servir | Toca na bacia do produto pedido — servir clientes seguidos dá **COMBO** |
| Pregão | Segura 📣 e solta na zona verde: **PERFEITO** traz 3 clientes |
| Regatear | Clientes podem pedir “Mana, baixa só um pouco” — aceitar ou recusar |
| Preço | Barato vende rápido, Caro dá mais margem e afasta clientes |
| Equipa | Vendem sozinhas, mesmo com o jogo fechado (até 8h), e ficam com 15% |

Fruta estraga: cada bacia mostra a validade do lote mais antigo. Se não vender a tempo,
deita-se fora e a reputação cai.

## Sequência do MVP (15 missões)

1. Comprar a primeira bacia de banana
2. Servir o primeiro cliente
3. Pregão PERFEITO
4. Vender 20 bananas → desbloqueia a laranja
5. Comprar a segunda bacia
6. Vender 10 laranjas
7. COMBO x3
8. Contratar a Mana Rosa
9. A equipa vende 30 produtos sozinha
10. Sair e voltar para recolher as vendas offline
11. Montar a mesa improvisada
12. Abrir o segundo ponto: Frente da Padaria
13. Pôr alguém a vender na Padaria
14. Desbloquear o Grossista do Mercado
15. Receber a primeira entrega do grossista

## Estrutura

```
index.html          ecrã único do jogo
styles.css          visual da interface (mobile-first, padrão samakaka)
src/data.js         todo o conteúdo e números de balanceamento
src/engine.js       lógica pura: economia, simulação online/offline, missões
src/art.js          toda a arte, desenhada em SVG: personagens, produtos, bacias,
                    banca (5 fases), ruas (Bairro, Padaria, Paragem), céu, dinheiro, ícones
src/main.js         interface, rua animada, clientes, pregão, combos, folhas e relatório offline
assets/fonts/       Baloo 2 e Nunito (SIL OFL), incluídas para funcionar offline
dev/gallery.html    galeria com todos os desenhos (abre em /dev/gallery.html)
tests/              testes da lógica (node --test)
scripts/serve.mjs   servidor estático para desenvolvimento
docs/GDD.md         documento de design completo
```

### Arte

Não há imagens: tudo é desenhado em código (`src/art.js`), num só estilo — contorno castanho-escuro,
cores quentes de Luanda e panos com padrão samakaka. Isto mantém o jogo leve (sem downloads de
imagens), nítido em qualquer ecrã e fácil de variar: cada cliente é gerado com tom de pele, roupa,
penteado (lenço, tranças, carrapito, boné…) e acessórios diferentes. O céu muda com a hora do jogo;
à noite acendem-se as janelas, os candeeiros e o candeeiro da banca. A chuva e o calor têm efeito
visual próprio.

A simulação usa um único caminho de código para o jogo aberto e para o tempo offline
(`engine.advance`), em passos de 1 segundo. **1 segundo real = 1 minuto de jogo**, por isso
um dia de jogo dura 24 minutos. Para afinar o jogo, mexe só em `src/data.js`.

O progresso fica guardado no `localStorage` do navegador.

> Os valores em Kz são valores de jogo, não uma tentativa de reproduzir preços reais.
