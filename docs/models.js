import * as T from "./three.js";
import { projects } from "./projects.js";

const mat = (color, roughness = 0.55, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const brass = mat(0xc39850, 0.29, 0.66),
  dark = mat(0x272b29),
  cream = mat(0xe6ddc4),
  ink = mat(0x2b332e),
  red = mat(0xa53c23),
  teal = mat(0x317161);
function mesh(g, geo, m, x, y, z) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
function box(g, x, y, z, w, h, d, m) {
  return mesh(
    g,
    new T.RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d, 0.24) * 0.2),
    m,
    x,
    y,
    z,
  );
}
function cyl(g, x, y, z, r, h, m) {
  return mesh(g, new T.CylinderGeometry(r, r, h, 36), m, x, y, z);
}
function rod(g, a, b, r, m) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    mid = u.clone().lerp(v, 0.5);
  const o = cyl(g, mid.x, mid.y, mid.z, r, u.distanceTo(v), m);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize());
  return o;
}
function print(g, x, y, z, w, d, paint, W = 768, H = 768) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  paint(c, W, H);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const o = mesh(
    g,
    new T.PlaneGeometry(w, d),
    new T.MeshStandardMaterial({
      map: tex,
      roughness: 0.83,
      side: T.DoubleSide,
    }),
    x,
    y,
    z,
  );
  o.rotation.x = -Math.PI / 2;
  return o;
}
function label(c, text, x, y, size, face = "monospace", color = "#26352e") {
  c.fillStyle = color;
  c.font = "bold " + size + "px " + face;
  c.fillText(text, x, y);
}
function sheet(c, w, h, title, sub, color = "#eadfc5") {
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#a9a089";
  c.fillRect(34, 104, w - 68, 3);
  label(c, title, 36, 69, 46, "Georgia");
  label(c, sub, 36, 144, 22);
}
function lines(c, x, y, w, n) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 4 === 3 ? "#aaa18a" : "#857e6d";
    c.fillRect(x, y + i * 20, w * (1 - ((i * 7) % 5) * 0.07), 3);
  }
}
function stripe(c, x, y, w, h) {
  for (let i = 0; i < 55; i++)
    if (i % 3 !== 1) {
      c.fillStyle = "#31332c";
      c.fillRect(x + (i * w) / 55, y, 1 + ((i * 17) % 4), h);
    }
}
function paper(g, x, y, z, w, d, paint, angle = 0) {
  const grp = new T.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = angle;
  g.add(grp);
  box(grp, 0, 0.016, 0, w, 0.032, d, cream);
  return print(grp, 0, 0.034, 0, w, d, paint);
}
function material(loader, asset, color, repeat, metalness) {
  const maps = ["Diffuse", "nor_gl", "Rough"].map((key) => {
    const t = loader.load("materials/" + asset + "-" + key + ".webp");
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
    return t;
  });
  maps[0].colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    color,
    map: maps[0],
    normalMap: maps[1],
    normalScale: new T.Vector2(0.19, 0.19),
    roughnessMap: maps[2],
    roughness: 0.87,
    metalness,
  });
}
export function buildDesk(scene, manager) {
  const loader = new T.TextureLoader(manager);
  const wood = material(loader, "wood_table_001", 0xc4ab96, [1, 1], 0.03);
  const leather = material(loader, "brown_leather", 0x618575, [3, 1.6], 0.02);
  const steel = material(loader, "metal_plate", 0xd8d1bb, [2, 1], 0.42);
  // The camera can see over the polished front edge into the room.
  const top = box(scene, 0, -0.215, 0, 13.2, 0.37, 8.05, wood);
  const pos = top.geometry.attributes.position;
  const norm = top.geometry.attributes.normal;
  const uv = top.geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    if (Math.abs(norm.getY(i)) > 0.6) uv.setXY(i, z / 4.8, x / 7.8);
    else uv.setXY(i, y / 1.7, (Math.abs(norm.getX(i)) > 0.6 ? z : x) / 7.8);
  }
  const joinery = mat(0x493427, 0.68);
  box(scene, 0, -0.66, 0, 12.55, 0.57, 7.43, joinery);
  for (const x of [-5.9, 5.9])
    for (const z of [-3.33, 3.33])
      box(scene, x, -2.25, z, 0.38, 3.3, 0.38, joinery);
  box(scene, 0, -3.98, 0, 100, 0.25, 100, mat(0x50524c, 0.95));
  const plaster = mat(0x8b8475, 0.97);
  box(scene, 0, 3.0, -6.7, 30, 14, 0.18, plaster);
  box(scene, 0, -3.6, -6.48, 30, 0.57, 0.18, joinery);
  box(scene, 0, -0.005, 0, 10.9, 0.06, 6.7, leather);
  // A stitched perimeter keeps the reading surface distinct from the table.
  const stitch = mat(0xb8af8e);
  const segs = [];
  for (let i = -5.29; i < 5.32; i += 0.13)
    for (const z of [-3.23, 3.23]) segs.push(i, 0.03, z, i + 0.065, 0.03, z);
  for (let i = -3.21; i < 3.2; i += 0.13)
    for (const x of [-5.32, 5.32]) segs.push(x, 0.03, i, x, 0.03, i + 0.065);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(segs, 3));
  scene.add(
    new T.LineSegments(geo, new T.LineBasicMaterial({ color: stitch.color })),
  );
  const locations = [
    [-3.4, -1.65],
    [0, -1.65],
    [3.38, -1.65],
    [-3.4, 1.38],
    [0, 1.38],
    [3.38, 1.38],
  ];
  const groups = locations.map(([x, z], i) => {
    const g = new T.Group();
    g.position.set(x, 0.04, z);
    g.userData.id = i;
    scene.add(g);
    return g;
  });
  // Thermal printer, slot, feed roller, keys, and a printed fault receipt.
  let g = groups[0];
  const enamel = mat(0xa7462f, 0.38);
  box(g, 0, 0.19, -0.42, 1.96, 0.35, 1.22, dark);
  box(g, 0, 0.44, -0.42, 2.03, 0.38, 1.28, enamel);
  box(g, 0, 0.72, -0.67, 1.97, 0.23, 0.66, enamel);
  box(g, 0, 0.636, -0.28, 1.45, 0.05, 0.14, ink);
  rod(g, [-0.75, 0.68, -0.29], [0.75, 0.68, -0.29], 0.043, brass);
  for (let i = 0; i < 6; i++)
    box(g, -0.62 + 0.22 * i, 0.845, -0.69, 0.12, 0.014, 0.045, dark);
  cyl(g, 0.83, 0.65, -0.03, 0.077, 0.035, cream);
  cyl(g, 0.83, 0.65, -0.24, 0.044, 0.025, teal);
  const printer = g;
  const receipt = print(g, 0, 0, 0, 1.13, 1.43, (c, w, h) => {
    sheet(c, w, h, "Checkout Replay", "INCIDENT RECEIPT");
    label(c, "504", 55, 345, 165, "serif", "#8c3727");
    label(c, "GATEWAY TIMEOUT", 55, 417, 45);
    lines(c, 58, 476, 590, 4);
    stripe(c, 58, 608, 630, 68);
    label(c, "POOL / CATALOG", 58, 728, 32);
  });
  receipt.rotation.x = 0;
  receipt.geometry.dispose();
  const ribbon = new T.PlaneGeometry(1.13, 1, 1, 28),
    points = ribbon.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const t = 0.5 - points.getY(i),
      bend = Math.max(0, (t - 0.35) / 0.65);
    points.setXYZ(
      i,
      points.getX(i),
      0.69 + 0.022 * Math.sin(t * Math.PI) - 0.45 * bend * bend,
      -0.24 + 1.24 * t,
    );
  }
  points.needsUpdate = true;
  ribbon.computeVertexNormals();
  receipt.geometry = ribbon;
  for (const x of [-0.88, 0.88]) {
    cyl(g, x, 0.84, -0.86, 0.048, 0.023, brass);
    box(g, x, 0.856, -0.86, 0.051, 0.004, 0.009, ink);
  }
  print(
    g,
    -0.55,
    0.845,
    -0.5,
    0.62,
    0.17,
    (c, w, h) => {
      c.fillStyle = "#612f23";
      c.fillRect(0, 0, w, h);
      c.textAlign = "center";
      label(c, "THERMAL / 01", w / 2, 70, 60, "monospace", "#fff0d4");
    },
    500,
    100,
  );
  const checked = print(printer, 0, 0, 0, 1.13, 1.43, (c, w, h) => {
    sheet(c, w, h, "Checkout Replay", "SLOW CATALOG  /  TIMEOUT TRIAL");
    label(c, "0 errors", 40, 310, 128, "Georgia");
    label(c, "24 / 24 LATE", 40, 416, 77, "monospace", "#993d22");
    label(c, "80 ms limit", 40, 501, 56);
    stripe(c, 45, 575, 650, 63);
    label(c, "CHANGE REJECTED", 40, 712, 60);
  });
  checked.geometry.dispose();
  checked.geometry = receipt.geometry;
  checked.rotation.copy(receipt.rotation);
  checked.visible = false;
  printer.userData.examine = (on) => {
    receipt.visible = !on;
    checked.visible = on;
  };
  // Ten rows of ten beads, counted from the documented Ladder sample.
  g = groups[1];
  box(g, 0, 0.11, 0, 2.52, 0.13, 1.82, wood);
  box(g, 0, 0.19, 0, 2.29, 0.05, 1.6, ink);
  for (const x of [-1.21, 1.21]) box(g, x, 0.28, 0, 0.14, 0.21, 1.85, wood);
  for (const z of [-0.86, 0.86]) box(g, 0, 0.28, z, 2.52, 0.21, 0.13, wood);
  const beadGeometry = new T.SphereGeometry(0.081, 14, 10);
  const beads = [0xd98840, 0x60a490, 0xc4cdd1].map(
    (c, i) => new T.InstancedMesh(beadGeometry, mat(c, 0.36), [14, 80, 6][i]),
  );
  const counts = [0, 0, 0],
    transform = new T.Object3D();
  for (let row = 0; row < 10; row++) {
    const z = -0.71 + row * 0.158;
    rod(g, [-1.15, 0.31, z], [1.15, 0.31, z], 0.014, brass);
    for (let col = 0; col < 10; col++) {
      const n = row * 10 + col,
        k = n < 14 ? 0 : n < 94 ? 1 : 2;
      transform.scale.set(0.91, 1.04, 1);
      transform.position.set(
        -0.94 + col * 0.185 + (col > 4 ? 0.16 : 0),
        0.31,
        z,
      );
      transform.updateMatrix();
      beads[k].setMatrixAt(counts[k]++, transform.matrix);
    }
  }
  for (const b of beads) {
    b.castShadow = true;
    g.add(b);
  }
  const majorityColor = beads[1].material.color.clone();
  g.userData.examine = (on) => {
    beads[1].material.color.copy(on ? ink.color : majorityColor);
  };
  // Proof sheets and a translucent marker stripe over the misattributed number.
  g = groups[2];
  paper(
    g,
    -0.1,
    0.045,
    -0.08,
    1.75,
    1.93,
    (c, w, h) => {
      sheet(c, w, h, "Claim C046", "HOLDOUT  /  SYSTEM OUTPUT");
      label(c, "Asian households", 38, 270, 70, "Georgia");
      label(c, "5.5%", 38, 422, 120, "Georgia", "#a2462f");
      label(c, "False approval", 38, 555, 72, "Georgia");
      lines(c, 40, 620, 665, 4);
    },
    -0.17,
  );
  paper(
    g,
    0.12,
    0.089,
    0.03,
    1.79,
    1.99,
    (c, w, h) => {
      sheet(c, w, h, "Source Margin", "PROOF COPY     /     C046");
      label(c, "Income by household", 38, 223, 44, "Georgia");
      lines(c, 40, 266, 655, 4);
      c.fillStyle = "#efb94e";
      c.fillRect(32, 368, 666, 102);
      label(c, "5.5%", 48, 448, 77, "Georgia");
      label(c, "Hispanic households", 38, 533, 39, "Georgia");
      lines(c, 40, 583, 663, 5);
    },
    0.095,
  );
  const claim = g.children[0],
    proof = g.children[1];
  g.userData.examine = (on) => {
    marker.position.x = on ? 0.84 : 0;
    claim.position.x = on ? -0.88 : -0.1;
    proof.position.x = on ? 0.91 : 0.12;
    proof.rotation.y = on ? 0.045 : 0.095;
    claim.rotation.y = on ? -0.045 : -0.17;
  };
  const marker = new T.Group();
  g.add(marker);
  rod(marker, [1.02, 0.13, -0.7], [1.34, 0.13, 0.55], 0.084, mat(0xe6a324));
  rod(marker, [1.3, 0.13, 0.4], [1.37, 0.13, 0.68], 0.09, dark);
  // A bound finance ledger with a ruled account page, a spine, and brass corners.
  g = groups[3];
  const book = new T.Group();
  book.rotation.y = -0.1;
  g.add(book);
  box(book, 0, 0.13, -0.02, 2.5, 0.16, 1.86, leather);
  for (const side of [-1, 1]) {
    box(book, side * 0.586, 0.244, -0.02, 1.13, 0.11, 1.69, cream);
    print(book, side * 0.586, 0.301, -0.02, 1.13, 1.69, (c, w, h) => {
      sheet(
        c,
        w,
        h,
        side < 0 ? "CoreLab" : "Refund",
        "GRANTS LEDGER",
        side < 0 ? "#eee2c5" : "#e9daba",
      );
      label(
        c,
        side < 0 ? "Instrument time" : "Grant account",
        35,
        230,
        49,
        "Georgia",
      );
      for (let r = 0; r < 8; r++) {
        c.fillStyle = "#a79f84";
        c.fillRect(32, 289 + r * 47, 700, 2);
      }
      c.fillRect(483, 287, 2, 340);
      label(c, side < 0 ? "RESERVE" : "RECONCILE", 34, 352, 42);
      label(c, side < 0 ? "CHARGE" : "REVERSE", 34, 493, 42);
      label(
        c,
        side < 0 ? "BOOKING" : "REFUND",
        34,
        632,
        42,
        "monospace",
        "#854332",
      );
    });
  }
  rod(book, [0, 0.28, -0.88], [0, 0.28, 0.86], 0.043, brass);
  for (const x of [-1.18, 1.18])
    for (const z of [-0.85, 0.8])
      box(book, x, 0.218, z, 0.13, 0.017, 0.1, brass);
  const entry = print(book, 0.586, 0.305, -0.02, 1.13, 1.69, (c, w, h) => {
    sheet(c, w, h, "Refund posted", "RECONCILED BOOKING");
    label(c, "REFUND", 38, 295, 96, "Georgia", "#944326");
    label(c, "Credit to the", 38, 417, 65, "Georgia");
    label(c, "final grant", 38, 493, 65, "Georgia");
    label(c, "Reservation", 38, 617, 52);
    label(c, "cancelled", 38, 680, 52);
  });
  entry.visible = false;
  g.userData.examine = (on) => {
    entry.visible = on;
  };
  // Six removable ballots in a paint-finished indexing tray.
  g = groups[4];
  box(g, 0, 0.12, 0, 2.44, 0.19, 1.75, steel);
  box(g, 0, 0.225, 0, 2.29, 0.035, 1.6, ink);
  for (const x of [-1.14, 1.14])
    for (const z of [-0.8, 0.8]) {
      cyl(g, x, 0.232, z, 0.036, 0.025, brass);
      box(g, x, 0.247, z, 0.036, 0.003, 0.006, ink);
    }
  const keys = [
    "DIRECT",
    "DIRECT",
    "DIRECT",
    "DIRECT",
    "JUDGEMENTAL",
    "NON-SEXIST",
  ];
  const swapped = [];
  keys.forEach((key, i) => {
    const x = ((i % 3) - 1) * 0.74,
      z = (Math.floor(i / 3) - 0.5) * 0.72;
    const color = i < 4 ? 0x427e70 : i === 4 ? 0xba6d36 : 0x526880;
    cyl(g, x, 0.3, z, 0.29, 0.12, brass);
    const cap = cyl(g, x, 0.415, z, 0.265, 0.17, mat(color, 0.32));
    const tag = print(
      g,
      x,
      0.503,
      z,
      0.38,
      0.18,
      (c, w, h) => {
        c.fillStyle = ["#427e70", "#ba6d36", "#526880"][
          i < 4 ? 0 : i === 4 ? 1 : 2
        ];
        c.fillRect(0, 0, w, h);
        c.textAlign = "center";
        label(c, key, w / 2, 163, i < 4 ? 120 : 74, "monospace", "#fff0cf");
      },
      660,
      240,
    );
    if (i >= 4) {
      const other = print(
        g,
        x,
        0.504,
        z,
        0.38,
        0.18,
        (c, w, h) => {
          c.fillStyle = "#427e70";
          c.fillRect(0, 0, w, h);
          c.textAlign = "center";
          label(c, "DIRECT", w / 2, 163, 120, "monospace", "#fff0cf");
        },
        660,
        240,
      );
      other.visible = false;
      swapped.push((on) => {
        cap.material.color.set(on ? 0x427e70 : color);
        tag.visible = !on;
        other.visible = on;
      });
    }
  });
  g.userData.examine = (on) => swapped.forEach((swap) => swap(on));
  // Two source slips and a brass loupe over their common incident identifier.
  g = groups[5];
  paper(
    g,
    -0.38,
    0.07,
    -0.13,
    1.44,
    1.67,
    (c, w, h) => {
      sheet(c, w, h, "Service record", "INCIDENT ARCHIVE");
      label(c, "INC-2041", 40, 275, 78);
      label(c, "Atlas outage", 40, 367, 68, "Georgia");
      label(c, "eu-west", 40, 451, 55);
      label(c, "47 minutes", 40, 546, 55);
      lines(c, 40, 624, 655, 4);
    },
    -0.22,
  );
  paper(
    g,
    0.38,
    0.115,
    0.08,
    1.4,
    1.78,
    (c, w, h) => {
      sheet(c, w, h, "Team register", "SOURCE EXCERPT");
      label(c, "Team Kestrel", 42, 254, 66, "Georgia");
      label(c, "Lead", 43, 345, 44);
      label(c, "Priya Raman", 43, 426, 62, "Georgia");
      label(c, "Owns", 42, 535, 44);
      label(c, "Atlas", 43, 624, 62, "Georgia");
    },
    0.16,
  );
  const loupe = new T.Group();
  g.add(loupe);
  const ring = mesh(
    loupe,
    new T.TorusGeometry(0.43, 0.052, 16, 56),
    brass,
    0.14,
    0.315,
    0.03,
  );
  ring.rotation.x = Math.PI / 2;
  const detail = print(loupe, 0.14, 0.3, 0.03, 0.811, 0.811, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.beginPath();
    c.arc(w / 2, h / 2, w * 0.495, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = "#e5e8d3";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    label(c, "TEAM KESTREL", w / 2, 272, 72, "monospace", "#416058");
    label(c, "Priya Raman", w / 2, 419, 100, "Georgia");
    label(c, "TEAM LEAD", w / 2, 531, 55, "monospace", "#416058");
  });
  detail.material.transparent = true;
  detail.material.alphaTest = 0.4;
  detail.castShadow = false;
  const lens = mesh(
    loupe,
    new T.CylinderGeometry(0.413, 0.413, 0.024, 48),
    new T.MeshPhysicalMaterial({
      color: 0xc1e1e3,
      transparent: true,
      opacity: 0.21,
      roughness: 0.1,
      metalness: 0.15,
      depthWrite: false,
    }),
    0.14,
    0.318,
    0.03,
  );
  lens.castShadow = false;
  rod(loupe, [0.44, 0.31, 0.32], [0.69, 0.23, 0.56], 0.065, brass);
  rod(loupe, [0.65, 0.23, 0.52], [1.18, 0.13, 1.01], 0.095, dark);
  const incident = print(loupe, 0.14, 0.301, 0.03, 0.811, 0.811, (c, w, h) => {
    c.beginPath();
    c.arc(w / 2, h / 2, w * 0.495, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = "#eee1c6";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    label(c, "INC-2041", w / 2, 268, 95, "monospace");
    label(c, "Atlas", w / 2, 457, 160, "Georgia");
    label(c, "EU-WEST", w / 2, 550, 63);
  });
  incident.material.transparent = true;
  incident.material.alphaTest = 0.4;
  incident.castShadow = false;
  incident.visible = false;
  g.userData.examine = (on) => {
    loupe.position.set(on ? -0.79 : 0, 0, on ? -0.29 : 0);
    incident.visible = on;
    detail.visible = !on;
  };
  // Seat the lowest surface of each assembly on the leather, including the paper stack.
  const clearances = [0.026, 0.053, 0.054, 0.063, 0.038, 0.078];
  groups.forEach((group, i) => {
    const assembly = new T.Group();
    assembly.add(...group.children.slice());
    assembly.position.y = -clearances[i];
    group.add(assembly);
  });
  // Each index card sits physically beneath the corresponding exhibit.
  groups.forEach((group, i) => {
    box(group, 0, -0.004, 1.21, 2.61, 0.02, 0.35, cream);
    print(
      group,
      0,
      0.007,
      1.21,
      2.61,
      0.35,
      (c, w, h) => {
        c.fillStyle = "#efe6ce";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#9c482c";
        c.fillRect(0, 0, 15, h);
        c.textAlign = "center";
        label(c, projects[i].name, w / 2, 73, 60, "Georgia");
      },
      768,
      100,
    );
  });
  return groups;
}
