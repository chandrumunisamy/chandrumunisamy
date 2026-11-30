import * as T from "./three.js";
import { buildDesk } from "./models.js?v=3";

export function mountDesk(choose) {
  const canvas = document.getElementById("view");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene();
  const studio = new T.RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(studio, 0.045).texture;
  scene.background = new T.Color(0x353733);
  scene.environmentIntensity = 0.22;
  studio.dispose();
  generator.dispose();
  // An oblique window shapes the relief; a small cool bounce keeps the shadows readable.
  scene.add(new T.HemisphereLight(0xcbd9ee, 0x805c43, 0.34));
  const windowLight = new T.SpotLight(0xffe2c5, 465, 0, 0.92, 0.86, 2);
  windowLight.position.set(-4.9, 6.3, -3.5);
  windowLight.target.position.set(-0.5, 0, 0.3);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(2048, 2048);
  windowLight.shadow.camera.near = 1.5;
  windowLight.shadow.camera.far = 24;
  windowLight.shadow.radius = 6.5;
  windowLight.shadow.normalBias = 0.003;
  windowLight.shadow.bias = -0.00005;
  scene.add(windowLight, windowLight.target);
  const bounce = new T.DirectionalLight(0xc6dbef, 0.48);
  bounce.position.set(3, 3, 5);
  scene.add(bounce);
  const camera = new T.PerspectiveCamera(31, 1, 0.08, 80);
  const manager = new T.LoadingManager();
  // Diffuse daylight fills the desk; a narrower patch passes through the sash.
  const daylight = new T.SpotLight(0xffddae, 185, 0, 0.55, 0.18, 2);
  daylight.position.set(-8.4, 5.8, 0.6);
  daylight.target.position.set(0.4, 0, -1.3);
  daylight.map = new T.TextureLoader(manager).load("materials/window.png");
  daylight.castShadow = true;
  daylight.shadow.mapSize.set(1024, 1024);
  daylight.shadow.camera.near = 2;
  daylight.shadow.camera.far = 24;
  daylight.shadow.radius = 3;
  daylight.shadow.bias = -0.00006;
  scene.add(daylight, daylight.target);
  const groups = buildDesk(scene, manager);
  const target = new T.Vector3(),
    destination = new T.Vector3();
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  const defaultPitch = 1;
  const maxPitch = Math.PI / 2 - 0.001;
  let inspecting = false,
    selected = -1,
    span = 0,
    goal = 0,
    yaw = 0,
    pitch = defaultPitch,
    aspect = 1,
    frame = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function draw() {
    camera.aspect = aspect;
    const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(
      target.x + distance * Math.cos(pitch) * Math.sin(yaw),
      target.y + distance * Math.sin(pitch),
      target.z + distance * Math.cos(pitch) * Math.cos(yaw),
    );
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function fit() {
    return selected < 0
      ? Math.max(6.85, 12.3 / aspect)
      : Math.max(2.83, (selected === 2 && inspecting ? 4.75 : 3.75) / aspect);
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
    renderer.shadowMap.needsUpdate = true;
    selected = id;
    inspecting = false;
    const fromYaw = yaw,
      fromPitch = pitch;
    if (id < 0) destination.set(0, 0, 0);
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
      yaw =
        fromYaw +
        Math.atan2(Math.sin(-fromYaw), Math.cos(fromYaw)) *
          ease;
      pitch = fromPitch + (defaultPitch - fromPitch) * ease;
      target.lerpVectors(origin, destination, ease);
      span = previous + (goal - previous) * ease;
      draw();
      if (t < 1) frame = requestAnimationFrame(move);
    }
    if (reduced.matches) move(start);
    else frame = requestAnimationFrame(move);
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
      pitch = Math.max(0.38, Math.min(maxPitch, down[3] + dy * 0.006));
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
    renderer.shadowMap.needsUpdate = true;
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
        renderer.shadowMap.needsUpdate = true;
        goal = span = fit();
        draw();
      }
    },
  };
}
