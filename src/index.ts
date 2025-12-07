// src/index.ts
import { Engine, Scene } from "@babylonjs/core";
import createRunScene from "./createRunScene";

// Get canvas & create engine (same as before)
const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
const engine = new Engine(canvas, true);

// Get HTML menu elements
const menuOverlay = document.getElementById("menuOverlay") as HTMLDivElement;
const startButton = document.getElementById("startButton") as HTMLButtonElement;

let currentScene: Scene | null = null;
let gameStarted = false;

// Start the actual gameplay (Element 3 scene)
function startGame() {
  if (gameStarted) return; // prevent double-start

  gameStarted = true;
  currentScene = createRunScene(engine);

  // Hide the menu
  if (menuOverlay) {
    menuOverlay.style.display = "none";
  }
}

// When user clicks "Start Game", start the game
if (startButton) {
  startButton.addEventListener("click", () => {
    startGame();
  });
}

// Render loop: only render after game has started
engine.runRenderLoop(() => {
  if (gameStarted && currentScene) {
    currentScene.render();
  }
});

// Handle window resize
window.addEventListener("resize", () => {
  engine.resize();
});