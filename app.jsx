import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FaPython,
  FaJava,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaNodeJs,
  FaGitAlt,
  FaGithub,
  FaLinkedin,
} from "react-icons/fa";
import {
  SiMongodb,
  SiMysql,
  SiStreamlit,
  SiNumpy,
  SiPandas,
  SiScikitlearn,
  SiExpress,
  SiGooglegemini,
} from "react-icons/si";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import resume from "./resume.pdf";
import routeDashboard from "./routellm-dashboard.webp";
import ragScreenshot from "./rag-screenshot.webp";
import civicScreenshot from "./civic-screenshot.webp";
import eventsScreenshot from "./events-screenshot.webp";
import Game from "./Game";
const Portrait = React.lazy(() => import("./Portrait"));
gsap.registerPlugin(ScrollTrigger);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const email = "rohith.veeravilli@gmail.com",
  github = "https://github.com/rohith-1228",
  linkedin = "https://linkedin.com/in/rohith-veeravilli-373428315";
function External({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children} ↗
    </a>
  );
}
function Social() {
  return (
    <>
      <External href={github}>
        <FaGithub /> GitHub
      </External>
      <External href={linkedin}>
        <FaLinkedin /> LinkedIn
      </External>
    </>
  );
}
function Opening({ onFinish, onReveal }) {
  const overlay = useRef(),
    word = useRef(),
    dot = useRef(),
    finalTitle = useRef();
  useEffect(() => {
    const tiles = [...word.current.children];
    const original = "ROHITH";
    const title = "PORTFOLIO";
    const timeline = gsap.timeline({ onComplete: onFinish });
    gsap.set(tiles.slice(original.length), { display: "none" });
    const letterI = tiles[original.indexOf("I")];
    const centerOffset = () => {
      const { left, width } = letterI.getBoundingClientRect();
      return (
        dot.current.offsetLeft + dot.current.offsetWidth / 2 - left - width / 2
      );
    };
    const impactOffset = () => {
      // Align the foot of the I with the top of the resting dot.
      return (
        dot.current.offsetTop - word.current.getBoundingClientRect().bottom
      );
    };
    function pulse(at, strength) {
      timeline.to(
        overlay.current,
        { "--bounce-glow": strength, duration: 0.075 },
        at,
      );
      timeline.to(
        overlay.current,
        { "--bounce-glow": 0.12, duration: 0.25 },
        at + 0.075,
      );
    }
    const dotImpact = 0.95 / 2.75;
    const letterImpact = 1.03;
    const rebound = () => -dot.current.offsetHeight * 0.38;
    pulse(dotImpact, 0.72);
    timeline.set(overlay.current, { "--bounce-glow": 1.65 }, letterImpact);
    timeline.to(
      overlay.current,
      {
        "--bounce-glow": 0.12,
        duration: 0.48,
        ease: "power2.out",
      },
      letterImpact + 0.025,
    );
    timeline.to(
      dot.current,
      {
        keyframes: [
          { scaleX: 1.3, scaleY: 0.68, duration: 0.045 },
          { scaleX: 0.94, scaleY: 1.1, duration: 0.086 },
          { scaleX: 1, scaleY: 1, duration: 0.1 },
        ],
      },
      dotImpact - 0.022,
    );
    timeline.to(
      dot.current,
      {
        keyframes: [
          { scaleX: 1.23, scaleY: 0.77, duration: 0.045 },
          {
            y: rebound,
            scaleX: 0.98,
            scaleY: 1.03,
            duration: 0.105,
            ease: "power2.out",
          },
          { y: 0, scaleX: 1, scaleY: 1, duration: 0.12, ease: "power2.in" },
        ],
      },
      letterImpact,
    );
    timeline
      .fromTo(
        dot.current,
        { autoAlpha: 0, y: "-46vh" },
        { autoAlpha: 1, y: 0, duration: 0.95, ease: "bounce.out" },
        0,
      )
      .fromTo(
        letterI,
        { autoAlpha: 0, x: centerOffset, y: "-48vh" },
        {
          autoAlpha: 1,
          y: impactOffset,
          duration: letterImpact - 0.66,
          ease: "power2.in",
        },
        0.66,
      )
      .to(
        dot.current,
        { scale: 0, y: 15, autoAlpha: 0, duration: 0.38, ease: "power2.in" },
        2.03,
      )
      .to(letterI, { x: 0, y: 0, duration: 0.58, ease: "power3.inOut" }, 2.03);
    let landing = 0;
    timeline.call(
      () => {
        landing = Number(gsap.getProperty(letterI, "y"));
      },
      [],
      letterImpact,
    );
    timeline.to(
      letterI,
      { y: () => landing + 3, duration: 0.045 },
      letterImpact,
    );
    timeline.to(
      letterI,
      { y: () => landing + rebound(), duration: 0.105, ease: "power2.out" },
      letterImpact + 0.045,
    );
    timeline.to(
      letterI,
      { y: () => landing, duration: 0.12, ease: "power2.in" },
      letterImpact + 0.15,
    );

    tiles.slice(0, original.length).forEach((tile, index) => {
      if (tile === letterI) return;
      timeline.fromTo(
        tile,
        {
          autoAlpha: 0,
          y: index % 2 ? 52 : -60,
          rotation: index % 2 ? 26 : -28,
        },
        {
          autoAlpha: 1,
          y: 0,
          rotation: 0,
          duration: 0.58,
          ease: "back.out(1.4)",
        },
        2.15 + index * 0.22,
      );
    });
    const widthTweens = [];
    tiles.forEach((tile, index) => {
      timeline.call(
        () => {
          const isNew = index >= original.length;
          const previous = tile.textContent;
          const startWidth = isNew ? 0 : tile.getBoundingClientRect().width;
          gsap.set(tile, { display: "inline-block", width: "auto" });
          tile.textContent = title[index];
          const endWidth = tile.getBoundingClientRect().width;
          tile.textContent = isNew ? "" : previous;
          gsap.set(tile, { width: startWidth, autoAlpha: isNew ? 0 : 1 });
          widthTweens.push(
            gsap.to(tile, {
              width: endWidth,
              duration: 0.21,
              ease: "power2.inOut",
            }),
          );
        },
        [],
        4.15 + index * 0.165,
      );
      const swap = 4.23 + index * 0.165;
      timeline.to(tile, { autoAlpha: 0, duration: 0.075 }, swap - 0.075);
      timeline.call(
        () => {
          tile.textContent = title[index];
        },
        [],
        swap,
      );
      timeline.to(
        tile,
        { autoAlpha: 1, duration: 0.11, ease: "power1.out" },
        swap,
      );
    });
    // Use the same complete word on both sides of the handoff so kerning never jumps.
    timeline.set(word.current, { opacity: 0 }, 5.9);
    timeline.set(finalTitle.current, { visibility: "visible" }, 5.9);
    timeline.to(
      finalTitle.current,
      {
        y: () => {
          const target = document
            .getElementById("portfolio-title")
            .getBoundingClientRect();
          return target.top + target.height / 2 - window.innerHeight / 2;
        },
        duration: 0.74,
        ease: "power3.inOut",
      },
      5.97,
    );
    timeline.call(onReveal, [], 6.02);
    timeline.to(
      overlay.current,
      { "--curtain-opacity": 0, duration: 0.61, ease: "power2.inOut" },
      6.06,
    );
    return () => {
      timeline.kill();
      widthTweens.forEach((tween) => tween.kill());
    };
  }, [onFinish, onReveal]);
  return (
    <div className="opening" ref={overlay} aria-label="Portfolio introduction">
      <span className="opening-dot" ref={dot} aria-hidden="true" />
      <div className="opening-final" ref={finalTitle} aria-hidden="true">
        Portfolio
      </div>
      <div className="opening-word" ref={word} aria-hidden="true">
        {Array.from("ROHITH   ", (letter, index) => (
          <span key={index}>{letter}</span>
        ))}
      </div>
      <button onClick={onFinish}>Skip intro</button>
    </div>
  );
}
const navSections = [
  ["top", "Home"],
  ["about", "About"],
  ["work", "Projects"],
  ["contact", "Contact"],
];
function Navigation({ opening }) {
  const [current, setCurrent] = useState("top");
  const header = useRef();
  useEffect(() => {
    let frame;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const line = header.current.offsetHeight + window.innerHeight * 0.23;
        const active = navSections.findLast(
          ([id]) =>
            document.getElementById(id).getBoundingClientRect().top <= line,
        );
        const bottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 3;
        setCurrent(
          bottom && window.scrollY > 0 ? "contact" : active?.[0] || "top",
        );
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <header className="site-nav" ref={header} inert={opening}>
      <a className="logo" href="#top">
        Veeravilli Rohith<span>.</span>
      </a>
      <nav aria-label="Main navigation">
        {navSections.map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === id ? "location" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
const ignorePortraitReady = () => {};
function Hero({ opening }) {
  return (
    <>
      <section
        className={"hero" + (!opening ? " hero-ready" : "")}
        aria-labelledby="portfolio-title"
      >
        {!opening && (
          <React.Suspense fallback={null}>
            <Portrait still={still} onReady={ignorePortraitReady} />
          </React.Suspense>
        )}
        <div className="copy">
          <h1 id="portfolio-title">Portfolio</h1>
          <div className="hero-details">
            <p>AI &amp; Web Developer</p>
            <div className="actions">
              <a href="#work">View My Work ↓</a>
              <a href={resume} download="Veeravilli_Rohith_Resume.pdf">
                Download Resume ⇩
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
const rows = [
  {
    Python: FaPython,
    Java: FaJava,
    JavaScript: FaJs,
    HTML: FaHtml5,
    CSS: FaCss3Alt,
  },
  {
    "Node.js": FaNodeJs,
    Express: SiExpress,
    MongoDB: SiMongodb,
    MySQL: SiMysql,
    Git: FaGitAlt,
    GitHub: FaGithub,
  },
  {
    Streamlit: SiStreamlit,
    Gemini: SiGooglegemini,
    NumPy: SiNumpy,
    Pandas: SiPandas,
    "scikit-learn": SiScikitlearn,
  },
];
function About() {
  return (
    <>
      <section id="about">
        <h2>About me</h2>
        <p>
          I'm an aspiring AI/ML Engineer and Computer Science student passionate
          about building intelligent solutions that solve real-world problems.
        </p>
        <p>
          I'm currently pursuing a B.Tech in Artificial Intelligence and Machine
          Learning at SRKR Engineering College. I'm interested in connecting AI,
          Machine Learning, and Generative AI to build practical applications
          that people can use in everyday life.
        </p>
        <strong>B.Tech. 2024–2028 · 9.3 CGPA (currently)</strong>
        <p>Competency Certificates in Python, Java and SQL.</p>
      </section>
      <div className="stack" aria-label="Technical skills">
        {rows.map((row, i) => (
          <div className="track" key={i} tabIndex={0}>
            {[0, 1, 2, 3].map((n) => (
              <div key={n} aria-hidden={n > 0}>
                {Object.entries(row).map(([name, Icon]) => (
                  <b key={name}>
                    <Icon />
                    {name}
                  </b>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
const web = "HTML CSS JavaScript Node.js Express MongoDB";
const projects = [
  [
    "RouteLLM",
    "A team-built, OpenAI-compatible gateway that selects language models based on request complexity, privacy, cost, and latency. It supports response evaluation and fallback routing, with a dashboard for inspecting model health, routing decisions, and benchmark results.",
    [
      "Python",
      "FastAPI",
      "scikit-learn",
      "PostgreSQL",
      "Redis",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Docker",
      "Prometheus",
    ],
    "https://github.com/SAKETH070706/routellm-fabric.git",
    null,
    {
      src: routeDashboard,
      alt: "RouteLLM Fabric Overview with demo telemetry, routing charts, and cost metrics",
    },
  ],
  [
    "Conversational RAG PDF Assistant",
    "I built a chat interface for multiple PDFs. PyPDF extracts the text, Sentence Transformers encodes passages, and FAISS retrieves context for Gemini.",
    "Python Streamlit FAISS PyPDF Gemini",
    github + "/RAG-assistant",
    "https://rag-assistant1228.streamlit.app/",
    {
      src: ragScreenshot,
      alt: "RAG Chat Assistant with its chat interface and PDF upload sidebar",
    },
  ],
  [
    "Civic Issue Reporting",
    "I developed a prototype that lets residents report issues and track resolution. Administrators review submissions and users can earn rewards.",
    web,
    github + "/civic_issue_reporting25",
    null,
    {
      src: civicScreenshot,
      alt: "Civic Report homepage with issue reporting controls and status totals",
    },
  ],
  [
    "Inter-College Events",
    "I built a central place for students to discover events across colleges, register securely and manage their participation.",
    web,
    "https://github.com/Mallikharjuna25/full",
    "https://eventnexus-xi.vercel.app",
    {
      src: eventsScreenshot,
      alt: "EventNexus homepage with event discovery and student and coordinator links",
    },
  ],
];
function Projects() {
  return (
    <section id="work">
      <small>Projects</small>
      <h2>
        Selected work<span>.</span>
      </h2>
      {projects.map(([name, desc, tags, repo, demo, preview], i) => (
        <article key={name}>
          <div className="visual dashboard-preview">
            <img
              src={preview.src}
              alt={preview.alt}
              width="1440"
              height="980"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div>
            <small>
              0{i + 1} / {String(projects.length).padStart(2, "0")}
            </small>
            <h3>{name}</h3>
            <p>{desc}</p>
            <div className="tags">
              {(Array.isArray(tags) ? tags : tags.split(" ")).map((t) => (
                <b key={t}>{t}</b>
              ))}
            </div>
            <div className="actions">
              {repo && <External href={repo}>GitHub</External>}
              {demo && <External href={demo}>Live Demo</External>}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
function Contact() {
  const [status, set] = useState("Copy email");
  return (
    <>
      <section id="contact">
        <small>Get in touch · Visakhapatnam, India</small>
        <h2>
          Let’s Build
          <br />
          Something <span>Together.</span>
        </h2>
        <p>
          Hiring for an AI or web role, or looking for a collaborator? I’d love
          to hear about your project.
        </p>
        <div className="actions">
          <a href={"mailto:" + email}>{email}</a>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email);
                set("Copied ✓");
              } catch {
                window.prompt("Copy email", email);
              }
            }}
            aria-live="polite"
          >
            {status}
          </button>
          <Social />
        </div>
      </section>
      <footer>
        © {new Date().getFullYear()} Veeravilli Rohith{" "}
        <i>Designed with purpose. Built with curiosity.</i>
        <Social />
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
function App() {
  const [opening, setOpening] = useState(() => !still && !location.hash);
  const [revealing, setRevealing] = useState(false);
  const revealHero = React.useCallback(() => setRevealing(true), []);
  const finishOpening = React.useCallback(() => setOpening(false), []);
  useEffect(() => {
    if (still) return;
    const animations = gsap.context(() => {
      gsap.utils.toArray("h2,article,#about p,article small").forEach((el) =>
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 96%", once: true },
        }),
      );
    });
    return () => animations.revert();
  }, []);
  return (
    <div id="top">
      {opening && <Opening onFinish={finishOpening} onReveal={revealHero} />}
      <Navigation opening={opening} />
      <main inert={opening}>
        <Hero opening={opening && !revealing} />
        <About />
        <Projects />
        <Game />
        <Contact />
      </main>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
