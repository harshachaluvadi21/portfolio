import { useRef } from "react";
import { scrollTo } from "../hooks";
import avatar3d from "../assets/harsha_3d_avatar.png";
import Hero3DCanvas from "./Hero3DCanvas";

export default function Hero() {
  const heroRef = useRef(null);
  const portraitRef = useRef(null);

  return (
    <section id="hero" ref={heroRef} className="hero">
      <div className="hero-bg-glow g1" />
      <div className="hero-bg-glow g2" />
      <Hero3DCanvas heroRef={heroRef} portraitRef={portraitRef} />

      <div className="hero-left">
        <div className="hero-badge">
          <span className="badge-dot" />
          Open to SDE Internship &amp; Full-time Roles
        </div>
        <p className="hero-greeting">
          Hi, I'm <strong>Sai Harsha Chaluvadi</strong> 👋
        </p>
        <h1 className="hero-title">
          AI &amp;<br />
          <span className="hl">FULL-STACK</span><br />
          DEVELOPER
        </h1>
        <p className="hero-sub">
          UG CSE '27 @ Anurag University · President, Android Club · Building AI-powered apps with LangGraph, FastAPI &amp; Next.js
        </p>
        <div className="hero-cta">
          <button className="btn-primary" onClick={() => scrollTo("projects")}>
            View Projects →
          </button>
          <a className="btn-outline" href="mailto:harshachaluvadi21@gmail.com">
            Get in Touch
          </a>
        </div>
      </div>

      <div className="hero-right">
        <div className="hero-photo-scene">
          <div className="hero-glow-base" />
          <div className="hero-photo-wrap" ref={portraitRef}>
            <img
              src={avatar3d}
              alt="Sai Harsha Chaluvadi"
              className="hero-photo"
            />
          </div>
          {/* Floating Tech Icons */}
          <div className="tech-float t1">Multi-Agent AI</div>
          <div className="tech-float t2">LangGraph</div>
          <div className="tech-float t3">RAG Pipeline</div>
          <div className="tech-float t4">Next.js</div>
          <div className="tech-float t5">🥇 V Hack 2.0</div>
          <div className="tech-float t6">6+ Projects</div>
        </div>
      </div>

      <span className="scroll-hint" onClick={() => scrollTo("about")}>Scroll</span>
    </section>
  );
}
