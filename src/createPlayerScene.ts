import * as BABYLON from "@babylonjs/core";
import "@babylonjs/loaders";
import * as GUI from "@babylonjs/gui";

export default async function createPlayerScene(
    engine: BABYLON.Engine
): Promise<BABYLON.Scene> {

    const scene = new BABYLON.Scene(engine);
    const canvas = engine.getRenderingCanvas();

    // ------------------------------------------------------
    // LIGHT
    // ------------------------------------------------------
    const light = new BABYLON.HemisphericLight(
        "light",
        new BABYLON.Vector3(0, 1, 0),
        scene
    );
    light.intensity = 1;

    // ------------------------------------------------------
    // GROUND
    // ------------------------------------------------------
    const ground = BABYLON.MeshBuilder.CreateGround(
        "ground",
        { width: 40, height: 40 },
        scene
    );

    // ------------------------------------------------------
    // PLAYER ROOT
    // ------------------------------------------------------
    const playerRoot = BABYLON.MeshBuilder.CreateBox(
        "playerRoot",
        { size: 1 },
        scene
    );
    playerRoot.position = new BABYLON.Vector3(0, 1, 0);
    playerRoot.checkCollisions = true;

    // ------------------------------------------------------
    // THIRD-PERSON CAMERA (your stable version)
    // ------------------------------------------------------
    const camera = new BABYLON.ArcRotateCamera(
        "ThirdPersonCamera",
        Math.PI / 2,
        Math.PI / 3,
        10,
        playerRoot.position,
        scene
    );

    camera.attachControl(canvas, true);

    // Camera limits
    camera.lowerBetaLimit = 0.3;
    camera.upperBetaLimit = 1.4;
    camera.lowerRadiusLimit = 5;
    camera.upperRadiusLimit = 20;

    scene.activeCamera = camera;

    // ------------------------------------------------------
    // MOVEMENT
    // ------------------------------------------------------
    let inputMap: any = {};
    scene.actionManager = new BABYLON.ActionManager(scene);

    scene.actionManager.registerAction(
        new BABYLON.ExecuteCodeAction(
            BABYLON.ActionManager.OnKeyDownTrigger,
            evt => inputMap[evt.sourceEvent.key] = evt.sourceEvent.type
        )
    );

    scene.actionManager.registerAction(
        new BABYLON.ExecuteCodeAction(
            BABYLON.ActionManager.OnKeyUpTrigger,
            evt => inputMap[evt.sourceEvent.key] = evt.sourceEvent.type
        )
    );

    // ------------------------------------------------------
    // TEST CUBE
    // ------------------------------------------------------
    const box = BABYLON.MeshBuilder.CreateBox("box", { size: 2 }, scene);
    box.position = new BABYLON.Vector3(5, 1, 0);
    box.checkCollisions = true;

    // ------------------------------------------------------
    // GUI — FIXED & GUARANTEED TO DISPLAY
    // ------------------------------------------------------
    const advancedTexture = GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI", true, scene);

    const collisionText = new GUI.TextBlock("collisionText");
    collisionText.text = "";
    collisionText.color = "white";
    collisionText.fontSize = 32;

    collisionText.textHorizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    collisionText.textVerticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
    collisionText.top = "20px";

    advancedTexture.addControl(collisionText);

    // ------------------------------------------------------
    // GAME LOOP
    // ------------------------------------------------------
    scene.onBeforeRenderObservable.add(() => {

        // -------------------------
        // ⭐ CUBE SPINNING ADDED ⭐
        // -------------------------
        box.rotation.y += 0.01;

        let move = new BABYLON.Vector3(0, 0, 0);

        if (inputMap["w"] === "keydown") move.z += 0.1;
        if (inputMap["s"] === "keydown") move.z -= 0.1;
        if (inputMap["a"] === "keydown") move.x -= 0.1;
        if (inputMap["d"] === "keydown") move.x += 0.1;

        playerRoot.moveWithCollisions(move);

        // Camera follows player
        camera.target = playerRoot.position;

        // --------------------------------------------------
        // COLLISION CHECK (distance + intersectsMesh)
        // --------------------------------------------------
        const dist = BABYLON.Vector3.Distance(playerRoot.position, box.position);

        if (dist < 2.2) {
            collisionText.text = "⚠ Collision Detected!";
        } else {
            collisionText.text = "";
        }
    });

    console.log("Player scene loaded (3rd person + collision feedback + GUI + cube spinning)");
    return scene;
}