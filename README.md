# Christmas Delivery Chaos

Um jogo de entregas natalinas em terceira pessoa para computador. Nesta primeira versão solo, a equipe precisa levar presentes até as árvores de Natal sem acordar os moradores.

[Jogar](https://natal-rafael.onrender.com/) · [Editor da vila](https://natal-rafael.onrender.com/editor.html) · [Galeria de arte conceitual](https://natal-rafael.onrender.com/arte.html)

![Menu em tempo real com Papai Noel](docs/screens/menu.jpg)

## Como jogar

Escolha Papai Noel, Duende, Rena ou Boneco de Neve. Clique em **Jogar**. A missão normal tem três presentes. Para experimentar a rota curta, abra **Controles** e escolha um presente.

1. Caminhe até o pacote que tem uma estrela dourada e pressione **E**.
2. Siga a estrela até a casa indicada e use **E** para entrar. No minimapa, a seta branca representa o jogador e o círculo dourado marca o objetivo.
3. Use **C** para andar devagar. Correr, pular, jogar o pacote ou pisar no trenzinho faz barulho. Pressione **E** perto da árvore para entregar.
4. Saia pela porta vermelha com **E**. Repita com os outros pacotes e volte ao trenó para finalizar a missão com **E**.

A caixa azul é pesada e reduz a velocidade e a altura do pulo. Sobre o lago, o personagem tem inércia. O resultado soma 500 pontos por presente e 300 pela conclusão. Cada despertar custa 80 pontos, cada derrapagem custa 10 e cada segundo de simulação custa 1.

| Entrada | Ação |
| --- | --- |
| W A S D | Caminhar |
| Arrastar o mouse ou usar as setas esquerda e direita | Girar a câmera ao ar livre |
| Shift, C, Espaço | Correr, agachar, pular |
| E, Q, B | Interagir, arremessar, acenar |
| R | Destravar o personagem e recuperar os pacotes soltos |
| Esc, F3 | Pausar, mostrar métricas |

A interface tem português e inglês. Em telas de toque há controle virtual e os comandos básicos. A plataforma principal é computador com WebGL 2. Ajuste os gráficos em **Controles**.

## Imagens capturadas no jogo

![Começo da partida de três entregas na vila](docs/screens/vila.jpg)
![Papai Noel com o presente na sala da casa 12](docs/screens/sala.jpg)

A [galeria](https://natal-rafael.onrender.com/arte.html) contém dez ilustrações de referência. Paris e Nova York ainda estão em conceito.

## Gerador da vila em teste

O [editor](https://natal-rafael.onrender.com/editor.html) permite trocar a semente, a densidade da floresta, o número de casas vizinhas, o clima e a quantidade de entregas. **Gerar mapa** redesenha a vista superior e marca os destinos. Use **Jogar na vila** e copie a URL para compartilhar essa configuração.

O arquivo JSON de versão 1 contém `version`, `seed` (inteiro de 0 a 4294967295), `density` (0,55 a 1,5), `buildings` (4 a 10), `count` (1 ou 3) e `weather` (`clear`, `snow` ou `storm`). Ele salva a configuração do gerador. Uma nova partida recomeça do zero.

A casa 12, a praça, os pacotes, o lago e o trenó são fixos. A semente define quais são os dois endereços laterais, os caminhos até eles, variações das fachadas, posições e vegetação. A vila padrão usa 2412. As casas de entrega compartilham a planta da sala, com variações de cores e moradores. As demais fachadas compõem o cenário.

## Desenvolvimento

Sirva a pasta pública localmente com Python 3 e abra [localhost na porta 8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --directory public
```

Rode os testes com Node.js 24.

```sh
node --test tests/delivery.test.mjs
```

Os testes exercitam o gerador, as colisões, a sequência de três entregas em 153 configurações, a recuperação de pacotes, o salto e os despertares. O teste de rota usa as caixas de colisão do jogo. Para verificar manualmente, jogue a rota curta e a completa, alterne idioma e personagem e confira se um JSON exportado reproduz a vila após importação.

- `public/game/map.js` reúne o gerador determinístico e a geometria de colisão.
- `public/game/simulation.js` controla a física, o ruído e a missão sem depender da renderização.
- `public/game/crew.js`, `props.js`, `shapes.js` e `world.js` criam os modelos, as animações, os cenários e os efeitos.
- `public/game/main.js`, `radar.js`, `sound.js` e `words.js` conectam câmera, controles, minimapa, áudio e idiomas.
- `public/game/editor.js` usa o mesmo gerador e os mesmos modelos da partida.
- O Render publica `public` a partir da branch `main`. O jogo roda no navegador, sem servidor de partidas ou banco de dados.

Three.js r171 está em `public/vendor` com a licença MIT. Lilita One e Nunito estão em `public/fonts` com as respectivas licenças. Não há instalação de dependências para jogar.

## Próximas etapas

O cooperativo online com salas para 2 a 4 pessoas, trenó dirigível, interiores com vários cômodos, edição manual de bairros, campanhas em outras cidades e replays estão planejados. O mesmo link de mapa permite partidas individuais reproduzíveis. A sincronização em rede ainda precisa de um servidor.
