// All positions in the shader are CSS pixels measured from the top left.
const fragment = `
precision highp float;
uniform sampler2D letters;
uniform vec2 size;
uniform float pixelRatio, radius, centerY, titleY, progress, titleOpacity, motion;
float band(float x, float w) { return exp(-x*x/(w*w)); }
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, size.y*pixelRatio-gl_FragCoord.y)/pixelRatio;
  vec2 q = (pixel - vec2(size.x*.5,centerY))/radius;
  float a = atan(q.y,q.x);
  float t = motion;
  float ripple = sin(3.*a+t)*.017 + sin(5.*a-1.7*t)*.011 + cos(8.*a+.8*t)*.006 + sin(13.*a+t)*.003;
  float d = length(q) - ripple;
  float inside = 1.-smoothstep(.994,1.003,d);
  vec2 normal = normalize(q+vec2(.0001)) + vec2(-q.y,q.x)*(.051*cos(3.*a+t)+.055*cos(5.*a-1.7*t)-.048*sin(8.*a+.8*t));
  float folds = sin(a*4.-t)*.022+sin(a*7.+2.*t)*.013+cos(a*11.)*.006;
  float r = d + folds*smoothstep(.08,.27,1.-d);
  float z = sqrt(max(0.,1.-r*r));
  float sheen = sin(11.*z + 2.5*sin(a*3.+z*3.+t)+t);
  float glint = .5+.5*cos(5.*a+2.*sin(3.*a+t)+3.*z);
  float rim = band(d-.981,.013) + .56*band(r-.90-folds,.046);
  float trough = band(d-.953,.025) + .55*band(r-.82,.07) + .35*band(r-.68,.13);
  float shine = .15+.85*glint;
  vec3 silver = mix(vec3(.868,.894,.958),vec3(.94,.898,.965),.5+.5*sin(4.*a+8.*z+t));
  vec3 film = mix(silver,vec3(1.),.38+.14*sheen);
  film -= vec3(.14,.127,.095) * trough*(1.1-.75*shine);
  film += vec3(.26)*shine*rim + .15*band(sheen-.94,.21)*shine;
  film -= .12*(1.-glint)*band(d-.995,.005);
  film += .18*band(d-.974,.006)*glint;
  float alpha = inside*(.25+.73*smoothstep(.45,1.,d));
  float aFilm = alpha*(1.-smoothstep(.64,.795,progress));
  float bend = (12.*band(d-.945,.085)+1.8*d)*inside*smoothstep(.06,.31,progress);
  vec2 uv = (pixel + normal * bend*(size.x < 768. ? .5 : 1.) - vec2(0.,titleY-size.y*.5))/size;
  float ink = texture2D(letters,uv).a * titleOpacity;
  float wave = pixel.y-size.y*.46+size.y*.105*sin(q.x*25.+progress*25.)*exp(-q.x*q.x*4.)*(1.-smoothstep(.67,.835,progress));
  float pulse = smoothstep(.575,.68,progress)*(1.-smoothstep(.69,.835,progress));
  float line = .18 * pulse * (band(wave,1.4)+.52*band(wave+4.*sin(q.x*52.),4.));
  vec4 color = vec4(film*aFilm,aFilm);
  color = mix(color,vec4(vec3(.08,.08,.09),1.),ink);
  color = mix(color,vec4(.31,.35,.49,1.),line);
  gl_FragColor = color;
}`;

export function pearl(host: HTMLElement, title: HTMLElement) {
  const canvas = host.querySelector("canvas")!;
  const gl = canvas.getContext("webgl",{ alpha:true, antialias:false, depth:false, powerPreference:"low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const s = gl!.createShader(type)!;
    gl!.shaderSource(s,source);
    gl!.compileShader(s);
    gl!.attachShader(program,s);
    gl!.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,"attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}");
  shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {gl.deleteProgram(program);return;}
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const vertex = gl.getAttribLocation(program,"p");
  gl.enableVertexAttribArray(vertex);
  gl.vertexAttribPointer(vertex,2,gl.FLOAT,false,0,0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const loc = (name:string) => gl.getUniformLocation(program,name);
  const uniforms = ["progress","radius","centerY","titleY","titleOpacity","motion"].map(loc);
  const fallback = () => { delete host.dataset.gl; };
  canvas.addEventListener("webglcontextlost",fallback);
  let ratio = 1, degraded = false, slow = 0, last = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    ratio = Math.min(window.devicePixelRatio, degraded ? .85 : w < 768 ? 1.25 : 1.5);
    const mask = document.createElement("canvas");
    mask.width = canvas.width = Math.round(w*ratio);
    mask.height = canvas.height = Math.round(h*ratio);
    const ctx = mask.getContext("2d")!;
    const style = getComputedStyle(title);
    ctx.scale(ratio,ratio);
    ctx.font = style.fontWeight+" "+style.fontSize+" "+style.fontFamily;
    ctx.letterSpacing = style.letterSpacing;
    ctx.textAlign="center";
    const text = title.textContent!;
    const m = ctx.measureText(text);
    ctx.fillText(text,w/2,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,mask);
    gl!.viewport(0,0,canvas.width,canvas.height);
    gl!.uniform2f(loc("size"),w,h);
    gl!.uniform1f(loc("pixelRatio"),ratio);
  }
  return {
    resize,
    render(p:number,r:number,y:number,ty:number,opacity:number) {
      if (gl.isContextLost() || slow > 16) return fallback();
      const now = performance.now();
      if (now-last > 55 && now-last < 180) slow++;
      else if(now-last < 36) slow = Math.max(0,slow-1);
      last=now;
      if (slow>7 && !degraded) {degraded=true; resize();}
      const values=[p,r,y,ty,opacity,p*4.6];
      uniforms.forEach((u,i)=>gl.uniform1f(u,values[i]));
      gl.drawArrays(gl.TRIANGLES,0,3);
      host.dataset.gl="ready";
    },
    dispose() {
      fallback();
      canvas.removeEventListener("webglcontextlost",fallback);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    }
  };
}

