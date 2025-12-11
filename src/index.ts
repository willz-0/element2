// src/index.ts
import { Engine, Scene } from "@babylonjs/core";
import createMenuScene from "./menuScene";
import createPlayerScene from "./createPlayerScene";

const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
if (!canvas) {
  throw new Error("renderCanvas element not found in index.html");
}

const engine = new Engine(canvas, true);
let currentScene: Scene | null = null;

// --- Start the MENU first ---
async function startMenu() {
  const menuScene = createMenuScene(engine, async () => {
    console.log("START GAME CLICKED → LOADING PLAYER SCENE...");

    const playerScene = await createPlayerScene(engine);
    console.log("PLAYER SCENE LOADED");

    currentScene = playerScene;
  });

  currentScene = menuScene;
  console.log("MENU LOADED");
}

startMenu();

// --- Render loop ---
engine.runRenderLoop(() => {
  if (currentScene) {
    currentScene.render();
  }
});

// --- Resize handling ---
window.addEventListener("resize", () => {
  engine.resize();
});