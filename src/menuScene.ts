// src/menuScene.ts
import { Scene, Engine, Color4, FreeCamera, Vector3 } from "@babylonjs/core";
import {
  AdvancedDynamicTexture,
  Button,
  TextBlock,
} from "@babylonjs/gui";

export default function createMenuScene(
  engine: Engine,
  onStartGame: () => void
): Scene {
  const scene = new Scene(engine);

  // Simple camera (required even though we just show UI)
  const camera = new FreeCamera("menuCamera", new Vector3(0, 5, -10), scene);
  camera.setTarget(Vector3.Zero());

  // Background colour
  scene.clearColor = new Color4(0.07, 0.08, 0.17, 1); // dark blue-ish

  // Fullscreen UI
  const ui = AdvancedDynamicTexture.CreateFullscreenUI("UI", true, scene);

  // Title
  const title = new TextBlock("title", "Babylon Game Menu");
  title.color = "white";
  title.fontSize = 60;
  title.top = "-200px";
  title.textHorizontalAlignment = TextBlock.HORIZONTAL_ALIGNMENT_CENTER;
  ui.addControl(title);

  // Instructions
  const instructions = new TextBlock(
    "instructions",
    "Use W A S D to move & Space to jump"
  );
  instructions.color = "white";
  instructions.fontSize = 28;
  instructions.top = "-120px";
  instructions.textHorizontalAlignment = TextBlock.HORIZONTAL_ALIGNMENT_CENTER;
  ui.addControl(instructions);

  // Start Button
  const startBtn = Button.CreateSimpleButton("startBtn", "Start Game");
  startBtn.width = "220px";
  startBtn.height = "70px";
  startBtn.color = "white";
  startBtn.fontSize = 28;
  startBtn.background = "#d3544c";
  startBtn.cornerRadius = 10;
  startBtn.thickness = 0;
  startBtn.top = "40px";
  startBtn.textBlock!.fontWeight = "bold";
  startBtn.horizontalAlignment = Button.HORIZONTAL_ALIGNMENT_CENTER;

  ui.addControl(startBtn);

  // Switch to player scene when clicked
  startBtn.onPointerUpObservable.add(() => {
    console.log("START BUTTON CLICKED");
    ui.dispose();      // remove menu UI
    onStartGame();     // callback goes to index.ts → createPlayerScene
  });

  return scene;
}