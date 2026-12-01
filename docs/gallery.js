import { projects, inspections } from "./projects.js";
const node = (id) => document.getElementById(id);
let desk,
  selected = -1,
  examined = false;
function show(id) {
  const p = projects[id];
  selected = id;
  examined = false;
  node("category").textContent = p ? p.category : "";
  node("name").textContent = p ? p.name : "Projects";
  node("lead").textContent = p
    ? p.case
    : "Select an object on the desk or a project from the index.";
  node("note").textContent = p ? p.detail : "";
  node("poster").alt = p
    ? p.object + " for " + p.name
    : "A wood desk with six project objects, arranged in two rows.";
  node("poster").src = p ? "stills/" + p.slug + ".webp" : "overview.webp";
  node("drag").hidden = !p;
  node("wide").hidden = !p;
  node("actions").hidden = !p;
  if (p) {
    node("inspect").textContent = inspections[id][0];
    node("inspect").setAttribute("aria-pressed", "false");
    node("repo").href = "https://github.com/chandrumunisamy/" + p.slug;
    node("demo").href =
      "https://chandrumunisamy.github.io/" +
      p.slug +
      "/" +
      (id === 4 ? "#panel" : "");
    node("demo").textContent = p.action + " ↗";
  }
  [...node("index").children].forEach((button, i) =>
    button.setAttribute("aria-pressed", String(i === id)),
  );
  desk?.focus(id);
}
function choose(id) {
  if (selected === id) return;
  location.hash = id < 0 ? "desk" : projects[id].slug;
}
projects.forEach((p, i) => {
  const button = document.createElement("button");
  button.textContent = p.name;
  button.onclick = () => choose(i);
  node("index").append(button);
});
function readHash() {
  const slug = location.hash.slice(1);
  show(projects.findIndex((p) => p.slug === slug || p.legacySlug === slug));
}
window.addEventListener("hashchange", readHash);
node("wide").onclick = () => choose(-1);
node("inspect").onclick = () => {
  if (selected < 0) return;
  examined = !examined;
  node("inspect").textContent = examined
    ? "Restore the object"
    : inspections[selected][0];
  node("inspect").setAttribute("aria-pressed", String(examined));
  node("note").textContent = examined
    ? inspections[selected][1]
    : projects[selected].detail;
  node("poster").src =
    "stills/" + projects[selected].slug + (examined ? "-detail" : "") + ".webp";
  desk?.examine(examined);
};
readHash();
import("./desk.js?v=4")
  .then(async ({ mountDesk }) => {
    await document.fonts.load('650 16px "Zalando Expanded"').catch(() => {});
    desk = mountDesk(choose);
    desk.focus(selected);
    desk.examine(examined);
  })
  .catch(() => {
    node("poster").classList.add("fallback");
  });
