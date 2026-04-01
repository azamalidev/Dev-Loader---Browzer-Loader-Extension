const loaderType = document.getElementById("loaderType");
const colorPicker = document.getElementById("colorPicker");
const speedControl = document.getElementById("speedControl");
const preview = document.getElementById("preview");
const imageUpload = document.getElementById("imageUpload");
const imageGroup = document.getElementById("imageGroup");
const animationGroup = document.getElementById("animationGroup");
const framework = document.getElementById("framework");
const codeOutput = document.getElementById("codeOutput");
const colorValue = document.getElementById("colorValue");
const speedValue = document.getElementById("speedValue");

let customImageData = null;
let selectedAnimation = "spin";

loaderType.addEventListener("change", () => {
  if (loaderType.value === "custom") {
    imageGroup.style.display = "flex";
    animationGroup.style.display = "flex";
  } else {
    imageGroup.style.display = "none";
    animationGroup.style.display = "none";
  }
  renderPreview();
});

// Update animation selection for custom images
document.querySelectorAll('input[name="customAnimation"]').forEach(radio => {
  radio.addEventListener("change", (e) => {
    selectedAnimation = e.target.value;
    renderPreview();
  });
});

// Update color display
colorPicker.addEventListener("input", (e) => {
  colorValue.textContent = e.target.value.toUpperCase();
  renderPreview();
});

// Update speed display
speedControl.addEventListener("input", (e) => {
  speedValue.textContent = e.target.value + "s";
  renderPreview();
});

imageUpload.addEventListener("change", (e) => {
  const reader = new FileReader();
  reader.onload = function(event) {
    customImageData = event.target.result;
    renderPreview();
  };
  if (e.target.files[0]) {
    reader.readAsDataURL(e.target.files[0]);
  }
});

document.getElementById("inject").addEventListener("click", async () => {
  // ask for the active tab and execute content script
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: injectLoader,
    args: [{
      type: loaderType.value,
      color: colorPicker.value,
      speed: speedControl.value + "s",
      image: customImageData,
      animation: selectedAnimation
    }]
  });
});

document.getElementById("remove").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: removeLoader
  });
});

document.getElementById("generate").addEventListener("click", () => {
  const code = generateCode({
    type: loaderType.value,
    color: colorPicker.value,
    speed: speedControl.value + "s",
    image: customImageData,
    framework: framework.value,
    animation: selectedAnimation
  });
  codeOutput.value = code;
});

document.getElementById("copyCode").addEventListener("click", () => {
  navigator.clipboard.writeText(codeOutput.value);
  alert("Copied!");
});

renderPreview();

/* helper functions executed inside popup */

function renderPreview() {
  preview.innerHTML = "";
  const color = colorPicker.value;
  const speed = speedControl.value + "s";

  let element = document.createElement("div");

  switch (loaderType.value) {
    case "spinner":
      element.style.border = "6px solid #ccc";
      element.style.borderTop = `6px solid ${color}`;
      element.style.borderRadius = "50%";
      element.style.width = "50px";
      element.style.height = "50px";
      element.style.animation = `spin ${speed} linear infinite`;
      break;
    case "dots":
      element = document.createElement("div");
      element.style.display = "flex";
      element.style.gap = "5px";
      for (let i = 0; i < 3; i++) {
        const dot = document.createElement("div");
        dot.style.width = "12px";
        dot.style.height = "12px";
        dot.style.borderRadius = "50%";
        dot.style.background = color;
        dot.style.animation = `pulse ${speed} ease-in-out infinite`;
        dot.style.animationDelay = `${i * 0.2}s`;
        element.appendChild(dot);
      }
      break;
    case "pulse":
      element.style.width = "50px";
      element.style.height = "50px";
      element.style.background = color;
      element.style.borderRadius = "50%";
      element.style.animation = `pulse ${speed} ease-in-out infinite`;
      break;
    case "bars":
      element = document.createElement("div");
      element.style.display = "flex";
      element.style.gap = "4px";
      for (let i = 0; i < 4; i++) {
        const bar = document.createElement("div");
        bar.style.width = "6px";
        bar.style.height = "20px";
        bar.style.background = color;
        bar.style.animation = `bars ${speed} ease-in-out infinite`;
        bar.style.animationDelay = `${i * 0.15}s`;
        element.appendChild(bar);
      }
      break;
    case "ring":
      element.style.border = `4px solid ${color}`;
      element.style.borderBottomColor = "transparent";
      element.style.borderRadius = "50%";
      element.style.width = "40px";
      element.style.height = "40px";
      element.style.animation = `spin ${speed} linear infinite`;
      break;
    case "custom":
      if (customImageData) {
        element = document.createElement("img");
        element.src = customImageData;
        element.style.width = "60px";
        element.style.height = "60px";
        element.style.objectFit = "contain";
        element.style.animation = `${selectedAnimation} ${speed} ease-in-out infinite`;
      }
      break;
  }

  preview.appendChild(element);
}

function generateCode({ type, color, speed, image, framework, animation }) {
  // very simple generator that outputs string based on framework
  const css = `
/* loader styles */
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
@keyframes pulse { 0%{transform:scale(1);}50%{transform:scale(1.3);}100%{transform:scale(1);} }
@keyframes bars { 0%{transform:scaleY(0.5);}50%{transform:scaleY(1);}100%{transform:scaleY(0.5);} }
@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
`;
  let html = "";

  switch (type) {
    case "spinner":
      html = `<div class=\"dev-loader spinner\"></div>`;
      break;
    case "dots":
      html = `<div class=\"dev-loader dots\"></div>`;
      break;
    case "pulse":
      html = `<div class=\"dev-loader pulse\"></div>`;
      break;
    case "bars":
      html = `<div class=\"dev-loader bars\"></div>`;
      break;
    case "ring":
      html = `<div class=\"dev-loader ring\"></div>`;
      break;
    case "custom":
      html = image
        ? `<img class=\"dev-loader custom\" src=\"${image}\" style=\"animation: ${animation} ${speed} ease-in-out infinite;\" />`
        : "<!-- upload an image first -->";
      break;
  }

  if (framework === "html") {
    return `<!-- HTML -->\n${html}\n<style>${css}</style>`;
  } else if (framework === "react" || framework === "next") {
    // React/Next.js component example
    return `import React from 'react';\n\nexport default function Loader() {\n  return (\n    <>\n      ${html}\n      <style jsx global>{` + "`" + `${css}` + "`" + `}</style>\n    </>\n  );\n}`;
  }
  return html;
}

/* functions that will be executed inside the target page */
function injectLoader(options) {
  const { type, color, speed, image } = options;
  if (document.getElementById('dev-loader-extension-root')) return;

  const container = document.createElement('div');
  container.id = 'dev-loader-extension-root';
  container.style.position = 'fixed';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '100vw';
  container.style.height = '100vh';
  container.style.display = 'flex';
  container.style.justifyContent = 'center';
  container.style.alignItems = 'center';
  container.style.background = 'rgba(0,0,0,0.5)';
  container.style.zIndex = '2147483647';

  let el;
  switch (type) {
    case 'spinner':
      el = document.createElement('div');
      el.style.border = '6px solid #ccc';
      el.style.borderTop = '6px solid ' + color;
      el.style.borderRadius = '50%';
      el.style.width = '50px';
      el.style.height = '50px';
      break;
    case 'dots':
      el = document.createElement('div');
      el.style.display = 'flex';
      el.style.gap = '5px';
      for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.style.width = '12px';
        dot.style.height = '12px';
        dot.style.borderRadius = '50%';
        dot.style.background = color;
        dot.style.animation = 'pulse ' + speed + ' ease-in-out infinite';
        dot.style.animationDelay = i * 0.2 + 's';
        el.appendChild(dot);
      }
      break;
    case 'pulse':
      el = document.createElement('div');
      el.style.width = '50px';
      el.style.height = '50px';
      el.style.background = color;
      el.style.borderRadius = '50%';
      el.style.animation = 'pulse ' + speed + ' ease-in-out infinite';
      break;
    case 'bars':
      el = document.createElement('div');
      el.style.display = 'flex';
      el.style.gap = '4px';
      for (let i = 0; i < 4; i++) {
        const bar = document.createElement('div');
        bar.style.width = '6px';
        bar.style.height = '20px';
        bar.style.background = color;
        bar.style.animation = 'bars ' + speed + ' ease-in-out infinite';
        bar.style.animationDelay = i * 0.15 + 's';
        el.appendChild(bar);
      }
      break;
    case 'ring':
      el = document.createElement('div');
      el.style.border = '4px solid ' + color;
      el.style.borderBottomColor = 'transparent';
      el.style.borderRadius = '50%';
      el.style.width = '40px';
      el.style.height = '40px';
      el.style.animation = 'spin ' + speed + ' linear infinite';
      break;
    case 'custom':
      if (image) {
        el = document.createElement('img');
        el.src = image;
        el.style.width = '60px';
        el.style.height = '60px';
        el.style.objectFit = 'contain';
        el.style.animation = options.animation + ' ' + speed + ' ease-in-out infinite';
      } else {
        el = document.createElement('div');
        el.textContent = 'No image provided';
        el.style.color = color;
      }
      break;
    default:
      el = document.createElement('div');
  }

  // ensure animation property exists if not set above
  if (!el.style.animation) {
    el.style.animation = 'spin ' + speed + ' linear infinite';
  }

  container.appendChild(el);

  if (!document.getElementById('dev-loader-extension-style')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'dev-loader-extension-style';
    styleEl.textContent = `@keyframes spin{to{transform:rotate(360deg);}}\n@keyframes pulse{0%{transform:scale(1);}50%{transform:scale(1.5);}100%{transform:scale(1);}}\n@keyframes bars{0%{transform:scaleY(1);}50%{transform:scaleY(0.5);}100%{transform:scaleY(1);}}`;
    document.head.appendChild(styleEl);
  }

  document.body.appendChild(container);
}

function removeLoader() {
  const container = document.getElementById('dev-loader-extension-root');
  if (container) container.remove();
  const style = document.getElementById('dev-loader-extension-style');
  if (style) style.remove();
}