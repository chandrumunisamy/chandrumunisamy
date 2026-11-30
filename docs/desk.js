import * as T from "./three.js";
import { buildDesk } from "./models.js";

export function mountDesk(choose) {
  const canvas = document.getElementById("view");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  const scene = new T.Scene();
  const studio = new T.RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(studio, 0.045).texture;
  scene.environmentIntensity = 0.67;
  studio.dispose();
  generator.dispose();
  scene.add(new T.HemisphereLight(0xffeddb, 0xb0b6a3, 0.95));
  const sun = new T.DirectionalLight(0xffecd7, 2.15);
  sun.position.set(-4, 8, -3);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 7,
    bottom: -7,
    far: 24,
  });
  sun.shadow.radius = 3;
  sun.shadow.intensity = 0.92;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00014;
  scene.add(sun);
  const camera = new T.OrthographicCamera(-6, 6, 3, -3, 0.1, 60);
  const manager = new T.LoadingManager();
  const groups = buildDesk(scene, manager);
  const target = new T.Vector3(),
    destination = new T.Vector3();
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  let inspecting = false,
    selected = -1,
    span = 0,
    goal = 0,
    yaw = 0.035,
    pitch = 0.9,
    aspect = 1,
    frame = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function draw() {
    camera.left = (-span * aspect) / 2;
    camera.right = -camera.left;
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.position.set(
      target.x + 16 * Math.cos(pitch) * Math.sin(yaw),
      target.y + 16 * Math.sin(pitch),
      target.z + 16 * Math.cos(pitch) * Math.cos(yaw),
    );
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function fit() {
    return selected < 0
      ? Math.max(6.39, 11.8 / aspect)
      : Math.max(2.67, (selected === 2 && inspecting ? 4.35 : 3.05) / aspect);
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    aspect = width / height;
    renderer.setSize(width, height, false);
    goal = span = fit();
    draw();
  }
  function focus(id) {
    groups.forEach((g) => g.userData.examine(false));
    selected = id;
    inspecting = false;
    yaw = 0.035;
    pitch = id === 0 ? 0.74 : id < 0 ? 0.87 : 0.93;
    if (id < 0) destination.set(0, 0, 0.04);
    else
      destination.copy(groups[id].position).add(new T.Vector3(0, 0.16, 0.13));
    goal = fit();
    cancelAnimationFrame(frame);
    const origin = target.clone(),
      previous = span,
      start = performance.now();
    function move(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 480);
      const ease = t * t * (3 - 2 * t);
      target.lerpVectors(origin, destination, ease);
      span = previous + (goal - previous) * ease;
      draw();
      if (t < 1) frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
  }
  let down = null,
    dragged = false;
  canvas.onpointerdown = (e) => {
    down = [e.clientX, e.clientY, yaw, pitch];
    dragged = false;
    canvas.setPointerCapture(e.pointerId);
  };
  function pick(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    let object = ray.intersectObjects(groups, true)[0]?.object;
    while (object && object.userData.id === undefined) object = object.parent;
    return object?.userData.id;
  }
  canvas.onpointermove = (e) => {
    if (!down) {
      canvas.style.cursor =
        pick(e) !== undefined ? "pointer" : selected >= 0 ? "grab" : "default";
      return;
    }
    const dx = e.clientX - down[0],
      dy = e.clientY - down[1];
    if (Math.abs(dx) + Math.abs(dy) < 5) return;
    dragged = true;
    if (selected >= 0) {
      yaw = down[2] - dx * 0.008;
      pitch = Math.max(0.38, Math.min(1.48, down[3] + dy * 0.006));
      draw();
    }
  };
  canvas.onpointerup = (e) => {
    if (down && !dragged) {
      const id = pick(e);
      if (id !== undefined) choose(id);
    }
    down = null;
  };
  canvas.onpointercancel = () => {
    down = null;
  };
  canvas.addEventListener("webglcontextlost", () =>
    canvas.classList.remove("ready"),
  );
  manager.onLoad = () => {
    draw();
    canvas.classList.add("ready");
  };
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();
  return {
    focus,
    examine(on) {
      if (selected >= 0) {
        inspecting = on;
        groups[selected].userData.examine(on);
        goal = span = fit();
        draw();
      }
    },
  };
}
