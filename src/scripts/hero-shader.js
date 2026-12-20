// Liquid teal gradient. Loaded after first paint; static CSS gradient stays underneath.
export default function start() {
const canvas = document.getElementById('hero-canvas')
if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power' })
  if (gl) {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
    const fs = `precision mediump float;uniform vec2 r;uniform float t;
    float h(vec2 p){return sin(p.x)*sin(p.y);}
    void main(){
      vec2 u=gl_FragCoord.xy/r.y; float s=t*.12;
      vec2 q=u*1.6;
      q+=.6*vec2(sin(q.y*1.7+s*2.),cos(q.x*1.3-s*1.6));
      q+=.5*vec2(sin(q.y*2.3-s*1.4),cos(q.x*2.1+s*1.8));
      float v=.5+.5*(h(q*1.4+s)+h(q*2.2-s*1.3))*.5;
      vec3 a=vec3(.949,.98,.969),b=vec3(.435,.89,.737),c=vec3(.114,.62,.46),d=vec3(.03,.31,.255);
      vec3 col=mix(a,b,smoothstep(.25,.6,v)); col=mix(col,c,smoothstep(.6,.85,v)*.75); col=mix(col,d,smoothstep(.88,1.,v)*.35);
      gl_FragColor=vec4(col,.85);
    }`
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog)
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog)
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
      const ur = gl.getUniformLocation(prog, 'r'), ut = gl.getUniformLocation(prog, 't')
      const small = window.matchMedia('(max-width: 768px)').matches
      const minGap = small ? 1000 / 30 : 0
      const scale = small ? 0.2 : 0.25
      const size = () => { canvas.width = Math.max(2, canvas.clientWidth * scale); canvas.height = Math.max(2, canvas.clientHeight * scale); gl.viewport(0, 0, canvas.width, canvas.height) }
      size(); new ResizeObserver(size).observe(canvas)
      let visible = true, last = 0, raf = 0
      const draw = (now) => {
        raf = 0
        if (!visible || document.hidden) return
        if (now - last >= minGap) { last = now; gl.uniform2f(ur, canvas.width, canvas.height); gl.uniform1f(ut, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3) }
        raf = requestAnimationFrame(draw)
      }
      const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw) }
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick() }).observe(canvas)
      document.addEventListener('visibilitychange', kick)
      kick(); canvas.classList.add('on')
    }
  }
}
}
