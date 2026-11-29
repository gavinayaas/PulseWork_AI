import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Layers,
  Users,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Zap,
  Target,
  MoveUpRight,
} from "lucide-react";
import "./Home.css";
const features = [
  [
    Layers,
    "Project management",
    "Bring every project into one organized space.",
  ],
  [
    CheckCircle2,
    "Smart task tracking",
    "Keep priorities and deadlines in sight.",
  ],
  [Users, "Team collaboration", "Move forward together."],
  [CalendarDays, "Smart scheduling", "Make room for meaningful work."],
  [ChartNoAxesCombined, "Productivity insights", "See progress clearly."],
  [Zap, "Simplified workflow", "Less friction, more focus."],
];
export default function Home() {
  const root = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    root.current
      .querySelectorAll(".pw-reveal")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="pw-home" ref={root}>
      <nav className="pw-nav">
        <Link className="pw-logo" to="/">
          pulse<span>work.</span>
        </Link>
        <div className="pw-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#workflow">Workflow</a>
        </div>
        <div className="pw-actions">
          <Link to="/login">Login</Link>
          <Link className="pw-button" to="/register">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>
      <section className="pw-hero" id="home">
        <div className="pw-orb" />
        <div className="pw-hero-copy">
          <span className="pw-tag">● YOUR INTELLIGENT WORKSPACE</span>
          <h1>
            Work in
            <br />
            your <em>element.</em>
          </h1>
          <p>
            Bring clarity to projects, connect your team and make meaningful
            progress without the noise.
          </p>
          <div className="pw-actions">
            <Link className="pw-button" to="/register">
              Start your workspace <ArrowRight size={18} />
            </Link>
            <a href="#features">Explore features ↗</a>
          </div>
        </div>
        <div className="pw-art" aria-label="Illustrative workspace preview">
          <div className="pw-ring r1" />
          <div className="pw-ring r2" />
          <div className="pw-ring r3" />
          <div className="pw-window">
            <div className="pw-window-top">
              <span>● ● ●</span>
              <small>WORKSPACE / OVERVIEW</small>
            </div>
            <h3>Make progress.</h3>
            <div className="pw-chart">
              {[30, 55, 42, 75, 58, 90, 78].map((v, i) => (
                <i
                  key={i}
                  style={{ height: v + "%", animationDelay: i * 0.12 + "s" }}
                />
              ))}
            </div>
            <div className="pw-mini-row">
              <CheckCircle2 size={19} /> Project planning <span>Done</span>
            </div>
            <div className="pw-mini-row">
              <Layers size={19} /> Design sprint <span>Active</span>
            </div>
          </div>
          <div className="pw-float f1">
            <Target />{" "}
            <div>
              <small>DAILY FOCUS</small>
              <strong>One step at a time.</strong>
            </div>
          </div>
          <div className="pw-float f2">
            <div className="pw-donut" />
            <div>
              <small>DEMO PROGRESS</small>
              <strong>75% complete</strong>
            </div>
          </div>
        </div>
      </section>
      <div className="pw-strip">
        <span>PLAN WITH PURPOSE</span>
        <Zap size={18} />
        <span>WORK IN SYNC</span>
        <Zap size={18} />
        <span>GROW TOGETHER</span>
      </div>
      <section id="about" className="pw-section pw-about pw-reveal">
        <span className="pw-tag">01 / THE PHILOSOPHY</span>
        <h2>
          Less noise.
          <br />
          More <em>momentum.</em>
        </h2>
        <div>
          <p>
            Pulsework brings your tasks, people and plans together in a single
            thoughtful workspace.
          </p>
          <p>
            Build a rhythm that works for you, from the first idea to the final
            milestone.
          </p>
        </div>
      </section>
      <section id="features" className="pw-section pw-reveal">
        <span className="pw-tag">02 / YOUR TOOLKIT</span>
        <h2>
          Everything flows <em>together.</em>
        </h2>
        <div className="pw-bento">
          {features.map(([Icon, title, desc], i) => (
            <article key={title} className={"pw-feature tile" + i}>
              <Icon size={28} />
              <span className="pw-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <div className="pw-decoration" />
              <MoveUpRight className="pw-arrow" size={20} />
            </article>
          ))}
        </div>
      </section>
      <section id="workflow" className="pw-section pw-reveal">
        <span className="pw-tag">03 / THE PROCESS</span>
        <h2>
          From idea to <em>impact.</em>
        </h2>
        <div className="pw-steps">
          {[
            [Layers, "Plan", "Create projects and set clear priorities."],
            [Users, "Connect", "Assign tasks and align your team."],
            [
              ChartNoAxesCombined,
              "Grow",
              "Track progress and celebrate milestones.",
            ],
          ].map(([Icon, title, desc], i) => (
            <article key={title}>
              <div className="pw-step-icon">
                <Icon size={28} />
              </div>
              <small>STEP 0{i + 1}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="pw-cta pw-reveal">
        <div className="pw-ring r1" />
        <div className="pw-ring r2" />
        <span className="pw-tag">YOUR NEXT CHAPTER</span>
        <h2>
          Make space for
          <br />
          <em>great work.</em>
        </h2>
        <Link className="pw-button" to="/register">
          Get started <ArrowRight size={18} />
        </Link>
      </section>
      <footer className="pw-footer">
        <Link className="pw-logo" to="/">
          pulse<span>work.</span>
        </Link>
        <span>Your intelligent workspace.</span>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  );
}
