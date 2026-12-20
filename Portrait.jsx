import React, { useState, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Vector2 } from "three";
import photo from "./photo.jpg";
const stars = Array.from({ length: 64 }, (_, i) => ({
  left: `${((i * 419 + 23) % 997) / 9.97}%`,
  top: `${((i * 277 + 61) % 991) / 9.91}%`,
  "--brightness": 0.38 + (i % 5) * 0.095,
  "--drift-x": `${Math.cos(i * 2.39996) * (16 + (i % 23))}px`,
  "--drift-y": `${Math.sin(i * 2.39996) * (16 + (i % 23))}px`,
  "--duration": `${8 + (i % 8) * 1.4}s`,
  animationDelay: `-${i % 19}s`,
}));
function sample(img) {
  const w = innerWidth < 700 ? 225 : 370,
    h = Math.round((w * img.height) / img.width);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  // Follow the pale studio background inward from the image border.
  const background = new Uint8Array(w * h);
  const queue = [];
  function visit(x, y) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    // Keep the white collar and shirt inside the suit.
    if (y > h * 0.51 && x > w * 0.397 && x < w * 0.621) return;
    const index = y * w + x;
    if (background[index]) return;
    const offset = index * 4;
    const r = pixels[offset],
      g = pixels[offset + 1],
      b = pixels[offset + 2];
    if (Math.min(r, g, b) < 105 || Math.max(r, g, b) - Math.min(r, g, b) > 29)
      return;
    background[index] = 1;
    queue.push(index);
  }
  for (let x = 0; x < w; x++) {
    visit(x, 0);
    visit(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    visit(0, y);
    visit(w - 1, y);
  }
  for (let i = 0; i < queue.length; i++) {
    const x = queue[i] % w,
      y = Math.floor(queue[i] / w);
    visit(x - 1, y);
    visit(x + 1, y);
    visit(x, y - 1);
    visit(x, y + 1);
    visit(x - 1, y - 1);
    visit(x + 1, y - 1);
    visit(x - 1, y + 1);
    visit(x + 1, y + 1);
  }
  const positions = [],
    colors = [],
    coverage = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const index = y * w + x;
      if (background[index]) continue;
      const i = 4 * index,
        r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      const edgeNeighbors =
        (background[index - w] || 0) +
        (background[index + w] || 0) +
        (x > 0 ? background[index - 1] : 0) +
        (x + 1 < w ? background[index + 1] : 0);
      // Remove the pale fringe from pixels mixed with the studio backdrop.
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const paleEdge = edgeNeighbors > 0 && g > 135 && chroma < 36;
      const edgeOpacity = paleEdge ? 0.34 : 0.77;
      coverage.push(edgeOpacity ** edgeNeighbors);
      positions.push((x / w - 0.52) * 2, 1 - (2 * y) / h, 0);
      colors.push(r / 255, g / 255, b / 255);
    }
  const geo = new BufferGeometry();
  geo.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(positions), 3),
  );
  geo.setAttribute("shade", new BufferAttribute(new Float32Array(colors), 3));
  geo.setAttribute(
    "coverage",
    new BufferAttribute(new Float32Array(coverage), 1),
  );
  return { geo, w };
}
function Cloud({ data, controls, ready, photoRef }) {
  const shader = useRef(),
    bounds = useRef();
  useFrame(({ clock, gl, size }, dt) => {
    const u = shader.current.uniforms;
    if (!u.time.value) ready();
    u.time.value += Math.min(dt, 0.05);
    // Keep the opening field and the scroll exit on the same particle path.
    const progress = Math.min(
      1,
      Math.max(0, window.scrollY) / (size.height * 0.72),
    );
    u.scrollProgress.value = progress;
    u.cursor.value.lerp(controls.current.pointer, 1 - Math.exp(-16 * dt));
    u.force.value +=
      (controls.current.force - u.force.value) * (1 - Math.exp(-9 * dt));
    u.burst.value = clock.elapsedTime - controls.current.start;
    controls.current.now = clock.elapsedTime;
    if (bounds.current !== size) {
      bounds.current = size;
      const photo = photoRef.current;
      u.fit.value.set(
        photo.offsetWidth / size.width,
        photo.offsetHeight / size.height,
      );
      u.center.value.set(
        (2 * photo.offsetLeft + photo.offsetWidth) / size.width - 1,
        1 - (2 * photo.offsetTop + photo.offsetHeight) / size.height,
      );
      u.pixel.value = (photo.offsetWidth * gl.getPixelRatio()) / data.w;
    }
  });
  return (
    <points geometry={data.geo} frustumCulled={false}>
      <shaderMaterial
        ref={shader}
        transparent
        depthTest={false}
        uniforms={data.uniforms}
        vertexShader={`
attribute vec3 shade;
attribute float coverage;
varying float opacity;
varying vec3 tint;
uniform float time,force,burst,pixel,scrollProgress;
uniform vec2 cursor,fit,center;
float hash(vec2 p){return fract(sin(dot(p,vec2(93.71,37.12)))*43758.5453);}
void main(){
vec2 p=position.xy;
float n=hash(p),a=6.283*hash(p.yx);
vec2 dir=vec2(cos(a),sin(a));
float scatter=1.-smoothstep(.4,2.5+n*.65,time);
float bang=burst<0.?0.:sin(min(1.,burst/1.65)*3.14159)*exp(-2.8*burst)*4.;
vec2 delta=p*fit+center-cursor;
float repel=force*(1.-smoothstep(0.,.145,length(delta)));

p+=dir*(bang*(.2+1.9*n)+.00012*sin(time*2.+a));
p=p*fit+center;
p+=normalize(delta+.00001)*repel*(.022+n*.031);
vec2 origin=vec2(hash(position.xy+.23),hash(position.yx+8.6))*2.-1.;
float exitProgress=smoothstep(n*.24,.74+n*.25,scrollProgress);
float dispersion=max(scatter,exitProgress);
// Opening and scroll dispersion share the same slowly drifting destinations.
float driftTime=time*(.35+.5*n);
vec2 drift=vec2(sin(driftTime+a),cos(driftTime*.74+a*1.7));
origin+=drift*(.013+.033*n);
p=mix(p,origin,dispersion);
gl_Position=vec4(p,0.,1.);
gl_PointSize=max(1.,pixel*(1.16-.08*repel));
float gray=dot(shade,vec3(.2126,.7152,.0722));
opacity=mix(coverage,1.,dispersion);
tint=vec3(mix(gray, .26+.56*n, dispersion));
gl_PointSize=mix(gl_PointSize,max(1.,pixel*.46),dispersion);
}`}
        fragmentShader={`varying vec3 tint;varying float opacity;void main(){gl_FragColor=vec4(tint,opacity);}`}
      />
    </points>
  );
}
export default function Portrait({ still, onReady }) {
  const [data, set] = useState(null),
    [active, show] = useState(false),
    [visible, view] = useState(true);
  const controls = useRef({
      pointer: new Vector2(),
      force: 0,
      start: -10,
      now: 0,
    }),
    box = useRef(),
    photoRef = useRef();
  useEffect(() => {
    if (still || !document.createElement("canvas").getContext("webgl2")) {
      show("fallback");
      onReady(true);
      return;
    }
    let live = true;
    const observer = new IntersectionObserver(([entry]) =>
      view(entry.isIntersecting),
    );
    observer.observe(box.current);
    const img = new Image();
    img.onload = () => {
      if (!live) return;
      const d = sample(img);
      d.uniforms = {
        time: { value: 0 },
        cursor: { value: new Vector2() },
        force: { value: 0 },
        burst: { value: 10 },
        pixel: { value: 1 },
        scrollProgress: { value: 0 },
        fit: { value: new Vector2(1, 1) },
        center: { value: new Vector2() },
      };
      set(d);
    };
    img.onerror = () => {
      if (live) {
        show("fallback");
        onReady(true);
      }
    };
    img.src = photo;
    return () => {
      live = false;
      observer.disconnect();
    };
  }, []);
  function move(e) {
    const r = box.current.getBoundingClientRect();
    controls.current.pointer.set(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    );
    controls.current.force = 1;
  }
  return (
    <div
      className="portrait"
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => (controls.current.force = 0)}
      onPointerDown={(e) => {
        move(e);
        controls.current.start = controls.current.now;
      }}
      onPointerUp={() => (controls.current.force = 0)}
    >
      <div
        className={`portrait-stars${active ? " is-visible" : ""}`}
        aria-hidden="true"
      >
        {stars.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <img
        ref={photoRef}
        alt="Veeravilli Rohith"
        src={photo}
        style={{ opacity: active === "fallback" ? 1 : 0 }}
      />
      {data && (
        <Canvas
          dpr={[1, 1.6]}
          frameloop={visible ? "always" : "never"}
          gl={{ alpha: true, antialias: false }}
        >
          <Cloud
            data={data}
            controls={controls}
            photoRef={photoRef}
            ready={() => {
              show(true);
              onReady(true);
            }}
          />
        </Canvas>
      )}
    </div>
  );
}
