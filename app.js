import {
  oklabToOklch,
  parseAnyColor,
  rgbToOklab,
  toHex,
  toOklchString,
  toRgbString,
} from "./color.js";

const inputEl = document.getElementById("input");
const swatchEl = document.getElementById("swatch");
const hexEl = document.getElementById("hex");
const rgbEl = document.getElementById("rgb");
const oklchEl = document.getElementById("oklch");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");
const pickerEl = document.getElementById("picker");
const btnClear = document.getElementById("btn-clear");

function run() {
  errorEl.hidden = true;
  const rgb = parseAnyColor(inputEl.value);
  if (!rgb) {
    if (!inputEl.value.trim()) {
      statusEl.textContent = "待命";
      statusEl.dataset.tone = "";
      swatchEl.style.background = "transparent";
      hexEl.value = rgbEl.value = oklchEl.value = "";
      return;
    }
    statusEl.textContent = "無法解析";
    statusEl.dataset.tone = "bad";
    errorEl.hidden = false;
    errorEl.textContent = "支援 #hex、rgb(…)／rgba(…)、oklch(…)。";
    return;
  }
  statusEl.textContent = "就緒";
  statusEl.dataset.tone = "ok";
  const hex = toHex(rgb);
  const oklch = oklabToOklch(rgbToOklab(rgb));
  swatchEl.style.background = hex;
  hexEl.value = hex;
  rgbEl.value = toRgbString(rgb);
  oklchEl.value = toOklchString(oklch);
  pickerEl.value = hex;
}

inputEl.addEventListener("input", run);
pickerEl.addEventListener("input", () => {
  inputEl.value = pickerEl.value;
  run();
});
btnClear.addEventListener("click", () => {
  inputEl.value = "";
  run();
});

for (const id of ["hex", "rgb", "oklch"]) {
  document.getElementById(`copy-${id}`).addEventListener("click", async () => {
    const el = document.getElementById(id);
    try {
      await navigator.clipboard.writeText(el.value);
    } catch {
      /* ignore */
    }
  });
}

inputEl.value = "#0f766e";
run();
