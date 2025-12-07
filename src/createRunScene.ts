import {
    Scene,
    Engine,
    HemisphericLight,
    Vector3,
    MeshBuilder,
    StandardMaterial,
    Color3,
    UniversalCamera,
    ActionManager,
    ExecuteCodeAction,
} from "@babylonjs/core";

export default function createRunScene(engine: Engine): Scene {
    const scene = new Scene(engine);

    // LIGHT
    const light = new HemisphericLight("light", new Vector3(1, 1, 0), scene);

    // CAMERA
    const camera = new UniversalCamera("camera", new Vector3(0, 5, -10), scene);
    camera.setTarget(Vector3.Zero());

    // GROUND
    const ground = MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, scene);
    ground.checkCollisions = true;

    // PLAYER (Cylinder)
    const player = MeshBuilder.CreateCylinder("player", {
        diameter: 1,
        height: 2,
    }, scene);

    player.position.y = 1;
    player.checkCollisions = true;
    player.ellipsoid = new Vector3(0.5, 1, 0.5);

    // INPUT MAP
    const inputMap: any = {};
    scene.actionManager = new ActionManager(scene);

    scene.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnKeyDownTrigger, evt => {
            inputMap[evt.sourceEvent.key] = true;
        })
    );

    scene.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnKeyUpTrigger, evt => {
            inputMap[evt.sourceEvent.key] = false;
        })
    );

    // OBSTACLE MATERIAL
    const redMat = new StandardMaterial("redMat", scene);
    redMat.diffuseColor = new Color3(0.8, 0, 0);

    function createBox(x: number, z: number) {
        const box = MeshBuilder.CreateBox("box", { size: 2 }, scene);
        box.position = new Vector3(x, 1, z);
        box.material = redMat;
        box.checkCollisions = true;
    }

    createBox(3, 3);
    createBox(-3, 3);
    createBox(0, 6);

    // MOVEMENT
    let velocityY = 0;
    let canJump = true;
    const moveSpeed = 0.1;

    scene.onBeforeRenderObservable.add(() => {
        let forward = 0;
        let right = 0;

        if (inputMap["w"]) forward = 1;
        if (inputMap["s"]) forward = -1;
        if (inputMap["a"]) right = -1;
        if (inputMap["d"]) right = 1;

        // Jump
        if (inputMap[" "] && canJump) {
            velocityY = 0.2;
            canJump = false;
        }

        // Gravity
        velocityY -= 0.01;

        const moveVector = new Vector3(
            right * moveSpeed,
            velocityY,
            forward * moveSpeed
        );

        player.moveWithCollisions(moveVector);

        // Reset jump when grounded
        if (player.position.y <= 1.01) {
            player.position.y = 1.01;
            velocityY = 0;
            canJump = true;
        }

        // Camera follows
        camera.target = player.position.clone();
    });

    return scene;
}