{
const $ = id => document.getElementById(id);
const svg = (tag, attrs, text) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (text) el.textContent = text;
  return el;
};

// Floor plan comparison: the handle moves the edge between the drawing and the model's answer.
$("wipe").addEventListener("input", e => {
  const x = +e.target.value, w = $("cmp").clientWidth;
  // The handle is 44px wide, so its centre travels from 22px to w - 22px.
  $("cmp").style.setProperty("--x", `${22 + x / 100 * (w - 44)}px`);
});
$("wipe").dispatchEvent(new Event("input"));
addEventListener("resize", () => $("wipe").dispatchEvent(new Event("input")));

// Videos: play when visible, unless the visitor paused them or prefers less motion.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
for (const button of document.querySelectorAll(".pause")) {
  const video = $(button.dataset.for);
  let stopped = calm;
  const label = () => { button.textContent = video.paused ? "Play" : "Pause"; };
  video.addEventListener("play", label);
  video.addEventListener("pause", label);
  button.addEventListener("click", () => {
    stopped = !video.paused;
    stopped ? video.pause() : video.play().catch(() => {});
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) video.pause();
    else if (!stopped) video.play().catch(() => {});
  }, { threshold: 0.2 }).observe(video);
}

// Lane offset per frame, as a percentage of lane width. Negative means left of centre.
const OFFSET = [-4.5,-4.2,-4.0,-3.6,-3.8,-3.9,-4.0,-4.0,-3.9,-4.1,-4.4,-4.3,-4.3,-4.4,-4.9,-4.3,-4.3,-4.3,-4.4,-4.1,-3.9,-3.2,-3.2,-3.4,-3.2,-3.2,-3.1,-2.8,-2.9,-2.9,-2.6,-2.7,-2.6,-2.6,-2.9,-3.0,-3.3,-3.0,-2.7,-2.6,-2.7,-2.5,-2.5,-2.1,-2.0,-2.2,-2.6,-2.9,-3.2,-3.1,-3.1,-3.1,-3.1,-3.2,-2.9,-3.1,-3.4,-3.5,-3.3,-3.2,-3.1,-3.4,-3.0,-3.4,-4.1,-4.2,-4.1,-4.2,-4.3,-4.7,-4.8,-5.1,-5.5,-5.6,-5.9,-6.0,-6.4,-6.7,-6.9,-7.2,-7.2,-7.1,-7.1,-7.3,-7.0,-7.2,-7.4,-7.6,-6.5,-5.7,-5.5,-5.5,-5.5,-4.6,-4.4,-5.9,-5.4,-6.2,-7.4,-7.6,-7.8,-8.4,-8.4,-8.2,-7.4,-7.3,-7.5,-6.7,-8.8,-7.1,-6.5,-5.6,-5.9,-5.7,-5.5,-6.1,-6.9,-6.3,-6.1,-5.4,-5.2,-4.9,-4.8,-4.4,-5.0,-5.0,-2.7,-2.2,-2.1,-1.9,-2.1,-2.0,-2.2,-1.0,-1.5,-1.6,-1.2,-1.5,-0.9,-0.1,0.2,-1.5,-2.5,-1.8,-1.2,-1.2,-0.1,-0.3,-0.1,0.3,0.2,0.5,1.0,1.4,1.4,1.2,1.6,1.9,2.1,2.5,2.2,2.1,1.9,1.9,1.4,1.0,1.0,0.6,0.4,-0.0,0.0,-0.3,-0.5,-1.0,-1.4,-1.6,-1.9,-2.1,-2.3,-2.4,-2.8,-3.0,-3.3,-3.1,-3.5,-3.5,-3.4,-3.6,-3.8,-4.1,-4.5,-4.3,-4.6,-4.6,-4.9,-5.0,-4.9,-5.0,-5.1,-5.5,-5.8,-6.1,-6.1,-6.2,-5.7,-5.7,-5.6,-5.8,-5.9,-6.4,-6.6,-6.8,-7.0,-7.1,-7.3,-7.7,-8.2,-8.0,-8.0,-8.0,-7.5,-7.4,-7.4,-7.4,-7.6,-7.4,-7.3,-7.0,-7.1,-6.8,-7.0,-6.9,-6.9,-7.0,-6.9,-7.0,-7.0,-7.1,-7.2,-6.8,-6.8,-6.5,-6.2,-5.5,-5.4,-4.9,-5.1,-5.4,-5.5,-5.7,-5.7];
const trace = $("trace"), road = $("road");
let dot, place;
const drawTrace = () => {
  const w = trace.clientWidth, h = trace.clientHeight, right = w - 64;
  place = i => [i / (OFFSET.length - 1) * right, h / 2 - OFFSET[i] / 10 * (h / 2 - 6)];
  trace.replaceChildren(
    svg("path", { d: `M0 ${h / 2}H${right}`, stroke: "#8b9098", "stroke-width": 1.5, "stroke-dasharray": "8 8" }),
    svg("polyline", { points: OFFSET.map((_, i) => place(i).join()).join(" "), fill: "none", stroke: "#ffc81f", "stroke-width": 2.5, "stroke-linejoin": "round" }),
    ...[["right", 14], ["centre", h / 2 + 5], ["left", h - 4]].map(([t, y]) => svg("text", { x: w, y, "text-anchor": "end", fill: "#fff", "font-size": 14 }, t)),
    dot = svg("circle", { r: 6, fill: "#fff", stroke: "#141414", "stroke-width": 2 }));
  move();
};
const move = () => {
  const i = Math.min(OFFSET.length - 1, Math.floor(road.currentTime * 25));
  const [x, y] = place(i);
  dot.setAttribute("cx", x);
  dot.setAttribute("cy", y);
};
const tick = () => { move(); if (!road.paused) requestAnimationFrame(tick); };
road.addEventListener("play", tick);
road.addEventListener("seeked", move);
const traceSize = new ResizeObserver(drawTrace);
traceSize.observe(trace);

// Decode speed per run, from raw/logs/fc_cond1050_results.txt in pi-llm-memory-study.
const RUNS = [3.8864,3.9655,3.8682,3.8151,3.776,3.6562,2.3475,2.4034,1.9405,2.3487,3.1199,3.0787,3.1252,3.2303,3.1824,2.1444,2.7052,2.4574];
const mean = a => a.reduce((x, y) => x + y) / a.length;
const chart = $("runs"), tip = $("tip");
$("rows").innerHTML = RUNS.map((v, i) => `<tr><td>${i + 1}</td><td>${v.toFixed(2)}</td></tr>`).join("");
const drawRuns = () => {
  const w = chart.clientWidth, h = chart.clientHeight, left = 26, base = h - 28;
  const step = (w - left) / RUNS.length, x = i => left + step * (i + .5), y = v => base - v / 4.6 * (base - 8);
  const out = [];
  for (const v of [0, 1, 2, 3, 4]) out.push(svg("path", { d: `M${left} ${y(v)}H${w}`, stroke: "#454a51" }), svg("text", { x: 0, y: y(v) + 5 }, String(v)));
  for (const i of [0, 5, 11, 17]) out.push(svg("text", { x: x(i), y: h - 4, "text-anchor": "middle" }, String(i + 1)));
  for (const [a, b, color] of [[0, 6, "#ffc81f"], [6, 18, "#ff6a5f"]]) {
    const m = mean(RUNS.slice(a, b));
    out.push(svg("path", { d: `M${x(a) - step / 2} ${y(m)}H${x(b - 1) + step / 2}`, stroke: color, "stroke-width": 2, "stroke-dasharray": "6 5" }));
    out.push(svg("text", { class: "k", x: a ? w : x(0) - step / 2 + 2, y: y(a ? 3.62 : 4.28), "text-anchor": a ? "end" : "start" }, `${a ? "Runs 7 to 18" : "Runs 1 to 6"}: ${m.toFixed(2)}`));
  }
  RUNS.forEach((v, i) => {
    out.push(svg("circle", { cx: x(i), cy: y(v), r: 6, fill: i < 6 ? "#ffc81f" : "#ff6a5f", stroke: "#202327", "stroke-width": 2 }));
    const hit = svg("rect", { x: x(i) - step / 2, y: 0, width: step, height: base, fill: "transparent" });
    const say = () => { tip.textContent = `Run ${i + 1}: ${v.toFixed(2)} tokens per second`; };
    hit.addEventListener("pointerenter", say);
    hit.addEventListener("click", say);
    out.push(hit);
  });
  chart.replaceChildren(...out);
};
const runsSize = new ResizeObserver(drawRuns);
runsSize.observe(chart);
}
