import { Engine, Scene, Vector3, FreeCamera, HemisphericLight } from "@babylonjs/core";
import { AdvancedDynamicTexture, Button, TextBlock } from "@babylonjs/gui";

export default function createMenuScene(engine: Engine, startGame: () => void): Scene {
    const scene = new Scene(engine);

    // Camera so scene renders
    const camera = new FreeCamera("menuCam", new Vector3(0, 5, -10), scene);
    camera.setTarget(Vector3.Zero());

    // Light
    new HemisphericLight("light", new Vector3(0, 1, 0), scene);

    // GUI
    const ui = AdvancedDynamicTexture.CreateFullscreenUI("UI", true, scene);

    // Title text
    const title = new TextBlock();
    title.text = "BABYLON GAME MENU";
    title.color = "white";
    title.fontSize = 40;
    title.top = "-150px";
    ui.addControl(title);

    // Start Button
    const startBtn = Button.CreateSimpleButton("startBtn", "START GAME");
    startBtn.width = "200px";
    startBtn.height = "60px";
    startBtn.color = "white";
    startBtn.background = "green";
    startBtn.top = "50px";

    startBtn.onPointerUpObservable.add(() => {
        startGame();
    });

    ui.addControl(startBtn);

    return scene;
}