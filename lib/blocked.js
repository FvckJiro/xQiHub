module.exports = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BLOCKED</title>
<style>
  html,body { margin:0; height:100%; }
  body { display:grid; place-content:center; justify-items:center; text-align:center; padding:1rem; box-sizing:border-box;
    color:#fff; font:900 clamp(1.6rem,5vw,3.5rem)/1.2 Impact,system-ui,sans-serif; cursor:pointer; animation:flick 1s steps(1) infinite; }
  .clown { font-size:clamp(7rem,30vw,16rem); line-height:1.1; animation:spin 1.2s linear infinite; }
  p { margin:1rem 0 0; max-width:20ch; text-shadow:0 2px 6px #000; }
  small { font:16px system-ui; margin-top:1.5rem; }
  @keyframes spin { to { transform:rotate(360deg); } }
  @keyframes flick { 0% { background:#b00020; } 50% { background:#000; } }
  @media (prefers-reduced-motion:reduce) { body,.clown { animation:none; } body { background:#b00020; } }
</style>
<body>
<div class="clown">&#129313;</div>
<p>Nice try diddy, fuck you. Better luck next time. You have been blocked.</p>
<small id="hint">click anywhere</small>
<script>
let ctx;
function play() {
  if (ctx) return ctx.resume();
  ctx = new AudioContext();
  const notes = [523,494,466,440,415,440,466,494];
  let step = 0, next = ctx.currentTime;
  setInterval(() => {
    while (next < ctx.currentTime + 0.3) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = notes[step++ % notes.length];
      g.gain.setValueAtTime(0.12, next);
      g.gain.exponentialRampToValueAtTime(0.001, next + 0.14);
      o.connect(g).connect(ctx.destination);
      o.start(next);
      o.stop(next + 0.15);
      next += 0.16;
    }
  }, 50);
  ctx.onstatechange = () => { document.getElementById('hint').hidden = ctx.state === 'running'; };
}
play();
addEventListener('pointerdown', play);
addEventListener('keydown', play);
</script>
</html>`;
