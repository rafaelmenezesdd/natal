# Christmas Delivery Chaos

Jogo 3D de entregas de Natal em terceira pessoa. Nesta versão solo para computador, escolha Papai Noel, Duende, Rena ou Boneco de Neve. Procure o endereço de cada presente e deixe os pacotes perto das árvores sem acordar os moradores.

[Jogar na cidade](https://natal-rafael.onrender.com/) · [Editor da cidade](https://natal-rafael.onrender.com/editor.html) · [Vila original](https://natal-rafael.onrender.com/?mode=village) · [Artes conceituais](https://natal-rafael.onrender.com/arte.html)

![Tela de abertura renderizada no jogo](docs/screens/capa.jpg)

## Primeira partida

1. Em **Jogar**, pegue o pacote com a estrela usando **E**. Para uma partida mais curta, escolha um presente em **Controles** antes de começar.
2. Confira a rua, o número e, se houver, o apartamento. **M** abre a planta, com a rua de destino destacada. A seta branca mostra sua posição. A projeção junto ao número indica o lado da porta. Compare as placas e fachadas. **G** mostra uma rota de ajuda.
3. A etiqueta oferece dois acessos. **F** alterna a rota sugerida e **E** usa a entrada próxima. Ao chegar ao prédio, procure o elevador e selecione o apartamento correto. Dá para visitar outros imóveis e apartamentos, mas a entrega só conta no endereço da etiqueta.
4. Aproxime-se da árvore e aperte **E**. Use a porta vermelha para sair. Se estiver num apartamento, desça ao saguão e saia para a rua.
5. Volte à praça para buscar os outros presentes. Depois da última entrega, use **E** ao lado do trenó. **Nova missão** mantém a cidade e redistribui as entradas. Para mudar a cidade inteira, selecione **Nova cidade** no menu.

![Ponto de partida na praça](docs/screens/cidade.jpg)

## Acessos e barulho

A partida de três presentes distribui os quatro acessos especiais entre as duas casas. O prédio tem uma portaria e uma segunda opção. Cada acesso fica em uma posição própria do imóvel. A entrada pela janela inclui o salto e a da chaminé inclui o voo mágico. O jogador controla os deslocamentos até a entrada e no interior.

| Acesso | Como jogar |
| --- | --- |
| Chaminé | Encontre a estrela em frente à casa e aperte E para subir ao telhado. Espere o barulho da aterrissagem baixar. |
| Janela | Vá até a janela marcada e use E para saltar pela abertura. A entrada faz barulho. |
| Porta dos fundos | Contorne o quarteirão e procure a porta verde voltada para o beco. É uma opção silenciosa. |
| Porão | Use o alçapão. Atravesse o depósito, evite o trem de brinquedo e suba a escada. O ruído acompanha a subida até a casa. |
| Portaria | Entre no saguão do edifício. O elevador leva ao apartamento escolhido. |

![Subida até a chaminé](docs/screens/chamine.jpg)
![Depósito e escada do porão](docs/screens/porao.jpg)

O barulho de passos, quedas, pacotes arremessados e brinquedos se acumula. Segure **C** para andar agachado ou fique parado para diminuir o ruído. O aviso aparece a partir de 62%. Ao atingir 100%, o morador acorda e a missão inteira termina. **Tentar de novo** reinicia a mesma cidade, com os mesmos destinos e acessos. O saguão é seguro.

![Tela de falha por barulho](docs/screens/falha.jpg)

| Controle | Ação |
| --- | --- |
| W A S D | Andar |
| Arrastar o mouse ou usar setas laterais | Girar a câmera na rua |
| Shift, C, Espaço | Correr, agachar, pular |
| E, Q, B | Interagir, jogar o pacote, acenar |
| M, F, G | Abrir o mapa, trocar o acesso indicado, mostrar ou ocultar a rota |
| R | Destravar personagem e recuperar pacotes soltos |
| Esc, F3 | Pausar, ver métricas |

O presente azul pesa mais. O gelo do lago reduz a aderência. Ao concluir a missão, você ganha 500 pontos por pacote e 300 de bônus, com descontos pelas derrapagens e pelo tempo de simulação. O jogo tem português e inglês e controles básicos por toque. Exige WebGL 2.

## Gerador e editor

![Vista 3D da cidade padrão no editor](docs/screens/editor.jpg)

O gerador desenha uma malha ortogonal de ruas e avenidas, deriva quarteirões e lotes, orienta os imóveis para a calçada, atribui números por lado de rua e sorteia as entregas. A praça central concentra o trenó, o lago, os pacotes e o pinheiro. Há seis famílias de fachadas com cores, alturas, janelas e telhados variados. As áreas de missão usam modelos de sala, cozinha, apartamento, saguão e porão. Os andares compartilham os modelos de interior.

- No [editor](https://natal-rafael.onrender.com/editor.html), configure 9, 12 ou 16 quarteirões, largura das vias, proporção desejada de prédios, limite de pisos, árvores, clima, quantidade de entregas e semente. A proporção efetiva varia para preservar os tipos de imóveis da missão.
- **Gerar cidade** aplica as opções. Clique no imóvel para ler o endereço, use **Ver fachada** para inspecioná-lo, **Girar** para mudar o ângulo ou **Vista aérea** para ver os lotes.
- **Jogar nesta cidade** usa os mesmos parâmetros. Copie a URL para compartilhar a configuração. A semente inicial 2412 gera 22 casas, 17 prédios e oito vias.
- **Salvar JSON** exporta os parâmetros da versão 2. **Importar** aceita a versão 2 e abre arquivos da versão 1 no [editor da vila original](https://natal-rafael.onrender.com/vila.html). Os arquivos guardam a configuração inicial. Não incluem o estado de uma partida.

## Desenvolvimento

A pasta pública contém as dependências. Para testar localmente, sirva os arquivos com Python 3 e abra [localhost na porta 8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --directory public
```

Para rodar os testes com Node.js 24, execute

```sh
node --test tests/*.mjs
```

Os testes cobrem a vila anterior, 250 configurações urbanas, acesso às portas, colisões, rotas alternativas, elevador, entrega no endereço correto, falha por barulho e reinício. As capturas deste documento são do navegador. A [galeria de conceitos](https://natal-rafael.onrender.com/arte.html) reúne as dez ilustrações de referência.

### Organização

- `public/game/city.js`, `route.js` e `entries.js` geram os lotes, calculam os caminhos e distribuem os acessos por semente e rodada.
- `public/game/dispatch.js` e `simulation.js` controlam a missão, física, interações e ruído.
- `public/game/architecture.js`, `streets.js`, `lobby.js`, `cellar.js`, `world.js` e `props.js` criam os modelos e cenários.
- `public/game/crew.js` cria e anima os quatro personagens. `main.js`, `atlas.js`, `sound.js` e `city-editor.js` ligam os controles, mapa, áudio e editor.
- O Render publica `public` a partir de `main`. Three.js r171 está em `public/vendor` com licença MIT. Lilita One e Nunito estão em `public/fonts` com as respectivas licenças.

O cooperativo online, trenó dirigível, movimentação livre sobre telhados, edição manual das ruas, campanhas em Paris e Nova York e replays estão planejados.
