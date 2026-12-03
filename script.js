'use strict';
const $ = id => document.getElementById(id), root = Math.sqrt(3), tau = 2 * Math.PI;
const colors = ['#c64747', '#a66e09', '#2459b5'];
let mode = 'star', running = !matchMedia('(prefers-reduced-motion: reduce)').matches, angle = 0, last = 0, model = null;
function calculate(mode, v, z, pf, sign) {
    const vp = mode === 'star' ? v / root : v, ip = vp / z, il = mode === 'star' ? ip : root * ip, s = root * v * il, phi = sign * Math.acos(pf);
    return { v, z, pf, vp, ip, il, s, p: s * pf, q: s * Math.sin(phi), phi };
}
function update() {
    const v = $('voltage').valueAsNumber, z = $('impedance').valueAsNumber, pf = +$('pf').value, f = $('freq').valueAsNumber;
    $('pfval').textContent = pf.toFixed(2);
    if (!Number.isFinite(v) || v < 0 || v > 100000 || !Number.isFinite(z) || z < .01 || z > 100000 || !Number.isFinite(f) || f < 1 || f > 400) {
        model = null;
        $('error').textContent = 'Enter voltage 0–100000 V, impedance 0.01–100000 Ω and frequency 1–400 Hz.';
        $('metrics').textContent = 'Waiting for valid inputs.';
        return;
    }
    $('error').textContent = '';
    model = { ...calculate(mode, v, z, pf, +$('load').value), f };
    const m = model;
    const values = [['Line voltage', m.v, 'V'], ['Phase voltage', m.vp, 'V'], ['Line current', m.il, 'A'], ['Phase current', m.ip, 'A'], ['Active power', m.p / 1000, 'kW'], ['Reactive power', m.q / 1000, 'kvar'], ['Apparent power', m.s / 1000, 'kVA'], ['Load angle', m.phi * 180 / Math.PI, '°']];
    $('metrics').innerHTML = values.map(([label, val, unit]) => `<div class="metric"><small>${label}</small><strong>${val.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} ${unit}</strong></div>`).join('');
    $('period').textContent = `Frequency: ${f} Hz · Period: ${(1000 / f).toFixed(2)} ms · Two cycles: ${(2000 / f).toFixed(2)} ms`;
}
function setMode(next) {
    mode = next;
    for (const id of ['star', 'delta']) {
        $(id).classList.toggle('selected', id === mode);
        $(id).setAttribute('aria-pressed', String(id === mode));
    }
    update();
}
function pauseLabel() {
    $('pause').textContent = running ? 'Ⅱ Pause' : '▶ Play';
}
$('star').onclick = () => setMode('star');
$('delta').onclick = () => setMode('delta');
$('pause').onclick = () => {
    running = !running;
    pauseLabel();
};
$('reset').onclick = () => {
    for (const [id, val] of Object.entries({ voltage: 415, impedance: 20, pf: .8, load: 1, freq: 50, speed: .6, quantity: 'phase' }))
        $(id).value = val;
    angle = 0;
    setMode('star');
};
for (const id of ['voltage', 'impedance', 'pf', 'load', 'freq'])
    $(id).addEventListener('input', update);
function canvas(id) {
    const c = $(id), w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
        c.width = Math.round(w * d);
        c.height = Math.round(h * d);
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
}
function line(ctx, x, y, X, Y, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
    ctx.setLineDash([]);
}
function text(ctx, t, x, y, color = '#607086', align = 'center') {
    ctx.fillStyle = color;
    ctx.font = '12px system-ui';
    ctx.textAlign = align;
    ctx.fillText(t, x, y);
}
function angles() {
    const isLine = $('quantity').value === 'line';
    return { va: isLine || mode === 'delta' ? Math.PI / 6 : 0, ia: (mode === 'delta' && !isLine ? Math.PI / 6 : 0) - model.phi, vl: isLine || mode === 'delta' ? ['RY', 'YB', 'BR'] : ['R', 'Y', 'B'], il: mode === 'delta' && !isLine ? ['RY', 'YB', 'BR'] : ['R', 'Y', 'B'] };
}
function arrow(ctx, cx, cy, r, a, color, dashed, label) {
    const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
    line(ctx, cx, cy, x, y, color, 2.5, dashed ? [6, 5] : []);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 10 * Math.cos(a - .4), y + 10 * Math.sin(a - .4));
    ctx.lineTo(x - 10 * Math.cos(a + .4), y + 10 * Math.sin(a + .4));
    ctx.closePath();
    ctx.fill();
    text(ctx, label, cx + (r + 15) * Math.cos(a), cy - (r + 15) * Math.sin(a) + 4, color);
}
function phasors() {
    const { ctx, w, h } = canvas('phasor'), cx = w / 2, cy = h / 2, r = Math.max(25, Math.min(w, h) / 2 - 37);
    for (const f of [.33, .66, 1]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * f, 0, tau);
        ctx.strokeStyle = '#e1e7ef';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
        const a = i * tau / 12;
        line(ctx, cx, cy, cx + r * Math.cos(a), cy - r * Math.sin(a), '#e1e7ef');
    }
    text(ctx, '0°', cx + r + 18, cy + 4);
    text(ctx, '90°', cx, cy - r - 14);
    text(ctx, '180°', cx - r - 20, cy + 4);
    text(ctx, '270°', cx, cy + r + 20);
    if (!model)
        return;
    const a = angles();
    if (model.v > 0)
        for (let i = 0; i < 3; i++) {
            const base = angle - i * tau / 3;
            arrow(ctx, cx, cy, r, base + a.va, colors[i], false, 'V' + a.vl[i]);
            arrow(ctx, cx, cy, r * .65, base + a.ia, colors[i], true, 'I' + a.il[i]);
        }
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, tau);
    ctx.fillStyle = '#172538';
    ctx.fill();
}
function waves() {
    const { ctx, w, h } = canvas('wave'), left = 38, right = w - 15, top = 18, bottom = h - 32, mid = (top + bottom) / 2, amp = (bottom - top) * .43;
    for (let i = 0; i <= 8; i++) {
        const x = left + (right - left) * i / 8;
        line(ctx, x, top, x, bottom, '#e1e7ef');
        if (i % 2 === 0)
            text(ctx, `${i * 90}°`, x, h - 12);
    }
    for (let i = -1; i <= 1; i++) {
        const y = mid - i * amp;
        line(ctx, left, y, right, y, i === 0 ? '#9aa9ba' : '#e1e7ef');
        text(ctx, String(i), left - 14, y + 4);
    }
    if (!model)
        return;
    const a = angles();
    for (let i = 0; i < 3; i++)
        for (const current of [false, true]) {
            ctx.beginPath();
            ctx.strokeStyle = colors[i];
            ctx.lineWidth = current ? 1.5 : 2;
            ctx.setLineDash(current ? [5, 5] : []);
            for (let j = 0; j <= 240; j++) {
                const x = left + (right - left) * j / 240, theta = angle + j / 240 * 2 * tau - i * tau / 3 + (current ? a.ia : a.va), y = mid - (model.v > 0 ? Math.cos(theta) : 0) * amp;
                j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        }
}
function frame(t) {
    const dt = Math.min((t - last) / 1000, .05);
    last = t;
    if (running && model)
        angle = (angle + dt * tau * (+$('speed').value) * model.f / 50) % tau;
    phasors();
    waves();
    requestAnimationFrame(frame);
}
update();
pauseLabel();
requestAnimationFrame(frame);
