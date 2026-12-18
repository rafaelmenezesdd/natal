# Christmas Delivery Chaos

[Jogar em primeira pessoa](https://natal-rafael.onrender.com/) · [Abrir um bilhete de exemplo](https://natal-rafael.onrender.com/?bilhete=1&seed=2412) · [Modo clássico](https://natal-rafael.onrender.com/classico.html)

Na noite de Natal, leve brinquedos às crianças antes do fim do prazo. Jogue sozinho ou em uma equipe de até quatro pessoas. Use um navegador com WebGL 2, teclado e mouse.

| A casa do Noel | O mercado e as renas |
| --- | --- |
| ![Cartas e presentes no Polo Norte](docs/screens/polo-norte.jpg) | ![Faísca e Brisa no pátio](docs/screens/mercado.jpg) |
| **Voo em equipe** | **Bicicleta embrulhada** |
| ![O trenó sobre a cidade](docs/screens/voo.jpg) | ![Tirando a bicicleta do saco mágico](docs/screens/bicicleta.jpg) |

## Da lareira à primeira entrega

1. Clique em **Jogar solo** ou **Criar sala**. Quem joga em equipe pode abrir o vestiário com **P** e selecionar **Copiar convite**. Os amigos entram antes da decolagem. Cada um escolhe um dos quatro personagens disponíveis.
2. Vá ao quadro de cartas à direita da lareira ou aperte **J**. Quem criou a sala escolhe uma das três missões. A carta indica família, crianças, endereço, quantidade de presentes, prazo e recompensa.
3. A saída fica atrás de você. Vire com o mouse ou recue com **S**. O trenó fica no pátio. Atravesse o pátio até o Mercado Aurora e use **E** dentro da loja para fazer compras. Cada jogador começa com 105 moedas.
4. Perto do trenó, aperte **F** para embarcar ou **Y** para escolher um lugar. Há dois bancos e duas renas montáveis, Faísca e Brisa. O banco dianteiro é do piloto. Quando todos estiverem a bordo, o piloto aperta **Espaço** para partir.
5. Depois da decolagem, use **W/S** para acelerar ou recuar, **A/D** para virar, **Espaço** para subir e **Ctrl** para descer. O cronômetro começa na cidade. Escolha uma área de pouso e aperte **F**. Quando o trenó parar, aperte **F** outra vez para desembarcar.
6. Confira a rua, o número e, no prédio, o apartamento. **I** abre a carta de entregas. **M** mostra o mapa e **G** ativa uma seta até o destino. Há 154 lotes e onze vias curvas. A residência da missão tem interior explorável. Para repetir uma cidade, acrescente `?seed=2412` ao endereço do jogo.
7. Deixe um brinquedo na árvore e um aos pés da cama de cada criança. **E** junto à estrela tira o presente correto do saco. Quando ele terminar de crescer, aperte **E** para entregar. Volte ao trenó e aperte **E** para concluir a missão. O prêmio fica disponível para as próximas compras ao voltar à casa do Noel.

## Presentes e equipamento

Cada jogador começa com um saco mágico para dois brinquedos. A primeira família tem uma criança e recebe dois presentes. A segunda recebe três e a terceira, quatro. Depois, o tamanho das famílias varia. A carga é distribuída entre os jogadores. Se faltar espaço, os presentes restantes ficam no trenó. Volte e use **R** para reabastecer. O saco maior acrescenta uma vaga, o segundo acrescenta duas. Cada melhoria pode ser comprada uma vez por jogador.

| Comando | Ação |
| --- | --- |
| WASD e mouse, arrastar ou setas | Andar e olhar |
| Shift, Ctrl ou C, Espaço | Correr, agachar ou pular |
| I, M, G | Bilhete e inventário, mapa, orientação |
| 1 a 5 | Saco mágico, gazua, corda, bolinha e lona |
| Q ou I e clique em Tirar | Ver o próximo brinquedo ou escolher um presente |
| E | Interagir, entregar ou chamar o elevador |
| Segurar E | Mover uma porta ou janela. Segure Ctrl ou C junto para abrir devagar. Shift faz mais barulho |
| E após abrir a janela | Passar pelo vão |
| L e depois E ou Espaço | Usar a gazua e encaixar as três travas na faixa verde |
| U | Destrancar por dentro para a equipe |
| B e T | Jogar a bolinha e colocar ou retirar a lona junto ao trenó |
| R junto ao trenó | Recarregar o saco ou pegar uma gazua reserva se a equipe estiver sem acesso ao prédio |
| H e V | Usar a habilidade do personagem e acenar |
| Esc | Fechar o menu ou abrir os controles. Se o navegador liberar o mouse primeiro, aperte novamente |

## Moradores, cachorro e patrulha

Barulho pode acordar os moradores. Eles saem das camas, acendem as luzes e investigam. Se alguém vir a equipe por tempo suficiente, a missão acaba. O cachorro do quintal pode enxergar, ouvir e latir. Uma bolinha pode distraí-lo.

O Noel canta para abafar os sons dentro de casa. O Duende abre fechaduras. A Rena corre e resgata mais rápido. O Boneco de Neve se camufla parado. Se o Noel entalar em uma chaminé estreita, um colega pode subir a partir da entrada da casa e segurar **E** para puxá-lo. Jogando sozinho, peça ajuda com **H**.

Procure janelas, porta dos fundos ou alçapões no quintal. No sobrado, a escada fica na cozinha. No edifício, use o elevador à direita da entrada ou pouse na cobertura e prenda a corda a um dos ganchos nos fundos. Abra a janela suspenso e use **E** para entrar ou **F** para subir.

Se um pedestre denunciar o trenó, um aviso de rádio mostra o tempo para removê-lo. A lona protege contra denúncias de pedestres. Uma viatura próxima ainda pode investigar. Prefira o quintal ou uma cobertura. Em caso de apreensão, procure **D** no mapa, evite a visão do guarda e use **F** no pátio da delegacia para recuperar o trenó. O relógio continua correndo.

O mapa e o bilhete mantêm o tempo da missão em andamento. Em modo solo, o menu de controles pausa a simulação. Em equipe, o jogo continua para todos. As salas, moedas e compras ficam em memória durante a sessão. O serviço gratuito de salas pode demorar para iniciar.

## Código do modo em primeira pessoa

A simulação compartilhada pelo navegador e pelo servidor fica em `public/night/`. Os módulos `manifest.js`, `route.js` e `traffic.js` coordenam famílias, inventário, viagens e patrulhas. A cidade e os interiores usam `plan.js`, `motion.js` e `session.js`. O servidor mantém as versões do jogo em salas separadas. As fontes locais incluem suas licenças em `public/fonts/`. Rode `node --test tests/*.mjs` na raiz para verificar as regras.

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
