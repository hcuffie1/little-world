import {
  ageInDays,
  localDate,
  correctedDays,
  filterSettings,
  readProfile,
  saveProfile,
} from "./model.js";
("use strict");
const $ = (id) => document.getElementById(id),
  canvas = $("view"),
  ctx = canvas.getContext("2d"),
  base = document.createElement("canvas"),
  bctx = base.getContext("2d"),
  soft = document.createElement("canvas"),
  sctx = soft.getContext("2d");
let activeBirthDate = null,
  viewMode = "compare";
let source = "sample",
  photo = null,
  stream = null,
  facing = "environment",
  busy = false,
  raf = 0;
const video = $("video");
const filteredWrap = document.createElement("div");
filteredWrap.style.cssText = "position:absolute;inset:0;pointer-events:none";
soft.style.cssText = "width:100%;height:100%;display:block";
soft.setAttribute("aria-hidden", "true");
filteredWrap.appendChild(soft);
canvas.after(filteredWrap);
function actualAge() {
  return activeBirthDate
    ? ageInDays(activeBirthDate) / 7
    : Number($("age").value);
}
function effectiveAge() {
  try {
    return Math.max(
      0,
      $("corrected").checked
        ? correctedDays(
            actualAge() * 7,
            $("gestWeeks").value,
            $("gestDays").value,
          ) / 7
        : actualAge(),
    );
  } catch {
    return actualAge();
  }
}
function update() {
  const actual = Math.round(actualAge() * 10) / 10,
    a = effectiveAge(),
    rounded = Math.round(a * 10) / 10;
  $("ageNumber").textContent = actual;
  $("ageBadge").textContent = $("corrected").checked
    ? rounded + " weeks corrected"
    : actual + " weeks";
  $("effectiveLabel").textContent =
    "AT ABOUT " +
    rounded +
    " WEEKS" +
    ($("corrected").checked ? " CORRECTED" : "");
  $("correctionNote").textContent = $("corrected").checked
    ? "Illustration uses " +
      rounded +
      " weeks corrected age. If before the due date, the newborn illustration is shown."
    : "Turn on to subtract the time before 40 weeks of gestation.";
  const stage =
    a < 4
      ? [
          "First impressions",
          "Close moments matter.",
          "Early vision favors large shapes and strong light-dark differences. Newborns tend to see best at around 8–12 inches, though this filter cannot model distance.",
          "Very soft",
          "Emerging",
          "Hold your face close during a quiet, awake moment.",
        ]
      : a < 12
        ? [
            "Finding focus",
            "Faces invite a closer look.",
            "Focus and eye coordination are developing. Around two to three months, babies increasingly follow a moving face or object.",
            "Soft",
            "Developing",
            "Move your face slowly and give them time to follow.",
          ]
        : a < 22
          ? [
              "Reaching outward",
              "Color opens up their world.",
              "Color discrimination and visual coordination improve over these months. Nearby objects can invite looking and reaching.",
              "Improving",
              "More varied",
              "Offer one colorful, easy-to-see toy within comfortable reach.",
            ]
          : a < 36
            ? [
                "More dimension",
                "A world worth reaching for.",
                "Depth perception and hand-eye coordination develop together. Babies increasingly use sight to explore objects and familiar people.",
                "More defined",
                "Richer",
                "Let them explore a safe toy from different angles.",
              ]
            : [
                "Little discoveries",
                "So much more to discover.",
                "Vision supports finer grasping and judging distances. Visual development continues beyond the first birthday.",
                "Finer detail",
                "Well developed",
                "Offer safe objects with different shapes during supervised play.",
              ];
  [
    "stage",
    "insightTitle",
    "insightText",
    "detailText",
    "colorText",
    "activity",
  ].forEach((id, i) => ($(id).textContent = stage[i]));
  document
    .querySelectorAll("[data-age]")
    .forEach((b) => b.classList.toggle("selected", +b.dataset.age === actual));
  draw();
}
function sample(c, w, h) {
  c.fillStyle = "#d8cbb4";
  c.fillRect(0, 0, w, h);
  const sx = w / 700,
    sy = h / 500;
  c.save();
  c.scale(sx, sy);
  c.fillStyle = "#e9dfc9";
  c.fillRect(0, 0, 700, 345);
  c.fillStyle = "#b4c2b4";
  c.fillRect(55, 0, 214, 260);
  c.fillStyle = "#e5e7d7";
  c.fillRect(67, 0, 85, 245);
  c.fillRect(164, 0, 93, 245);
  c.fillStyle = "#f4eddb";
  c.fillRect(50, 0, 10, 270);
  c.fillRect(267, 0, 10, 270);
  c.fillStyle = "#b7a285";
  c.fillRect(0, 340, 700, 160);
  c.fillStyle = "#cfbea0";
  c.beginPath();
  c.ellipse(350, 422, 310, 75, 0, 0, Math.PI * 2);
  c.fill();
  // A stylized tabletop scene with a vase, leaves, wooden rings, and colorful blocks.
  c.fillStyle = "#b96643";
  c.beginPath();
  c.roundRect(455, 190, 115, 196, [40, 40, 35, 35]);
  c.fill();
  c.fillStyle = "#253f30";
  for (let i = 0; i < 6; i++) {
    const x = 500 + (i % 2 ? 1 : -1) * (25 + i * 8),
      y = 70 + i * 21;
    c.beginPath();
    c.ellipse(x, y, 17, 43, i % 2 ? 0.7 : -0.7, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "#435841";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(510, 225);
  c.lineTo(510, 70);
  c.stroke();
  c.fillStyle = "#e8ce77";
  c.fillRect(148, 300, 85, 88);
  c.fillStyle = "#ab563e";
  c.fillRect(223, 347, 80, 76);
  c.fillStyle = "#6e8f9c";
  c.fillRect(99, 379, 67, 68);
  c.fillStyle = "#ede1bc";
  c.beginPath();
  c.arc(345, 371, 61, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#c0955b";
  c.beginPath();
  c.arc(345, 371, 39, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#d4bd97";
  c.beginPath();
  c.arc(345, 371, 19, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#4a5140";
  c.font = "48px Georgia";
  c.fillText("A", 173, 358);
  c.fillStyle = "#eee5cb";
  c.font = "42px Georgia";
  c.fillText("B", 242, 397);
  c.fillStyle = "#fff9";
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.arc(114 + i * 18, 396 + j * 18, 3, 0, Math.PI * 2);
      c.fill();
    }
  c.restore();
}
function cover(img, c, w, h) {
  const iw = img.videoWidth || img.naturalWidth,
    ih = img.videoHeight || img.naturalHeight;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  c.save();
  if (source === "camera" && facing === "user") {
    c.translate(w, 0);
    c.scale(-1, 1);
  }
  c.drawImage(
    img,
    (w - iw * scale) / 2,
    (h - ih * scale) / 2,
    iw * scale,
    ih * scale,
  );
  c.restore();
}
function draw() {
  const rect = $("viewport").getBoundingClientRect(),
    w = Math.round(rect.width),
    h = Math.round(rect.height);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) {
    [canvas, base, soft].forEach((c) => {
      c.width = w;
      c.height = h;
    });
  }
  bctx.clearRect(0, 0, w, h);
  if (source === "sample") sample(bctx, w, h);
  else cover(source === "camera" ? video : photo, bctx, w, h);
  const { blur, saturation, contrast } = filterSettings(effectiveAge(), w);
  sctx.clearRect(0, 0, w, h);
  sctx.drawImage(base, 0, 0);
  soft.style.filter = `blur(${blur}px) saturate(${saturation}) contrast(${contrast})`;
  ctx.drawImage(base, 0, 0);
  filteredWrap.style.clipPath = `inset(0 0 0 ${viewMode === "baby" ? 0 : viewMode === "original" ? 100 : $("compare").value}%)`;
  $("divider").style.left = $("handle").style.left = $("compare").value + "%";
}
function loop() {
  draw();
  raf = requestAnimationFrame(loop);
}
function release() {
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}
function cameraUI(on) {
  $("flip").hidden = $("stop").hidden = !on;
  $("camera").textContent = on ? "Camera on" : "Open camera";
  $("sceneCaption").hidden = source !== "sample";
  $("sourceLabel").textContent =
    source === "camera"
      ? "Live camera · on device"
      : source === "photo"
        ? "Your photo · on device"
        : "Explore a sample scene";
}
async function startCamera() {
  if (busy) return;
  busy = true;
  $("camera").disabled = $("flip").disabled = true;
  release();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Unsupported");
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: facing },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });
    video.srcObject = stream;
    await video.play();
    source = "camera";
    cameraUI(true);
    $("status").textContent =
      "Live view. Drag to compare. Stop releases camera access.";
    loop();
  } catch (e) {
    release();
    source = photo ? "photo" : "sample";
    cameraUI(false);
    draw();
    $("status").textContent =
      e.name === "NotAllowedError"
        ? "Camera access was not granted. Allow it in your browser settings, or choose a photo."
        : "Camera unavailable here. Open this page in Safari or Chrome, or choose a photo.";
  } finally {
    busy = false;
    $("camera").disabled = $("flip").disabled = false;
  }
}
$("camera").onclick = () => {
  if (!stream) startCamera();
};
$("flip").onclick = () => {
  facing = facing === "environment" ? "user" : "environment";
  startCamera();
};
$("stop").onclick = () => {
  release();
  source = photo ? "photo" : "sample";
  cameraUI(false);
  draw();
  $("status").textContent = "Camera stopped. Drag the divider to compare.";
};
$("upload").onclick = () => $("file").click();
$("file").onchange = () => {
  const file = $("file").files[0];
  if (!file) return;
  const url = URL.createObjectURL(file),
    img = new Image();
  img.onload = () => {
    release();
    photo = img;
    source = "photo";
    cameraUI(false);
    draw();
    URL.revokeObjectURL(url);
    $("status").textContent =
      "Photo stays on this device. Drag to compare or change the age.";
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    $("status").textContent = "Could not open that image. Try a JPEG or PNG.";
  };
  img.src = url;
  $("file").value = "";
};
["corrected", "gestWeeks", "gestDays"].forEach((id) =>
  $(id).addEventListener("input", update),
);
$("age").addEventListener("input", () => {
  manualMode();
  update();
});
document.querySelectorAll("[data-age]").forEach(
  (b) =>
    (b.onclick = () => {
      manualMode();
      $("age").value = b.dataset.age;
      update();
    }),
);
$("compare").oninput = draw;
$("aboutBtn").onclick = () => $("about").showModal();
$("closeAbout").onclick = () => $("about").close();
window.addEventListener("resize", draw);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && stream) $("stop").click();
});
window.addEventListener("pagehide", release);

// A profile contains dates and settings only. No images or names are retained.
function manualMode() {
  activeBirthDate = null;
  $("profileStatus").textContent =
    "Exploring a manual age. Your saved profile is unchanged; use its date again to resume.";
}
function profileFromForm() {
  if (!$("profileForm").reportValidity()) return null;
  try {
    const p = {
      birthDate: $("birthDate").value,
      weeks: Number($("gestWeeks").value),
      days: Number($("gestDays").value),
      corrected: $("corrected").checked,
    };
    ageInDays(p.birthDate);
    correctedDays(0, p.weeks, p.days);
    return p;
  } catch (e) {
    $("profileStatus").textContent = e.message;
    return null;
  }
}
function applyProfile(p) {
  activeBirthDate = p.birthDate;
  $("birthDate").value = p.birthDate;
  $("gestWeeks").value = p.weeks;
  $("gestDays").value = p.days;
  $("corrected").checked = p.corrected;
  $("age").value = Math.min(52, ageInDays(p.birthDate) / 7);
  const actual = ageInDays(p.birthDate),
    corrected = correctedDays(actual, p.weeks, p.days);
  $("profileStatus").textContent =
    `Actual age: ${Math.floor(actual / 7)} weeks, ${actual % 7} days. ` +
    (p.corrected
      ? corrected < 0
        ? `${-corrected} days before the due date. Newborn illustration shown. `
        : `Corrected: ${Math.floor(corrected / 7)} weeks, ${corrected % 7} days. `
      : "") +
    (effectiveAge() > 52
      ? "Illustration capped at 52 weeks."
      : "Age updates when you return to this page.");
  update();
}
$("birthDate").max = localDate();
$("profileForm").onsubmit = (e) => {
  e.preventDefault();
  const p = profileFromForm();
  if (p) applyProfile(p);
};
$("saveProfile").onclick = () => {
  const p = profileFromForm();
  if (!p) return;
  applyProfile(p);
  let saved = false;
  try {
    saved = saveProfile(localStorage, p);
  } catch {}
  $("profileStatus").textContent += saved
    ? " Saved on this device."
    : " Storage unavailable; profile is active for this session only.";
};
$("forgetProfile").onclick = () => {
  let removed = true;
  try {
    localStorage.removeItem("little-world.profile.v1");
  } catch {
    removed = false;
  }
  activeBirthDate = null;
  $("birthDate").value = "";
  $("corrected").checked = false;
  $("gestWeeks").value = 40;
  $("gestDays").value = 0;
  update();
  $("profileStatus").textContent = removed
    ? "Profile removed. Using the age slider."
    : "Session cleared. Browser storage could not be accessed; clear site data to remove any previously saved profile.";
};
document.querySelectorAll("[data-mode]").forEach(
  (button) =>
    (button.onclick = () => {
      viewMode = button.dataset.mode;
      document
        .querySelectorAll("[data-mode]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      ["compare", "divider", "handle"].forEach(
        (id) => ($(id).hidden = viewMode !== "compare"),
      );
      document.querySelector(".imageLabels").hidden = viewMode !== "compare";
      draw();
    }),
);
function setExpanded(expanded) {
  document.body.classList.toggle("expanded", expanded);
  $("immersive").setAttribute("aria-pressed", String(expanded));
  $("immersive").textContent = expanded ? "Exit expanded view" : "Expand view";
  document
    .querySelectorAll("header,.intro,aside,.footnote")
    .forEach((el) => (el.inert = expanded));
  requestAnimationFrame(draw);
}
$("immersive").onclick = () =>
  setExpanded(!document.body.classList.contains("expanded"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("about").open) setExpanded(false);
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && activeBirthDate)
    applyProfile({
      birthDate: activeBirthDate,
      weeks: Number($("gestWeeks").value),
      days: Number($("gestDays").value),
      corrected: $("corrected").checked,
    });
});
let savedProfile = null;
try {
  savedProfile = readProfile(localStorage);
} catch {}
if (savedProfile) applyProfile(savedProfile);
else update();
