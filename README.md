# Christmas Delivery Chaos

[Jogar em primeira pessoa](https://natal-rafael.onrender.com/) · [Abrir um bilhete de exemplo](https://natal-rafael.onrender.com/?bilhete=1&seed=2412) · [Modo clássico](https://natal-rafael.onrender.com/classico.html)

Na noite de Natal, encontre a casa certa, deixe um presente debaixo da árvore e outro aos pés da cama da criança. Volte ao trenó para seguir viagem. Jogue solo ou com até quatro pessoas em computadores diferentes. Para a câmera em primeira pessoa, prefira mouse e teclado e um navegador com WebGL 2.

## A rota de Natal

1. Clique em **Jogar solo** ou **Criar sala**. Se for jogar com amigos, use **Copiar convite**. Todos devem entrar na oficina antes de decolar.
2. Escolha um personagem disponível e monte seu inventário com 80 moedas. Use **+** para comprar e **−** para devolver. Quem lidera pode mudar a cidade, a primeira parada e a duração da rota. Quem entrou por convite deve marcar **Estou pronto**.
3. Consulte **Ler bilhete da missão** ou inicie a viagem. A carta aparece no pouso. A equipe leva um pacote com dois presentes por endereço. O líder começa carregando o pacote.
4. Clique no cenário para olhar com o mouse. Confira o nome da rua, o número e, no prédio, o apartamento. O mapa destaca a rua. A indicação exata é opcional. A cidade tem 154 lotes e onze vias curvas. Só a residência da parada atual tem interior jogável. Adicione `?seed=2412` ao endereço do jogo para repetir uma cidade.
5. Entre sem acordar os moradores. Agachar reduz o ruído. Se o medidor encher, a família pode levantar, acender as luzes e procurar a equipe. Saia do campo de visão até a família voltar a dormir. Um flagrante encerra a tentativa para todos.
6. Use **E** na estrela da árvore e depois no quarto da criança. No sobrado, use a escada na cozinha. A carta marca as entregas feitas. Quando terminar, qualquer jogador pode usar **E** ao lado do trenó para avançar.

### Como jogar

| Comando | Ação |
| --- | --- |
| WASD e mouse, arrastar ou setas | Andar e olhar |
| I, M e G | Bilhete com inventário, mapa e orientação opcional |
| E | Interagir, pegar pacote, entregar, usar janela ou elevador |
| Segurar E | Empurrar uma porta, com C para abrir devagar ou Shift para forçar |
| C, Shift e Espaço | Agachar, correr e pular |
| L e depois E ou Espaço | Usar gazua e encaixar cada uma das três travas na faixa verde |
| U | Destrancar a porta da frente pelo lado de dentro |
| H | Habilidade do personagem ou pedido de resgate do Noel |
| Q, B e V | Soltar pacote, jogar bolinha e acenar |
| R junto ao trenó | Recuperar um pacote solto ou obter uma gazua de emergência no prédio se a equipe ficar sem acesso |
| Esc | Sair do desafio ou abrir os controles. Se o navegador liberar o mouse primeiro, aperte novamente |

O Noel consegue abafar os sons dentro de casa. O Duende abre fechaduras. A Rena corre e resgata mais rápido. O Boneco de Neve se camufla parado. O Noel entala nas chaminés estreitas. Um colega pode subir a partir da entrada da casa e segurar **E** para puxar. Jogando sozinho, peça ajuda com **H**.

As casas podem ter janelas com puxador, porta dos fundos com trinco, porão com dois alçapões e cachorro no quintal. No edifício, o elevador fica à direita da entrada. Entre na cabine e aperte **E**. Você pode abrir a porta do apartamento correto ou prender uma corda a um dos dois ganchos nos fundos da cobertura.

No modo solo a consulta à carta ou ao mapa pausa a simulação. Em equipe, o mundo continua enquanto você lê. O serviço gratuito pode precisar de tempo para iniciar. As salas e as compras ficam em memória e duram a sessão.

O código dessa versão está em `public/night/`. O navegador e o servidor usam `plan.js`, `motion.js` e `session.js` para compartilhar a geração da cidade e as regras da partida. A oficina, a carta, o mapa e os controles ficam em `client.js`, `post.js` e `skin.css`. O servidor aceita as duas versões do jogo em salas separadas. As fontes locais incluem suas licenças em `public/fonts/`.

---

# Modo clássico em terceira pessoa

As imagens e instruções desta seção descrevem a versão clássica e o editor anterior.

Jogo 3D de entregas de Natal em terceira pessoa. Jogue sozinho ou em equipe com até quatro pessoas. Cada caixa contém dois presentes. Encontre o endereço, deixe um na árvore e outro aos pés da cama da criança. Fuja do olhar dos moradores.

[Jogar na cidade clássica](https://natal-rafael.onrender.com/classico.html) · [Editor da cidade](https://natal-rafael.onrender.com/editor.html) · [Vila original](https://natal-rafael.onrender.com/?mode=village) · [Artes conceituais](https://natal-rafael.onrender.com/arte.html)

![Tela de abertura renderizada no jogo](docs/screens/capa.jpg)

## Primeira partida

1. Em **Jogar**, pegue o pacote com a estrela usando **E**. Para uma partida mais curta, escolha um endereço em **Controles** antes de começar.
2. Confira a rua, o número e, se houver, o apartamento. **M** abre a planta, com a rua de destino destacada. A seta branca mostra sua posição. A projeção junto ao número indica o lado da porta. Compare as placas e fachadas. **G** mostra uma rota de ajuda.
3. A etiqueta oferece dois ou três acessos. **F** alterna a rota sugerida e **E** usa a entrada próxima. Ao chegar ao prédio, procure o elevador e selecione o apartamento correto. Dá para visitar outros imóveis e apartamentos, mas a entrega só conta no endereço da etiqueta.
4. Aproxime-se da árvore e aperte **E**. Segure **E** na porta azul para entrar no quarto. Deixe o segundo presente na estrela perto da cama com **E**. Use as portas vermelhas para sair. Se estiver num apartamento, desça ao saguão e saia para a rua.
5. Volte à praça para buscar os outros presentes. Depois da última entrega, use **E** ao lado do trenó. **Nova missão** mantém a cidade e redistribui as entradas. Para mudar a cidade inteira, selecione **Nova cidade** no menu.

![Ponto de partida na praça](docs/screens/cidade.jpg)

## Cooperação e habilidades

Em **Jogar em equipe**, crie uma sala. Clique em **Copiar link** durante a partida para convidar outra pessoa. Também dá para digitar o código no menu. A primeira conexão pode demorar enquanto o servidor gratuito inicia. Escolha o personagem antes de entrar por código. Se ele estiver ocupado, a sala selecionará outro.

As caixas, as entregas, as trancas e o ruído de cada residência são compartilhados. Se alguém for visto, a equipe perde. Uma pessoa pode reiniciar a rodada para todos. A pausa individual não para o servidor. Se o último participante sair ou o serviço reiniciar, a sala se encerra.

Use **T** sem pacote para alternar entre os endereços pendentes. Entre por um acesso alternativo e aperte **U** junto à porta vermelha da sala. A tranca fica liberada para toda a equipe até o fim da rodada. Outra opção é usar **L** na porta da frente e repetir os três símbolos com as teclas numéricas de 1 a 3. A gazua mágica recarrega perto do trenó.

![Desafio da gazua mágica](docs/screens/gazua.jpg)

| Personagem | Vantagem |
| --- | --- |
| Papai Noel | Mantém a velocidade com a caixa pesada. Use H dentro da residência para abafar os sons com uma canção de ninar por seis segundos. |
| Duende | Faz menos ruído ao se agachar. H abre a tranca da frente sem gastar a gazua. |
| Rena | H dá velocidade na rua. Puxa o Noel mais rápido no resgate. |
| Boneco de Neve | H transforma o personagem em enfeite por até cinco segundos. Fique imóvel para manter o disfarce. |

### Resgate no telhado

Na cidade inicial, pegue o pacote da Rua da Neve, 17. Com o Noel, use **F** duas vezes para escolher a chaminé estreita, **G** para ver o caminho e **E** na estrela para tentar descer. O Noel entala e os outros passam. Para o resgate, o colega vai à porta da frente, pressiona **H** para subir e segura **E** para puxar. Usar Shift faz mais barulho. Em uma partida solo, **H** chama o duende de resgate. Essa ajuda também fica disponível após 12 segundos em equipe se ninguém estiver subindo. Na chaminé larga, o Noel consegue descer.

![Duende puxando o Noel na chaminé](docs/screens/resgate.jpg)

## Acessos e barulho

A partida de três presentes distribui os quatro acessos especiais entre as duas casas. O prédio tem uma portaria e uma segunda opção. Cada acesso fica em uma posição própria do imóvel. A entrada pela janela inclui o salto e a da chaminé inclui o voo mágico. O jogador controla os deslocamentos até a entrada e no interior.

| Acesso | Como jogar |
| --- | --- |
| Chaminé | Encontre a estrela do acesso indicado e aperte E para subir ao telhado. Espere o barulho da aterrissagem baixar. |
| Janela | Vá até a janela marcada e use E para saltar pela abertura. A entrada faz barulho. |
| Porta dos fundos | Contorne o quarteirão e procure a porta verde voltada para o beco. É uma opção silenciosa. |
| Porão | Use o alçapão. Atravesse o depósito, evite o trem de brinquedo e suba a escada. O ruído acompanha a subida até a casa. |
| Portaria | Entre no saguão do edifício. O elevador leva ao apartamento escolhido. |

![Subida até a chaminé](docs/screens/chamine.jpg)
![Depósito e escada do porão](docs/screens/porao.jpg)

O barulho de passos, quedas, pacotes arremessados e brinquedos se acumula. Segure **C** para andar agachado ou fique parado para diminuir o ruído. O aviso aparece a partir de 62%. Com 100%, o morador acende as luzes e sai para investigar. A criança também pode acordar se o ruído atingir esse nível no quarto. A fala tem legenda e usa a voz do navegador quando disponível. Use os móveis como cobertura e saia da área de visão antes que a barra vermelha encha. **Tentar de novo** reinicia a mesma cidade, com os mesmos destinos e acessos. O saguão é seguro.

![O morador procura os entregadores](docs/screens/vigia.jpg)

![Entrega aos pés da cama](docs/screens/quarto.jpg)

Segure **E** para empurrar uma porta. Solte para parar e volte a segurar para continuar. **C + E** abre devagar e quase sem ruído. **Shift + E** força a passagem. Para desistir, use Esc ou se afaste.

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

Para testar salas no mesmo computador, abra outro terminal e inicie o servidor com Node.js 24.

```sh
npm ci --prefix server --ignore-scripts
node server/index.mjs
```

O site local usa a porta 8787 para WebSocket. O site público usa o serviço gratuito `natal-salas-rafael` no Render. Se as regras compartilhadas mudarem, publique os dois serviços a partir da mesma revisão de código.

Para rodar os testes com Node.js 24, execute

```sh
node --test tests/*.mjs
```

Os testes cobrem a vila anterior, 250 configurações urbanas, acesso às portas, colisões, rotas alternativas, elevador, entrega no endereço correto, alerta e detecção visual, resgate no telhado, trancas, equipe e reinício. As capturas deste documento são do navegador. A [galeria de conceitos](https://natal-rafael.onrender.com/arte.html) reúne as dez ilustrações de referência.

### Organização

- `public/game/city.js`, `route.js` e `entries.js` geram os lotes, calculam os caminhos e distribuem os acessos por semente e rodada.
- `public/game/dispatch.js`, `stealth.js` e `simulation.js` controlam a missão, a física, a percepção e as interações.
- `server/index.mjs` recebe comandos via WebSocket. `server/room.mjs` executa a simulação da equipe em memória. `public/game/online.js` conecta o navegador e `house.js` desenha os moradores e os quartos.
- `public/game/architecture.js`, `streets.js`, `lobby.js`, `cellar.js`, `world.js` e `props.js` criam os modelos e cenários.
- `public/game/crew.js` cria e anima os quatro personagens. `main.js`, `atlas.js`, `sound.js` e `city-editor.js` ligam os controles, mapa, áudio e editor.
- O Render publica `public` a partir de `main`. Three.js r171 está em `public/vendor` com licença MIT. Lilita One e Nunito estão em `public/fonts` com as respectivas licenças.

O trenó dirigível, movimentação livre sobre telhados, edição manual das ruas, campanhas em Paris e Nova York e replays estão planejados.
