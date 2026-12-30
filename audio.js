var GI = (Q) => document.getElementById(Q),
  sC = T,
  { sin: SE, cos: zi, atan2: cc, abs: oQ, min: DQ, max: $i, PI: _s } = Math,
  aE = new Set(),
  Io = new Audio(window.bundled?.["assets/pass.mp3"] || "assets/pass.mp3");
Io.loop = !0;
Io.volume = 0.26;
var Gg,
  Ao,
  wE,
  Th,
  Oh,
  zs = !0;
function Cy() {
  if (!Gg) {
    ((Gg = new AudioContext()),
      (Ao = Gg.createOscillator()),
      (Ao.type = "triangle"),
      (wE = Gg.createGain()),
      (wE.gain.value = 0),
      Ao.connect(wE).connect(Gg.destination),
      Ao.start());
    let Q = Gg.createBuffer(1, Gg.sampleRate * 3, Gg.sampleRate);
    Q.getChannelData(0).forEach((A, I, g) => (g[I] = Math.random() * 2 - 1));
    for (let A = 0; A < 2; A++) {
      let I = Gg.createBufferSource(),
        g = Gg.createBiquadFilter(),
        C = Gg.createGain();
      ((I.buffer = Q),
        (I.loop = !0),
        (g.type = "bandpass"),
        (g.frequency.value = A ? 430 : 2400),
        (C.gain.value = 0),
        I.connect(g).connect(C).connect(Gg.destination),
        I.start(),
        A ? (Oh = C) : (Th = C));
    }
  }
  zs ? (Gg.resume(), Io.play().catch(() => {})) : (Gg.suspend(), Io.pause());
}
GI("sound").onclick = () => {
  ((zs = !zs), (GI("sound").textContent = zs ? "Sound on" : "Muted"), Cy());
};
