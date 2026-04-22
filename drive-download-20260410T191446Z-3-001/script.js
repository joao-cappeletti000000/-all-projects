// ===============================
// 1. CONFIGURAÇÃO DO CANVAS
// ===============================

// Seleciona o elemento <canvas> do HTML
const canvas = document.getElementById("game");

// Cria o contexto 2D, que é o "pincel" usado para desenhar
const ctx = canvas.getContext("2d");


// ===============================
// 2. CONFIGURAÇÃO DO MAPA
// ===============================

// Define o tamanho de cada bloco (tile) do mapa em pixels
// Cada posição da matriz será um quadrado de 20x20 pixels
const tileSize = 20;


// Mapa do jogo (matriz)
// Cada número representa um tipo de elemento:
//
// 1 = parede (não pode passar)
// 0 = caminho (pode andar)
//
const map = [
  [1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1],
];


// Define o tamanho do canvas baseado no mapa
// largura = quantidade de colunas * tamanho do bloco
canvas.width = map[0].length * tileSize;

// altura = quantidade de linhas * tamanho do bloco
canvas.height = map.length * tileSize;


// ===============================
// 3. CONFIGURAÇÃO DO PLAYER
// ===============================

// Objeto que representa o jogador
const player = {

  // Posição do jogador no mapa (coordenadas da matriz)
  // NÃO são pixels, são "blocos"
  x: 1,
  y: 1,

  // Direção do movimento
  // dx = deslocamento horizontal
  // dy = deslocamento vertical
  dx: 0,
  dy: 0
};


// ===============================
// 4. CONTROLE DO TECLADO
// ===============================

// Adiciona um evento que escuta quando uma tecla é pressionada
document.addEventListener("keydown", (e) => {

  // Se pressionar seta para cima
  if (e.key === "ArrowUp") {
    player.dx = 0;   // não move horizontalmente
    player.dy = -1;  // move para cima (linha -1)
  }

  // Se pressionar seta para baixo
  if (e.key === "ArrowDown") {
    player.dx = 0;
    player.dy = 1;   // move para baixo (linha +1)
  }

  // Se pressionar seta para esquerda
  if (e.key === "ArrowLeft") {
    player.dx = -1;  // move para esquerda (coluna -1)
    player.dy = 0;
  }

  // Se pressionar seta para direita
  if (e.key === "ArrowRight") {
    player.dx = 1;   // move para direita (coluna +1)
    player.dy = 0;
  }

});


// ===============================
// 5. DESENHAR O MAPA
// ===============================

function drawMap() {

  // Percorre todas as linhas do mapa
  for (let row = 0; row < map.length; row++) {

    // Percorre todas as colunas da linha atual
    for (let col = 0; col < map[row].length; col++) {

      // Se for parede
      if (map[row][col] === 1) {

        // Define a cor azul
        ctx.fillStyle = "blue";

        // Desenha um quadrado na posição correta
        // posição X = coluna * tamanho do tile
        // posição Y = linha * tamanho do tile
        ctx.fillRect(
          col * tileSize,
          row * tileSize,
          tileSize,
          tileSize
        );
      }

      // Se for caminho
      if (map[row][col] === 0) {

        // Fundo preto
        ctx.fillStyle = "black";
        ctx.fillRect(
          col * tileSize,
          row * tileSize,
          tileSize,
          tileSize
        );

        // Desenhar o pontinho (comida)
        ctx.fillStyle = "white";

        // Inicia desenho circular
        ctx.beginPath();

        // Desenha círculo no centro do tile
        ctx.arc(
          col * tileSize + tileSize / 2, // centro X
          row * tileSize + tileSize / 2, // centro Y
          2,                             // raio pequeno
          0,
          Math.PI * 2
        );

        ctx.fill(); // pinta o círculo
      }
    }
  }
}


// ===============================
// 6. DESENHAR O PLAYER
// ===============================

function drawPlayer() {

  // Cor do jogador (Pac-Man)
  ctx.fillStyle = "yellow";

  // Inicia desenho
  ctx.beginPath();

  // Desenha um círculo
  ctx.arc(
    player.x * tileSize + tileSize / 2, // posição X convertida para pixel
    player.y * tileSize + tileSize / 2, // posição Y convertida para pixel
    tileSize / 2 - 2,                   // raio do círculo
    0,
    Math.PI * 2
  );

  ctx.fill(); // pinta o player
}


// ===============================
// 7. MOVIMENTO DO PLAYER
// ===============================

function movePlayer() {

  // Calcula a próxima posição com base na direção
  const nextX = player.x + player.dx;
  const nextY = player.y + player.dy;

  // Verifica se o próximo bloco NÃO é uma parede
  if (map[nextY][nextX] !== 1) {

    // Atualiza posição do jogador
    player.x = nextX;
    player.y = nextY;
  }

  // Se for parede, ele simplesmente não anda
}


// ===============================
// 8. LOOP DO JOGO
// ===============================

function gameLoop() {

  // Limpa todo o canvas antes de redesenhar
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Desenha mapa
  drawMap();

  // Move o player
  movePlayer();

  // Desenha o player na nova posição
  drawPlayer();

  // Chama novamente o loop após 150ms
  // Isso cria a "animação" do jogo
  setTimeout(gameLoop, 150);
}


// ===============================
// 9. INICIAR O JOGO
// ===============================

// Inicia o loop pela primeira vez
gameLoop();