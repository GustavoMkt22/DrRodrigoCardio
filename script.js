/* ===== ECG animado (complexos P-QRS-T) ===== */
const ecg = document.getElementById("ecg");
const ctx = ecg.getContext("2d");

function resizeCanvas() {
  ecg.width = innerWidth;
  ecg.height = 120;
}
resizeCanvas();
addEventListener("resize", resizeCanvas);

let shift = 0;

function wave(x) {
  const mid = ecg.height / 2;
  let y = mid;
  const t = (x + shift) % 420;

  // Onda P
  if (t > 30 && t < 50)
    y -= 10 * (1 - Math.abs((t - 40) / 10));
  // Segmento PR
  if (t > 110 && t < 118)
    y += 16 * (1 - Math.abs((t - 114) / 4));
  // Complexo QRS
  if (t >= 118 && t <= 128)
    y -= t === 123 ? 65 : 45 * (1 - Math.abs((t - 123) / 5));
  // Onda S
  if (t > 128 && t < 138)
    y -= 20 * (1 - Math.abs((t - 133) / 5)) * -1;
  // Onda T
  if (t > 200 && t < 250)
    y -= 18 * Math.sin(((t - 200) / 50) * Math.PI);

  return y;
}

(function drawECG() {
  ctx.clearRect(0, 0, ecg.width, ecg.height);

  // Grade suave dourada
  ctx.strokeStyle = "rgba(201,164,92,.15)";
  ctx.lineWidth = 1;
  for (let x = 0; x < ecg.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ecg.height);
    ctx.stroke();
  }
  for (let y = 0; y < ecg.height; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ecg.width, y);
    ctx.stroke();
  }

  // Traçado do ECG
  ctx.beginPath();
  ctx.moveTo(0, ecg.height / 2);
  for (let x = 0; x < ecg.width; x++) ctx.lineTo(x, wave(x));
  ctx.strokeStyle = "#C4343D";
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(196,52,61,.35)";
  ctx.shadowBlur = 6;
  ctx.stroke();
  ctx.shadowBlur = 0;

  shift += 2;
  requestAnimationFrame(drawECG);
})();

/* ===== Reveal (efeito ao rolar) ===== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting)
        entry.target.classList.add("show");
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".fade").forEach((el) =>
  revealObserver.observe(el)
);

/* ===== FAQ Toggle ===== */
document.querySelectorAll(".faq-q").forEach((q) =>
  q.addEventListener("click", () =>
    q.parentElement.classList.toggle("active")
  )
);

/* ===== Contadores animados ===== */
let started = false;
const stats = document.querySelectorAll(".stat");
const sobre = document.getElementById("sobre");

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !started) {
        started = true;
        stats.forEach((s) => {
          const target = +s.dataset.target;
          let count = 0;
          const step = Math.max(1, Math.floor(target / 120));
          const interval = setInterval(() => {
            count += step;
            s.textContent = count;
            if (count >= target) {
              s.textContent = target;
              clearInterval(interval);
            }
          }, 20);
        });
      }
    });
  },
  { threshold: 0.4 }
);

counterObserver.observe(sobre);
