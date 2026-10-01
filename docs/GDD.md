# A Zunga — Documento de Design

> **A Zunga — Começa com uma bacia. Constrói um império.**
> Tagline: **“Da bacia ao mercado.”**

Legenda: ✅ no MVP actual · 🟡 parcial / simplificado · ⏳ planeado

---

## 1. Visão

Idle business / management sobre o comércio de rua angolano. Mais “management” do que
*O Lotador*, porque o tema traz naturalmente **stock, compra, preço, procura,
desperdício, localização, funcionários, horários, fornecedores e expansão física**.

Progressão central:

**zunga ambulante → ponto fixo → banca → mercado → quiosque → loja → armazém → distribuição → rede comercial**

### Nome

**A Zunga**. Evita-se “Zungueira” porque já existe uma app angolana com esse nome na
Google Play e, em 2016, o *Zungueira Run* (Bantu Games), um endless runner. Aqui o
conceito é diferente: construir um negócio, não fugir dos fiscais.

Alternativas: *Mana da Zunga*, *Da Bacia ao Mercado*, *Minha Bancada*, *Império da Zunga*,
*Kitandeira*.

### Porque o tema funciona

- O emprego informal corresponde a cerca de quatro quintos da população empregada (INE, 2026).
- O Banco Mundial distingue **zungueiras** (circulam com a mercadoria) de **vendedoras com
  banca fixa**, o que já é uma progressão de jogo.
- O abastecimento é real: o Mercado do KM-30 recebe todos os dias fruta, legumes e
  tubérculos do interior. A cadeia **produtor → grossista → transportador → vendedora →
  consumidor** já existe.

---

## 2. Core loop

| Modo | O jogador |
|---|---|
| ✅ **Activo** | chama clientes → serve rapidamente → repõe a banca → faz combos → decide preços |
| ✅ **Offline** | a equipa vende, gasta stock, recebe mercadoria e gera dinheiro |

> **JOGAR → ORGANIZAR → DEIXAR TRABALHAR → VOLTAR → RECOLHER → EXPANDIR**

### Mecânica activa

- ✅ **Clientes**: passam pessoas pela rua; algumas mostram interesse (balão). Tocas e elas
  vêm à banca com um pedido (ex.: 🍌×3, 🍊×2).
- ✅ **Servir**: tocar na bacia certa (o arrastar fica para uma versão futura).
- ✅ **Pregão**: segurar o botão, a barra oscila, soltar na zona certa → **PERFEITO**
  (3 clientes vêm e +30% de movimento durante 20 s), **BOM** (1 cliente) ou falhou.
- ✅ **Combo**: clientes servidos seguidos (≤ 6 s) sobem o combo; mais combo = mais gente
  a passar e gorjeta até +25%.
- ✅ **Paciência**: clientes que esperam demasiado desistem e a reputação cai.

### A acção deixa de ser obrigatória

No início **tu vendes**. Depois contratas, e passas a gerir quem vende as bananas.

---

## 3. Primeiros 10 minutos ✅

1. Começas com **5.000 Kz**.
2. Compras **1 bacia de banana** (20 un · 3.600 Kz).
3. Clientes chegam, vendes, e em cerca de 60 s **ESGOTOU!** (lucro de 2.400 Kz a preço normal).
4. “Comprar mais banana?”
5. Nova oportunidade: **laranjas**. Compras a segunda bacia e passa a haver uma decisão.

---

## 4. Produtos

| Categoria | Exemplos | Característica | Estado |
|---|---|---|---|
| Frutas básicas | banana, laranja | venda rápida | ✅ |
| Frutas premium | abacate | mais lucro, mais risco | ✅ |
| Hortícolas | tomate | procura constante | ✅ |
| Snacks | ginguba | longa duração | ✅ |
| Frutas | manga, ananás, papaia | sazonais | ⏳ |
| Tubérculos | mandioca, batata-doce | grande volume | ⏳ |
| Secos | arroz, feijão, fuba | longa duração | ⏳ |
| Preparados | banana assada + ginguba, pipoca, sumo | precisam de equipamento | ⏳ |
| Padaria | pão | procura por horário | ⏳ |
| Bebidas | água, sumos | procura com calor | ⏳ |
| Básicos | açúcar, óleo | fase de loja | ⏳ |

### Perecibilidade ✅

Cada produto tem uma validade. Banana é barata e dura pouco; ginguba dura muito; abacate dá
margem alta com risco alto. Os lotes vendem-se do mais antigo para o mais novo, e cada
bacia mostra a frescura. Comprar 10 caixas porque está barato só compensa se venderes a tempo.

### Qualidade ⏳

Lotes de ⭐ a ⭐⭐⭐⭐⭐: melhor qualidade dá mais preço, reputação e velocidade, mas custa mais.

---

## 5. Preços e regatear ✅

| Nível | Preço | Procura |
|---|---|---|
| Barato | ×0,75 | ×1,5 (e clientes levam mais) |
| Normal | ×1 | ×1 |
| Caro | ×1,3 | ×0,6 (mais regateio) |

Stock quase a estragar? Baixa o preço e faz **liquidação**.

Clientes podem dizer **“Mana, baixa só um pouco.”**: aceitas (−15%, +reputação) ou
recusas (metade vai-se embora). ⏳ Personagens com jeito para negociar mantêm o preço.

---

## 6. Fornecedores e transporte

| Fornecedor | Estado |
|---|---|
| Comerciante vizinha: na hora, preço normal | ✅ |
| Grossista do Mercado: caixas de 2 lotes, −25%, entrega em 3 min (também offline) | ✅ |
| Mercado de abastecimento, agricultor (contrato), cooperativa, produção própria | ⏳ |

Transporte ⏳: bacia → carrinho de mão → triciclo → motorizada de carga → carrinha →
camião pequeno → camião. Exemplo: “100 caixas de banana com −30%, mas precisas de carrinha LVL 3”.

---

## 7. Pontos de venda

| Ponto | Movimento | Picos | Estado |
|---|---|---|---|
| Rua do Bairro | ×1 | manhã, fim da tarde | ✅ |
| Frente da Padaria | ×1,5 | amanhecer, fim da tarde (ginguba e banana +) | ✅ |
| Paragem do Lotador | ×2,2 | horas de ponta (laranja e ginguba +) | ✅ |
| Escola, escritórios, entrada e interior do mercado | variável | horários próprios | ⏳ |

À noite (22h–05h) o movimento cai para ¼. Cada ponto tem a sua evolução física e o seu stock.

### Evolução física por ponto

| Fase | Bacias | Stock por bacia | Movimento | Estado |
|---|---|---|---|---|
| Uma bacia | 1 | 1 lote | ×1 | ✅ |
| Duas bacias | 2 | 1 lote | ×1,05 | ✅ |
| Mesa improvisada | 3 | 2 lotes | ×1,15 | ✅ |
| Ponto fixo com guarda-sol | 4 | 2 lotes | ×1,3 | ✅ |
| Bancada simples | 5 | 3 lotes | ×1,5 | ✅ |
| Bancada coberta → mercado → quiosque → loja → armazém → … → império comercial | | | | ⏳ |

O jogador deve olhar para uma screenshot antiga e pensar: *“Eu comecei ali?”*

### Turnos ⏳

Madrugada (04–07) para compras, manhã (07–11) fruta, almoço (11–15) preparados, tarde
(15–18) fruta e bebidas, noite (18–22) pão e snacks. Ex.: *Mana Júlia → Padaria → pão → 18h–22h*.
No MVP, os picos por hora já existem em cada ponto, mas ainda não há agendamento de turnos.

---

## 8. Equipa

Personagens produtivas são **adultas**. A família aparece pela narrativa, sem pôr crianças pequenas
a trabalhar como mecânica (ver §13).

| Personagem | Bónus | Estado |
|---|---|---|
| Mana Rosa | +20% vendas de fruta | ✅ |
| Kota Teresa | +25% clientes (precisa da Padaria) | ✅ |
| Amiga Joana | +15% margem (negociação) | ⏳ |
| Paulo | −20% tempo de reposição (logística) | ⏳ |
| Dona Isabel | +40% vendas 18h–22h | ⏳ |

Papéis futuros: vendedora, caixa, repositor, comprador, cozinheira, gerente.
No MVP a equipa fica com **15% de comissão** sobre o que vende.

### Rede de confiança ⏳

Com boas relações com as vizinhas, uma toma conta da tua banca, partilham transporte, compram
em conjunto, avisam de fornecedores e dão descontos. Inspirado em vendedoras do KM-30 que tomam
conta da banca umas das outras durante as aulas de alfabetização.

---

## 9. Reputação e clientes

- ✅ Sobe com clientes servidos e negócio feito; desce com produto estragado e clientes que desistem.
- ✅ Multiplica o movimento (reputação 0 → ×0,6 · 50 → ×1 · 100 → ×1,4).
- ⏳ Clientes recorrentes: conhecido → fiel → da casa. Aparecem sozinhos e compram mais.

---

## 10. Eventos

| Evento | Efeito | Estado |
|---|---|---|
| ☀️ Muito calor | laranja, banana e abacate disparam | ✅ |
| 🌧️ Chuva | menos gente na rua, mas a paragem enche | ✅ |
| 💵 Dia de salário | +movimento, clientes aceitam preços caros | ✅ |
| Festa, volta às aulas, mercadoria barata, estrada bloqueada, produto da época | | ⏳ |

Sazonalidade ⏳: “quando é época de manga, compro mais”.

---

## 11. Idle e relatório offline ✅

```
ENQUANTO ESTIVESTE FORA
🕐 4h 12m
🍌 284 bananas vendidas · 🍊 183 laranjas
👥 391 clientes
💵 +128.400 Kz
🗑 12 produtos estragaram
🚚 fornecedor chegou
⚠️ A banca da Padaria ficou 37 min sem stock.
[RECOLHER]
```

O relatório mostra também os **problemas**, não só o dinheiro: stock a acabar, a estragar,
pontos parados, ninguém a vender. O offline conta até 8 horas.

### Três relógios

| Escala | Conteúdo | Estado |
|---|---|---|
| Segundos/minutos | clientes, vendas, combos | ✅ |
| Horas | fornecedores, produção, turnos, transporte | 🟡 só o grossista |
| Dias/semanas | expansão, mercados, prestígios, temporadas | ⏳ |

Meta de retenção: sessões de 2–10 minutos. De manhã compras, ao almoço recolhes, à tarde ajustas
preços, à noite preparas o turno, antes de dormir mandas o comprador ao grossista.

---

## 12. Expansões ⏳

- **Armazém**: capacidade (120/150), compras a grosso, frigorífico e câmara fria contra deterioração.
- **Processamento** (estilo Hay Day): banana + carvão + trabalho → banana assada; ginguba torrada;
  fruta → sumo; milho → pipoca. Fogareiro melhorado (inspirado no projecto do PNUD) acelera e poupa carvão.
- **Produção própria**: horta → quinta. Demora horas e dá mais idle.
- **Cadeia económica**: produção → armazém → transporte → banca → cliente.
- **Formalização como progressão**: informal → cartão de vendedor → bancada registada → NIF →
  microempresa → empresa. Cada etapa desbloqueia vantagens, sem burocracia pesada.
- **Crédito**: microcrédito (ex.: 100.000 Kz) com reembolso. Crescer já ou devagar sem dívida.
- **Mapa**: cidade fictícia inspirada em Luanda (residencial, mercado, centro, paragem, escola,
  zona comercial), depois outras cidades e províncias com preços, produtos e visual próprios.

---

## 13. Família e narrativa

A família dá significado ao dinheiro sem pôr crianças pequenas a trabalhar:

- “filho mais velho” ou “filha mais velha”, já adultos, podem ajudar;
- os filhos pequenos aparecem, estudam e recebem melhorias de vida
  (“vendeste o suficiente para comprar material escolar” → “melhoraste a casa” → “o filho terminou a escola”).

Diálogos curtos (🟡 alguns já estão no MVP):

> “Hoje tens uma bacia, algumas bananas e vontade de fazer render.”
> Amiga: “Mana, ouvi que no mercado a laranja está barata.”
> Filho: “Mãe, chegaram as caixas.”
> Fornecedor: “Se levares dez caixas faço outro preço.”
> Cliente: “Mana, guarda dois montes para mim amanhã.”

---

## 14. Moedas e prestígio ⏳

- **Kz**: moeda principal (✅).
- **Nome** (prestígio 1): “Ela já tem nome.” Ao *Abrir Novo Negócio* reinicias e ganhas Nome
  (ex.: +46 Nome = +46% velocidade inicial, melhores fornecedores, clientes mais rápidos).
- **Influência** (prestígio 2, *Rede Comercial*): afecta todas as zonas.
- **Legado da Família** (prestígio 3): camada permanente infinita (I, II, III…).

---

## 15. Social, temporadas e monetização ⏳

- **Temporadas** de 28 dias: Época da Manga, Época da Banana, Mercado em Festa.
- **Competição** sem combate: rankings de vendas, clientes, lucro, menos desperdício e reputação.
  *Feira da Semana*: quem vende mais de uma categoria.
- **Co-op**, *Associação de Vendedoras* (20 jogadores): compras colectivas a grosso e objectivos
  comuns que desbloqueiam fornecedores especiais.
- **Universo da Rua**: cross-over com *O Lotador* (a paragem é partilhada e os passageiros são
  clientes). 🟡 A Paragem do Lotador já existe como ponto de venda.
- **Monetização**: cosméticos (bacias, panos, guarda-sóis, bancadas, placas, roupas, carrinhos,
  lojas), passe, anúncios opcionais com recompensa e packs iniciais. **Nunca** “paga para a banana
  não estragar”, porque isso destrói a gestão.

---

## 16. Orçamento indicativo

| Versão | Orçamento |
|---|---:|
| Protótipo funcional, reutilizando a base | 500 mil–2 M Kz |
| MVP bonito e jogável | 2,5–6 M Kz |
| V1 comercial muito trabalhada | 8–20 M Kz |
| Produto forte com conteúdo, áudio, live ops e marketing | 20–50 M+ Kz |

Com programação assistida por IA e a base de *O Lotador*, o investimento passa sobretudo para
**arte, animação, UX, áudio, QA e aquisição de jogadores**. Prioridade: personagens e animações
expressivas acima de 3D complexo.

---

## 17. Âmbito do MVP (este repositório)

Uma rua, uma personagem, **cinco produtos, três pontos e duas funcionárias**, com 15 missões:

1. bacia de banana · 2. clientes passam · 3. chamar cliente · 4. servir · 5. ganhar Kz ·
6. comprar mais stock · 7. desbloquear laranja · 8. segunda bacia · 9. primeira ajudante adulta ·
10. venda automática · 11. sair do jogo · 12. voltar e receber vendas offline · 13. mesa ·
14. segundo ponto · 15. primeiro fornecedor.

**Critério de sucesso**: se os primeiros 20–30 minutos forem divertidos, o núcleo está provado.
Depois constrói-se por cima: bancas → mercados → lojas → armazéns → distribuição → mercados
próprios → prestígio → temporadas → associação → rede nacional → infinito.

---

## Referências

- Google Play, app “Zungueira”: https://play.google.com/store/apps/details?id=com.alberto.zungueira
- PNUD, mercados urbanos informais em Angola: https://www.undp.org/pt/angola/blog/understanding-and-engaging-complexity-informal-urban-markets-angola
- INE Angola, anuário de emprego: https://www.ine.gov.ao/publicacoes/detalhes/NTM0NjU%3D
- Banco Mundial, estudo sobre mulheres no comércio urbano: https://documents1.worldbank.org/curated/en/099091323115031330/pdf/P180494179edda0c51add611c760e4de3ff.pdf
- Banco Mundial, KM-30 e educação de segunda oportunidade: https://www.worldbank.org/en/news/feature/2024/03/29/advancing-gender-equality-and-women-s-empowerment-in-afe-angola-through-second-chance-education
- SADC RVAA, atlas agrícola de Angola: https://rvaaatlas.sadc.int/media/352be47c-048c-40cc-8567-74d40ec147aa/b3d61fa0-27cf-40c9-baf8-d1435aaa9d74/AO%20Combined-Online.pdf
- PNUD, fogareiro sustentável para vendedoras de Luanda: https://www.undp.org/pt/angola/stories/fogareiro-sustentavel-reduz-custos-financeiros-das-mulheres-vendedoras-em-luanda
- PNUD, formalizar e digitalizar: https://www.undp.org/pt/angola/blog/formalizing-and-digitalizing-succeed-leaving-no-one-behind
- PNUD, transição da economia informal para a formal: https://www.undp.org/pt/angola/projects/promover-transicao-inclusiva-da-economia-informal-para-economia-formal
- Banco Mundial, jovens mulheres em Luanda: https://blogs.worldbank.org/en/africacan/woman-has-earn-everything-life-unveiling-challenges-faced-luandas-young-women-afe-1223
