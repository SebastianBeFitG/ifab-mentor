import React from 'react';

const LEGEA_1_HTML = `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Legea 1 - Terenul de joc (IFAB Mentor)</title>
  <style>
    :root {
      --bg: #F8F9FA;
      --card: #FFFFFF;
      --border: #E5E7EB;
      --text: #111827;
      --muted: #6B7280;
      --amber: #F59E0B;
      --amber-bright: #FBBF24;
      --amber-soft: #FEF3C7;
      --green: #16A34A;
      --green-dark: #15803D;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 16px; }
    .box { max-width: 960px; margin: 0 auto; background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 18px; }
    .badge { display: inline-block; background: var(--amber-soft); color: #92400E; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 999px; margin-bottom: 8px; }
    h2 { font-size: 20px; margin-bottom: 6px; }
    p.sub { color: var(--muted); font-size: 14px; margin-bottom: 14px; }
    .controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    button { border: 1px solid var(--border); background: #fff; color: var(--text); padding: 8px 12px; border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 13px; }
    button.primary { background: var(--amber-bright); border-color: var(--amber); color: #111827; }
    button.active { background: var(--green); border-color: var(--green-dark); color: #fff; }
    .pitch-wrap { background: var(--green); border-radius: 14px; padding: 12px; border: 2px solid var(--green-dark); }
    svg { width: 100%; height: auto; display: block; }
    .info-bar { margin-top: 12px; background: #F9FAFB; border: 1px solid var(--border); border-radius: 12px; padding: 12px; font-size: 14px; }
    @keyframes pulseRing {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 1; }
    }
    .highlight { animation: pulseRing 1.3s infinite; }
  </style>
</head>
<body>
  <div class="box">
    <span class="badge">LEGEA 1 • IFAB 2026/27</span>
    <h2>Terenul de joc — Lecție vizuală interactivă</h2>
    <p class="sub">Apasă pe zonele terenului sau folosește pașii animați pentru a reține dimensiunile cheie.</p>

    <div class="controls">
      <button class="primary" onclick="nextStep()">Pas următor</button>
      <button id="unitBtn" onclick="toggleUnit()">Unități: Metri (m)</button>
      <button onclick="resetView()">Reset</button>
    </div>

    <div class="pitch-wrap">
      <svg viewBox="0 0 600 380">
        <rect x="20" y="20" width="560" height="340" fill="#16A34A" stroke="#FFFFFF" stroke-width="3" />
        <line x1="300" y1="20" x2="300" y2="360" stroke="#FFFFFF" stroke-width="2.5" />
        <circle id="zone-center" cx="300" cy="190" r="52" fill="none" stroke="#FBBF24" stroke-width="3" style="cursor:pointer" onclick="showInfo('center')" />
        <circle cx="300" cy="190" r="4" fill="#FFFFFF" />

        <!-- Suprafața de pedeapsă stânga -->
        <rect id="zone-penalty" x="20" y="95" width="95" height="190" fill="rgba(251,191,36,0.12)" stroke="#FFFFFF" stroke-width="2.5" style="cursor:pointer" onclick="showInfo('penalty')" />
        <!-- Suprafața de poartă stânga -->
        <rect id="zone-goalarea" x="20" y="142" width="35" height="96" fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" stroke-width="2" style="cursor:pointer" onclick="showInfo('goalarea')" />
        <!-- Punctul de pedeapsă -->
        <circle cx="96" cy="190" r="3.5" fill="#FFFFFF" />

        <!-- Poarta stânga -->
        <rect id="zone-goal" x="6" y="160" width="14" height="60" fill="rgba(254,243,199,0.35)" stroke="#FBBF24" stroke-width="2.5" style="cursor:pointer" onclick="showInfo('goal')" />

        <!-- Colț -->
        <path id="zone-corner" d="M 20 28 A 8 8 0 0 0 28 20" fill="none" stroke="#FBBF24" stroke-width="3" style="cursor:pointer" onclick="showInfo('corner')" />
      </svg>
    </div>

    <div class="info-bar" id="infoBox">
      Selectează o zonă de pe teren sau apasă <strong>Pas următor</strong> pentru a explora regulile Legii 1.
    </div>
  </div>

  <script>
    let useImperial = false;
    let stepIdx = -1;
    const steps = ['goalarea', 'penalty', 'center', 'corner', 'goal'];

    const details = {
      goalarea: { m: 'Suprafața de poartă: 5,5 m de la interiorul fiecărui stâlp, adâncime 5,5 m.', yds: 'Suprafața de poartă: 6 yds de la interiorul fiecărui stâlp, adâncime 6 yds.' },
      penalty: { m: 'Suprafața de pedeapsă: 16,5 m de la stâlpi; punctul de penalty la 11 m; arcul are raza de 9,15 m.', yds: 'Suprafața de pedeapsă: 18 yds de la stâlpi; punctul de penalty la 12 yds; arcul are raza de 10 yds.' },
      center: { m: 'Cercul de centru: raza de 9,15 m în jurul punctului de la mijlocul liniei mediane.', yds: 'Cercul de centru: raza de 10 yds în jurul punctului de la mijlocul liniei mediane.' },
      corner: { m: 'Suprafața de colț: sfert de cerc cu raza de 1 m; steagul are minimum 1,5 m înălțime.', yds: 'Suprafața de colț: sfert de cerc cu raza de 1 yd; steagul are minimum 5 ft înălțime.' },
      goal: { m: 'Poarta: 7,32 m lățime între stâlpi și 2,44 m înălțime sub bara transversală; lățimea liniilor max. 12 cm.', yds: 'Poarta: 8 yds lățime între stâlpi și 8 ft înălțime sub bara transversală; lățimea liniilor max. 5 ins.' }
    };

    function showInfo(key) {
      document.querySelectorAll('svg [id^="zone-"]').forEach(el => el.classList.remove('highlight'));
      const target = document.getElementById('zone-' + key);
      if (target) target.classList.add('highlight');
      const item = details[key];
      document.getElementById('infoBox').innerHTML = item ? (useImperial ? item.yds : item.m) : '';
    }

    function nextStep() {
      stepIdx = (stepIdx + 1) % steps.length;
      showInfo(steps[stepIdx]);
    }

    function toggleUnit() {
      useImperial = !useImperial;
      document.getElementById('unitBtn').textContent = useImperial ? 'Unități: Yarzi (yds/ft)' : 'Unități: Metri (m)';
      if (stepIdx >= 0) showInfo(steps[stepIdx]);
    }

    function resetView() {
      stepIdx = -1;
      document.querySelectorAll('svg [id^="zone-"]').forEach(el => el.classList.remove('highlight'));
      document.getElementById('infoBox').innerHTML = 'Selectează o zonă de pe teren sau apasă <strong>Pas următor</strong>.';
    }
  </script>
</body>
</html>`;

export default function Legea1Module({ onBack }) {
  return (
    <div className="space-y-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
        >
          ← Înapoi la Module
        </button>
      )}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <iframe
          title="Legea 1 - Terenul de joc"
          srcDoc={LEGEA_1_HTML}
          className="h-[680px] w-full border-0"
        />
      </div>
    </div>
  );
}
