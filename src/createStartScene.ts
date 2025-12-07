import {
    Engine,
    Scene,
    Vector3,
    HemisphericLight,
    MeshBuilder,
    ArcRotateCamera,
    ActionManager,
    ExecuteCodeAction,
    StandardMaterial,
    Color3
} from "@babylonjs/core";

export default function createStartScene(engine: Engine): Scene {
    const scene = new Scene(engine);

    // --- LIGHT ---
    const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);

    // --- CAMERA ---
    const camera = new ArcRotateCamera(
        "camera",
        Math.PI / 2,
        1.2,
        20,
        new Vector3(0, 1, 0),
        scene
    );
    camera.attachControl(true);

    // --- RED MATERIAL FOR OBSTACLES ---
    const redMat = new StandardMaterial("redMat", scene);
    redMat.diffuseColor = new Color3(1, 0, 0);

    // --- PLAYER (CYLINDER) ---
    const player = MeshBuilder.CreateCylinder("player", { height: 2, diameter: 1 }, scene);
    player.position = new Vector3(0, 1, 0);

    player.checkCollisions = true;
    player.ellipsoid = new Vector3(0.5, 1, 0.5);

    // --- GROUND ---
    const ground = MeshBuilder.CreateGround("ground", { width: 30, height: 30 }, scene);
    ground.checkCollisions = true;

    // --- OBSTACLES ---
    function makeBox(x: number, z: number) {
        const box = MeshBuilder.CreateBox("box", { size: 2 }, scene);
        box.position = new Vector3(x, 1, z);
        box.checkCollisions = true;
        box.material = redMat;
        return box;
    }

    makeBox(4, 0);
    makeBox(-4, 2);
    makeBox(2, -4);

    // --- INPUT SYSTEM ---
    const inputMap: any = {};
    scene.actionManager = new ActionManager(scene);

    // Key down
    scene.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnKeyDownTrigger, (evt) => {
            inputMap[evt.sourceEvent.key] = true;
        })
    );

    // Key up
    scene.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnKeyUpTrigger, (evt) => {
            inputMap[evt.sourceEvent.key] = false;
        })
    );

    // Movement values
    const moveSpeed = 0.25;
    let velocityY = 0;
    const gravity = -0.05;
    const jumpStrength = 0.9;
    let canJump = true;

    // --- GAME LOOP ---
    scene.onBeforeRenderObservable.add(() => {
        let forward = 0;
        let right = 0;

        if (inputMap["w"]) forward = 1;
        if (inputMap["s"]) forward = -1;
        if (inputMap["a"]) right = -1;
        if (inputMap["d"]) right = 1;

        // --- JUMP FIX: allow jumping again when grounded ---
        if (inputMap[" "] && canJump) {
            velocityY = jumpStrength;
            canJump = false;
        }

        // Apply gravity
        velocityY += gravity;

        // --- MOVEMENT VECTOR ---
        const moveVector = new Vector3(
            right * moveSpeed,
            velocityY,
            forward * moveSpeed
        );

        player.moveWithCollisions(moveVector);

        // Ground detection FIX — smoother + resets jump correctly
        if (player.position.y <= 1.01) {
            player.position.y = 1.01;
            velocityY = 0;
            canJump = true; // player can jump again
        }

        // Camera follow
        camera.target = player.position.clone();
    });

    return scene;
}