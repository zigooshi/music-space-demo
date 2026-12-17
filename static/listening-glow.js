// Render the listening surface only while a voice gesture is active.
function createListeningGlow(panel) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  panel.prepend(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, uniforms, stream, context, analyser, frame, session = 0;
  const samples = new Float32Array(512);

  function initialize() {
    gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return;
    const candidate = gl.createProgram();
    const sources = [
      [gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, `precision mediump float;
        varying vec2 uv;
        uniform float time, level, cancel, aspect, dark;
        uniform vec2 origin;
        void main() {
          float x = uv.x;
          float offset = (x - origin.x) * aspect;
          float dome = exp(-4.8 * offset * offset);
          float drift = sin(time * 2.4 - offset * 7.);
          float crest = .034 + dome * (.13 + level * .12 + drift * .014);
          float edge = uv.y * (1. - .37 * dark) - crest - .075 * dark;
          float above = max(edge, 0.);
          float veil = exp(-above * above / (.029 + .012 * dome));
          float travel = smoothstep(-.12, .08, time * 2.3 - abs(offset));
          vec3 blue = mix(vec3(.36,.74,.98), vec3(.15,.62,.79), dark);
          vec3 violet = mix(vec3(.61,.47,.94), vec3(.33,.39,.96), dark);
          vec3 tint = mix(blue, violet, smoothstep(-.48,.48,offset));
          float shoulder = exp(-edge * edge / .0024) * dome * (1. - cancel);
          float luminance = dot(tint, vec3(.2126,.7152,.0722));
          tint = clamp(mix(vec3(luminance), tint, 1. + .18 * shoulder), 0., 1.);
          veil = mix(veil, exp(-above * above / .009), .58 * dome * (1. - cancel));
          tint = mix(tint, vec3(.99,.40,.47), cancel);
          float alpha = travel * (.62 + .38 * dome) * ((.65 + .09 * shoulder) * veil);
          alpha = min(1., alpha * (1. + .55 * dark));
          gl_FragColor = vec4(tint*alpha,alpha);
        }`]
    ];
    for (const [type, source] of sources) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(candidate, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(candidate);
    if (!gl.getProgramParameter(candidate, gl.LINK_STATUS)) { gl.deleteProgram(candidate); return; }
    program = candidate;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    uniforms = ['time','level','cancel','origin','aspect','dark'].map(name => gl.getUniformLocation(program, name));
  }

  function stop() {
    session++;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach(track => track.stop());
    context?.close().catch(() => {});
    stream = context = analyser = null;
    panel.classList.remove('has-listening-shader');
    panel.style.removeProperty('--listening-level');
  }

  let originX = .5, targetX = .5;
  function move(clientX) {
    const bounds = panel.getBoundingClientRect();
    targetX = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
  }

  async function start(clientX, clientY) {
    stop();
    const token = session;
    const bounds = panel.getBoundingClientRect();
    move(clientX);
    originX = targetX;
    panel.style.setProperty('--press-x', originX * 100 + '%');
    const y = (clientY - bounds.top) / bounds.height;
    panel.style.setProperty('--press-y', y * 100 + '%');
    if (!gl && !reduced.matches) initialize();
    const bars = panel.querySelectorAll('.listening-meter > span');
    const levels = new Float32Array(bars.length);
    const began = performance.now();
    let cancelMix = 0, previous = began;
    function render(now) {
      if (token !== session) return;
      if (originX !== targetX) {
        const delta = targetX - originX;
        const follow = -Math.expm1(-Math.max(0, now - previous) / 48);
        originX = Math.abs(delta) < .0005 ? targetX : originX + delta * follow;
        panel.style.setProperty('--press-x', originX * 100 + '%');
      }
      const t = (now-began)/1000;
      let target = Math.abs(Math.sin(t*8.3)*Math.cos(t*2.1))*.72;
      if (analyser) {
        analyser.getFloatTimeDomainData(samples);
        let energy = 0;
        for (const sample of samples) energy += sample*sample;
        target = Math.min(1, Math.max(0, Math.sqrt(energy/samples.length)-.008)*9);
      }
      let meterPeak = 0;
      bars.forEach((bar, i) => {
        const distance = Math.abs(2 * i / (bars.length - 1) - 1);
        const envelope = .45 + .55 * Math.exp(-Math.pow((distance - .38) / .32, 2));
        const ripple = .72 + .28 * Math.sin(t * 5 + distance * 3);
        const goal = Math.pow(Math.min(1, target * envelope * ripple * 1.75), .8);
        levels[i] += (goal - levels[i]) * (1 - Math.exp(-(now - previous) / (goal > levels[i] ? 45 : 170)));
        const value = reduced.matches ? .3 * (1 - distance) : levels[i];
        const height = Math.max(5, value * 11);
        bar.style.height = height + 'px';
        meterPeak = Math.max(meterPeak, (height - 5) / 6);
      });
      const cancelTarget = Number(panel.classList.contains('is-cancel'));
      const step = Math.max(0, now - previous) / 160;
      cancelMix += Math.sign(cancelTarget - cancelMix) * Math.min(step, Math.abs(cancelTarget - cancelMix));
      previous = now;
      panel.style.setProperty('--listening-level', reduced.matches ? 0 : meterPeak * (1 - cancelMix));
      if (program && !gl.isContextLost() && !reduced.matches) {
        const ratio = Math.min(devicePixelRatio,1.5);
        const w = Math.round(canvas.clientWidth*ratio), h = Math.round(canvas.clientHeight*ratio);
        if (canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
        gl.viewport(0,0,w,h);
        gl.uniform1f(uniforms[0],t*.7);
        gl.uniform1f(uniforms[1],meterPeak);
        gl.uniform1f(uniforms[2],cancelMix);
        gl.uniform2f(uniforms[3], originX, 1 - y);
        gl.uniform1f(uniforms[4], w / h);
        gl.uniform1f(uniforms[5], Number(document.documentElement.dataset.theme === 'dark'));
        gl.drawArrays(gl.TRIANGLES,0,3);
        panel.classList.add('has-listening-shader');
      } else panel.classList.remove('has-listening-shader');
      frame=requestAnimationFrame(render);
    }
    frame=requestAnimationFrame(render);
    if (reduced.matches || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const media = await navigator.mediaDevices.getUserMedia({audio:true});
      if (token !== session) { media.getTracks().forEach(track => track.stop()); return; }
      stream=media;
      context=new AudioContext();
      const meter=context.createAnalyser();
      meter.fftSize=samples.length;
      context.createMediaStreamSource(media).connect(meter);
      await context.resume();
      if (token === session) analyser=meter;
    } catch { /* Keep the simulated envelope when input is unavailable. */ }
  }
  return { start, move, stop };
}
