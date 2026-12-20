import React, { useRef, useEffect, useState } from "react";
const letters = {
  H: [17, 17, 31, 17, 17],
  E: [31, 16, 30, 16, 31],
  L: [16, 16, 16, 16, 31],
  O: [14, 17, 17, 17, 14],
  W: [17, 17, 21, 21, 10],
  R: [30, 17, 30, 20, 18],
  D: [30, 17, 17, 17, 30],
};
function board() {
  const blocks = [];
  ["HELLO", "WORLD"].forEach((word, line) =>
    [...word].forEach((letter, i) =>
      letters[letter].forEach((mask, row) => {
        for (let col = 0; col < 5; col++)
          if (mask & (16 >> col))
            blocks.push({
              x: 197 + (i * 6 + col) * 14,
              y: 72 + (line * 7 + row) * 14,
            });
      }),
    ),
  );
  return {
    blocks,
    broken: [],
    lives: 3,
    paddle: 400,
    x: 400,
    y: 376,
    vx: 145,
    vy: -255,
    sparks: [],
    status: "Start",
  };
}
function step(g, dt) {
  g.x += g.vx * dt;
  g.y += g.vy * dt;
  if (g.x < 6 || g.x > 794) {
    g.x = Math.max(6, Math.min(794, g.x));
    g.vx *= -1;
  }
  if (g.y < 6) {
    g.y = 6;
    g.vy = Math.abs(g.vy);
  }
  if (g.vy > 0 && g.y >= 394 && g.y < 407 && Math.abs(g.x - g.paddle) < 73) {
    g.y = 393;
    g.vx = (g.x - g.paddle) * 3.5;
    g.vy = -Math.sqrt(96000 - g.vx * g.vx);
  }
  if (g.y > 440) {
    g.lives--;
    Object.assign(g, { x: g.paddle, y: 376, vy: -255, vx: 145 });
    g.status = g.lives ? "Serve" : "Game over";
  }
  const index = g.blocks.findIndex(
    (b) => g.x > b.x - 6 && g.x < b.x + 17 && g.y > b.y - 6 && g.y < b.y + 18,
  );
  if (index >= 0) {
    const [b] = g.blocks.splice(index, 1);
    g.broken.push(b);
    if (g.x - g.vx * dt <= b.x - 6 || g.x - g.vx * dt >= b.x + 17) g.vx *= -1;
    else g.vy *= -1;
    for (let i = 0; i < 8; i++)
      g.sparks.push({
        x: g.x,
        y: g.y,
        vx: Math.cos(i) * 80,
        vy: Math.sin(i) * 80,
        life: 0.32,
      });
    if (!g.blocks.length) g.status = "You win!";
  }
}
export default function Game() {
  const canvas = useRef(),
    state = useRef(board()),
    [hud, update] = useState(state.current);
  function sync() {
    update({ ...state.current });
  }
  useEffect(() => {
    const el = canvas.current,
      c = el.getContext("2d"),
      keys = new Set();
    let frame,
      last = 0,
      dirty = true,
      visible = false,
      serveAt = 0,
      countdown = 0,
      resetDelay = 0;
    function ready() {
      countdown = 3;
      Object.assign(state.current, { status: "Countdown", seconds: 3 });
      sync();
    }
    function move(x) {
      state.current.paddle = Math.max(68, Math.min(732, x));
      dirty = true;
    }
    function key(e) {
      if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(e.code)) {
        e.preventDefault();
        keys.add(e.code);
      }
    }
    function release(e) {
      keys.delete(e.code);
    }
    function pause() {
      keys.clear();
      if (state.current.status === "Pause") {
        state.current.status = "Resume";
        sync();
      }
    }
    function pointer(e) {
      const r = el.getBoundingClientRect();
      move(((e.clientX - r.left) * 800) / r.width);
    }
    el.onkeydown = key;
    el.onkeyup = release;
    el.onpointermove = pointer;
    el.onpointerdown = pointer;
    window.addEventListener("blur", pause);
    function resume() {
      if (!visible) return;
      if (state.current.status === "Start") ready();
      if (state.current.status === "Resume") {
        state.current.status = "Pause";
        sync();
      }
    }
    window.addEventListener("focus", resume);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.35;
        if (visible) {
          if (state.current.status === "You win!") {
            state.current = board();
            dirty = true;
          }
          resume();
        } else pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    function draw(t) {
      frame = requestAnimationFrame(draw);
      const g = state.current,
        dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      if (visible && document.hasFocus()) {
        if (g.status === "Game over") {
          resetDelay += dt;
          if (resetDelay >= 1.2) {
            resetDelay = 0;
            state.current = board();
            dirty = true;
            ready();
            return;
          }
        }
        if (g.status === "Countdown") {
          countdown = Math.max(0, countdown - dt);
          const seconds = Math.ceil(countdown);
          if (seconds !== g.seconds) {
            g.seconds = seconds;
            if (!seconds) {
              g.status = "Pause";
              g.x = g.paddle;
            }
            sync();
          }
        }
      }
      if (
        visible &&
        g.status === "Serve" &&
        t >= serveAt &&
        document.hasFocus()
      ) {
        g.x = g.paddle;
        g.status = "Pause";
        sync();
      }
      if (g.status !== "Pause" && !dirty && g === previous) return;
      previous = g;
      dirty = false;
      if (g.status === "Pause") {
        if (keys.has("ArrowLeft") || keys.has("KeyA"))
          move(g.paddle - 500 * dt);
        if (keys.has("ArrowRight") || keys.has("KeyD"))
          move(g.paddle + 500 * dt);

        for (let i = 0; i < 4 && g.status === "Pause"; i++) step(g, dt / 4);
        if (g.status === "Serve") serveAt = t + 900;
        if (g.status !== "Pause") sync();
      }
      c.clearRect(0, 0, 800, 440);
      c.fillStyle = "#292929";
      for (const b of g.broken) c.fillRect(b.x, b.y, 11, 11);
      c.fillStyle = "#edece7";
      for (const b of g.blocks) c.fillRect(b.x, b.y, 11, 11);
      c.beginPath();
      c.roundRect(g.paddle - 68, 400, 136, 9, 5);
      c.fill();
      c.beginPath();
      c.arc(g.x, g.y, 6, 0, Math.PI * 2);
      c.fill();
      g.sparks = g.sparks.filter((s) => s.life > 0);
      for (const s of g.sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        c.fillRect(s.x, s.y, 3, 3);
      }
    }
    let previous;
    draw(0);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", resume);
      el.onkeydown = el.onkeyup = el.onpointermove = el.onpointerdown = null;
    };
  }, []);
  return (
    <section id="play">
      <div className="game-control">
        <div
          className="life-dots"
          role="status"
          aria-label={`${hud.lives} of 3 lives remaining`}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < hud.lives ? "lit" : ""} />
          ))}
        </div>
        {["You win!", "Game over"].includes(hud.status) && (
          <span role="status">{hud.status}</span>
        )}
      </div>
      <div className="game-board">
        <canvas
          tabIndex="0"
          ref={canvas}
          width="800"
          height="440"
          aria-label="HELLO WORLD brick breaker"
        />
        {hud.status === "Countdown" && (
          <div
            className="game-countdown"
            role="status"
            aria-label={`Game starts in ${hud.seconds}`}
          >
            {hud.seconds}
          </div>
        )}
      </div>
      <p>Move with ← → or A / D, move your mouse, or drag on the board.</p>
    </section>
  );
}
