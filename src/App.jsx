import { useState, useEffect } from "react";

const sans = "'Nunito', 'Segoe UI', sans-serif";
const mono = "'Courier New', monospace";

const STEPS = [
  { id: "words",     emoji: "✂️",  label: "Cutting Words",    color: "#f59e0b", bg: "#fffbeb" },
  { id: "numbers",   emoji: "🔢",  label: "Words → Numbers",  color: "#10b981", bg: "#f0fdf4" },
  { id: "position",  emoji: "📍",  label: "Remembering Order",color: "#3b82f6", bg: "#eff6ff" },
  { id: "attention", emoji: "👀",  label: "Paying Attention", color: "#8b5cf6", bg: "#faf5ff" },
  { id: "thinking",  emoji: "🧠",  label: "Deep Thinking",    color: "#ec4899", bg: "#fdf2f8" },
  { id: "training",  emoji: "🏋️", label: "Practice & Learn",  color: "#14b8a6", bg: "#f0fdfa" },
];

const QUIZZES = {
  words:    { q: "What is a token?", opts: ["A gold coin 🪙","A small piece of text ✂️","A type of password 🔑","A robot part 🤖"], ans: 1 },
  numbers:  { q: "Why turn words into numbers?", opts: ["Computers only understand maths ➕","It looks cooler 😎","Words are too long 📏","Numbers are cheaper 💰"], ans: 0 },
  position: { q: 'Why does word order matter?', opts: ['"Cat bit dog" ≠ "Dog bit cat" 🐱🐶',"All orders are the same 🤷","Position is just decoration 🎨","Robots prefer chaos 🌀"], ans: 0 },
  attention:{ q: "What does 'sat' most attend to in 'The cat sat'?", opts: ["'The' — it's first 🏁","'cat' — who is sitting? 🐱","Itself only 🪞","None of them 🚫"], ans: 1 },
  thinking: { q: "What does the Feed-Forward layer do?", opts: ["Makes the model slower 🐌","Thinks deeper about each word 🧠","Counts the tokens 🔢","Translates to French 🇫🇷"], ans: 1 },
  training: { q: "How does a transformer get better?", opts: ["Magic ✨","Seeing millions of examples and fixing mistakes 📚","Someone types faster ⌨️","Buying more RAM 💾"], ans: 1 },
};

function seededRand(seed) {
  let s = (seed * 1664525 + 1013904223) & 0xffffffff;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 4294967295; };
}

function wordToVec(word) {
  const seed = word.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
  const r = seededRand(seed);
  return Array.from({ length: 8 }, () => +((r() * 2 - 1).toFixed(1)));
}

function tokenize(text) {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, 8);
}

function Card({ children, color, bg, style = {} }) {
  return (
    <div style={{ background: bg || "#fff", border: `2px solid ${color}33`,
      borderRadius: 20, padding: "20px 24px", boxShadow: `0 4px 20px ${color}18`, ...style }}>
      {children}
    </div>
  );
}

function Bubble({ children, color, side = "left" }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14,
      flexDirection: side === "right" ? "row-reverse" : "row" }}>
      <div style={{ fontSize: 28, flexShrink: 0 }}>{side === "left" ? "🤖" : "👦"}</div>
      <div style={{
        background: side === "left" ? "#f1f5f9" : `${color}18`,
        border: `2px solid ${side === "left" ? "#e2e8f0" : color + "44"}`,
        borderRadius: side === "left" ? "4px 18px 18px 18px" : "18px 4px 18px 18px",
        padding: "12px 16px", fontSize: 14, lineHeight: 1.7,
        color: "#1e293b", fontFamily: sans, maxWidth: "82%",
      }}>{children}</div>
    </div>
  );
}

function WordChip({ word, color, delay = 0, highlight = false }) {
  return (
    <span style={{
      display: "inline-block", margin: 4,
      background: highlight ? color : `${color}18`,
      border: `2px solid ${color}66`, borderRadius: 10,
      padding: "6px 14px", fontFamily: sans, fontSize: 13,
      fontWeight: 700, color: highlight ? "#fff" : color,
      animation: `popIn 0.4s ease ${delay}s both`,
    }}>{word}</span>
  );
}

function Progress({ pct, color }) {
  return (
    <div style={{ background: "#f1f5f9", borderRadius: 99, height: 10, overflow: "hidden" }}>
      <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: color,
        borderRadius: 99, transition: "width 0.8s ease" }} />
    </div>
  );
}

function NumberGrid({ words, color }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "separate", borderSpacing: 4, margin: "0 auto" }}>
        <thead>
          <tr>
            <td style={{ fontFamily: sans, fontSize: 12, color: "#64748b", padding: "0 10px" }}>Word</td>
            {Array.from({ length: 8 }, (_, i) => (
              <td key={i} style={{ textAlign: "center", fontFamily: sans, fontSize: 10, color: "#94a3b8", width: 36 }}>d{i + 1}</td>
            ))}
            <td style={{ fontFamily: sans, fontSize: 12, color: "#94a3b8" }}>...</td>
          </tr>
        </thead>
        <tbody>
          {words.map((w, wi) => {
            const vec = wordToVec(w);
            return (
              <tr key={wi}>
                <td style={{ fontFamily: sans, fontSize: 13, fontWeight: 700, color, padding: "4px 10px", whiteSpace: "nowrap" }}>{w}</td>
                {vec.map((v, vi) => {
                  const intensity = Math.abs(v);
                  const base = v > 0 ? color : "#f87171";
                  const alpha = Math.round(intensity * 180 + 55).toString(16).padStart(2, "0");
                  return (
                    <td key={vi} style={{
                      width: 36, height: 32, textAlign: "center", borderRadius: 6,
                      background: `${base}${alpha}`, fontSize: 9, fontFamily: mono,
                      color: intensity > 0.5 ? "#fff" : "#475569",
                    }}>{v.toFixed(1)}</td>
                  );
                })}
                <td style={{ fontFamily: sans, fontSize: 12, color: "#94a3b8", paddingLeft: 4 }}>...</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AttentionWeb({ tokens, color }) {
  const [lit, setLit] = useState(null);
  const W = 340, H = 160;
  const n = tokens.length;
  if (n < 2) return null;

  const positions = tokens.map((_, i) => ({
    x: 40 + (i / (n - 1)) * (W - 80),
    y: H / 2,
  }));

  const pairs = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const seed = tokens[a].length * 31 + tokens[b].length * 17 + a * 7 + b * 13;
      const r = seededRand(seed);
      pairs.push([a, b, +(0.2 + r() * 0.8).toFixed(2)]);
    }
  }

  return (
    <div style={{ textAlign: "center" }}>
      <svg width={W} height={H} style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
        {pairs.map(([a, b, strength], i) => {
          const pa = positions[a], pb = positions[b];
          const isLit = lit === a || lit === b;
          return (
            <line key={i} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
              stroke={isLit ? color : `${color}33`}
              strokeWidth={isLit ? strength * 6 : strength * 1.5}
              strokeLinecap="round"
              style={{ transition: "all 0.2s" }} />
          );
        })}
        {tokens.map((t, i) => {
          const pos = positions[i];
          const fs = Math.max(9, Math.min(12, 72 / Math.max(t.length, 1)));
          return (
            <g key={i} style={{ cursor: "pointer" }}
              onMouseEnter={() => setLit(i)} onMouseLeave={() => setLit(null)}>
              <circle cx={pos.x} cy={pos.y} r={24}
                fill={lit === i ? color : `${color}22`}
                stroke={color} strokeWidth={2.5}
                style={{ transition: "all 0.2s" }} />
              <text x={pos.x} y={pos.y + 5} textAnchor="middle"
                fontSize={fs} fontWeight={700}
                fill={lit === i ? "#fff" : color} fontFamily={sans}>{t}</text>
            </g>
          );
        })}
      </svg>
      <p style={{ fontSize: 12, color: lit !== null ? color : "#64748b", fontFamily: sans, marginTop: 6, fontWeight: lit !== null ? 700 : 400 }}>
        {lit !== null ? `"${tokens[lit]}" is paying attention to all the other words! 👀` : "👆 Hover a word to see its attention lines!"}
      </p>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("words");
  const [quiz, setQuiz] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [userText, setUserText] = useState("The cat sat on the mat");

  const tokens = tokenize(userText);
  const step = STEPS.find(s => s.id === active);
  const idx = STEPS.findIndex(s => s.id === active);

  const handleQuiz = (i) => {
    if (quizResult !== null) return;
    setQuiz(i);
    setQuizResult(i === QUIZZES[active].ans ? "correct" : "wrong");
  };

  useEffect(() => { setQuiz(null); setQuizResult(null); }, [active]);

  return (
    <div style={{ fontFamily: sans, background: "#f8fafc", minHeight: "100vh" }}>
      <style>{`
        @keyframes popIn { from{opacity:0;transform:scale(0.7)} to{opacity:1;transform:scale(1)} }
        * { box-sizing: border-box }
      `}</style>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)", padding: "20px 24px", color: "#fff" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#c4b5fd", marginBottom: 4 }}>INTERACTIVE · FOR EVERYONE</div>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>🤖 How AI Reads & Thinks</h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#c4b5fd" }}>The Transformer — explained simply, with your own words!</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 16, padding: "12px 16px",
              minWidth: 260, border: "1px solid rgba(255,255,255,0.3)", flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: "#c4b5fd", marginBottom: 6, letterSpacing: 1 }}>✏️ TYPE YOUR OWN SENTENCE (max 8 words)</div>
              <input value={userText} onChange={e => setUserText(e.target.value)}
                placeholder="Type anything..."
                style={{ width: "100%", background: "rgba(255,255,255,0.2)",
                  border: "1px solid rgba(255,255,255,0.4)", borderRadius: 10,
                  padding: "8px 12px", fontFamily: sans, fontSize: 14, color: "#fff", outline: "none" }} />
              <div style={{ fontSize: 10, color: "#a5b4fc", marginTop: 5 }}>
                {tokens.length} token{tokens.length !== 1 ? "s" : ""} · All sections update live!
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 18, overflowX: "auto", paddingBottom: 4 }}>
            {STEPS.map(s => (
              <button key={s.id} onClick={() => setActive(s.id)}
                style={{ background: active === s.id ? "#fff" : "rgba(255,255,255,0.15)",
                  border: active === s.id ? "none" : "1px solid rgba(255,255,255,0.3)",
                  borderRadius: 12, padding: "8px 14px", cursor: "pointer",
                  fontFamily: sans, fontSize: 12, fontWeight: active === s.id ? 800 : 600,
                  color: active === s.id ? s.color : "#e0e7ff",
                  whiteSpace: "nowrap", transition: "all 0.2s", flexShrink: 0 }}>
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "28px 20px" }}>

        {/* STEP 1 */}
        {active === "words" && (
          <div>
            <Card color="#f59e0b" bg="#fffbeb" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#92400e" }}>✂️ Step 1: Cutting Text into Tiny Pieces</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#78350f", lineHeight: 1.8 }}>
                Before AI can read anything, it chops text into tiny pieces called <strong>tokens</strong>. Think of it like cutting a pizza 🍕 — each slice is a token!
              </p>
            </Card>
            <div style={{ marginBottom: 20 }}>
              <Bubble side="right" color="#f59e0b">Hey AI, can you read my sentence?</Bubble>
              <Bubble side="left" color="#f59e0b">Sure! But first I need to chop it into tokens. Change your sentence above and watch me slice it! ✂️</Bubble>
            </div>
            <Card color="#f59e0b" bg="#fffbeb" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#92400e", letterSpacing: 2, marginBottom: 8, fontWeight: 800 }}>YOUR SENTENCE</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", background: "#fff",
                padding: "10px 16px", borderRadius: 10, border: "2px solid #fde68a", marginBottom: 16 }}>
                "{userText || "..."}"
              </div>
              <div style={{ fontSize: 11, color: "#92400e", letterSpacing: 2, marginBottom: 10, fontWeight: 800 }}>
                YOUR TOKENS ✂️ ({tokens.length} pieces)
              </div>
              <div style={{ minHeight: 46 }}>
                {tokens.length === 0
                  ? <span style={{ color: "#d97706", fontStyle: "italic" }}>Type something above!</span>
                  : tokens.map((t, i) => <WordChip key={t + i} word={t} color="#f59e0b" delay={i * 0.06} />)}
              </div>
              {tokens.length > 0 && (
                <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {tokens.map((t, i) => (
                    <div key={i} style={{ textAlign: "center" }}>
                      <div style={{ background: "#f59e0b22", border: "2px solid #f59e0b66",
                        borderRadius: 8, padding: "6px 12px", fontWeight: 700, color: "#f59e0b", fontSize: 13 }}>{t}</div>
                      <div style={{ fontSize: 10, color: "#d97706", marginTop: 3, fontWeight: 700 }}>ID #{1000 + i * 37}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            <Card color="#fbbf24" bg="#fef3c7">
              <div style={{ fontSize: 13, fontWeight: 800, color: "#92400e", marginBottom: 10 }}>🧠 Fun Facts</div>
              {["GPT-4 knows 100,277 different tokens","A typical English word = about 1.3 tokens","Emojis count as tokens too! 🎉 = 1 token","'unbelievable' might be cut into 'un' + 'believ' + 'able'"]
                .map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>{"⭐🌟✨💫"[i]}</span>
                    <span style={{ fontSize: 13, color: "#78350f", lineHeight: 1.6 }}>{f}</span>
                  </div>
                ))}
            </Card>
          </div>
        )}

        {/* STEP 2 */}
        {active === "numbers" && (
          <div>
            <Card color="#10b981" bg="#f0fdf4" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#065f46" }}>🔢 Step 2: Words Become Numbers</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#064e3b", lineHeight: 1.8 }}>
                Computers only understand numbers. Every token gets a <strong>secret code</strong> — hundreds of numbers that capture its <em>meaning and personality</em>!
              </p>
            </Card>
            <div style={{ marginBottom: 16 }}>
              <Bubble side="right" color="#10b981">Why hundreds of numbers? Why not just one?</Bubble>
              <Bubble side="left" color="#10b981">One number just says "word #427". But hundreds can say "this is an animal, it's fluffy, it purrs..." — the whole personality! 🐱</Bubble>
            </div>
            <Card color="#10b981" bg="#f0fdf4" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#065f46", letterSpacing: 2, marginBottom: 12, fontWeight: 800 }}>
                SECRET CODES FOR YOUR TOKENS (first 8 of 512 numbers)
              </div>
              {tokens.length > 0
                ? <NumberGrid words={tokens.slice(0, 4)} color="#10b981" />
                : <p style={{ color: "#10b981", fontStyle: "italic" }}>Type a sentence above!</p>}
              <p style={{ fontSize: 12, color: "#065f46", marginTop: 10, lineHeight: 1.6 }}>
                🟢 Bright = strong positive &nbsp;·&nbsp; 🔴 Red = negative &nbsp;·&nbsp; Every word has a unique fingerprint!
              </p>
            </Card>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <Card color="#10b981" bg="#f0fdf4">
                <div style={{ fontSize: 13, fontWeight: 800, color: "#065f46", marginBottom: 10 }}>🪄 Word Maths</div>
                {[{ eq: "king − man + woman", res: "≈ queen 👸" }, { eq: "Paris − France + Italy", res: "≈ Rome 🏛️" }]
                  .map(({ eq, res }, i) => (
                    <div key={i} style={{ marginBottom: 8, background: "#fff", borderRadius: 10, padding: "8px 12px", border: "1px solid #a7f3d0" }}>
                      <div style={{ fontFamily: mono, fontSize: 12, color: "#065f46" }}>{eq}</div>
                      <div style={{ fontSize: 13, color: "#10b981", fontWeight: 700, marginTop: 2 }}>{res}</div>
                    </div>
                  ))}
              </Card>
              <Card color="#10b981" bg="#f0fdf4">
                <div style={{ fontSize: 13, fontWeight: 800, color: "#065f46", marginBottom: 10 }}>📏 Word Similarity</div>
                {tokens.length >= 2
                  ? tokens.slice(1, 4).map((w, i) => {
                    const sim = 30 + (seededRand(tokens[0].length * 7 + w.length * 13 + i * 5)() * 60 | 0);
                    return (
                      <div key={i} style={{ marginBottom: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#065f46", marginBottom: 4 }}>
                          <span>"{tokens[0]}" vs "{w}"</span>
                          <strong style={{ color: "#10b981" }}>{sim}%</strong>
                        </div>
                        <Progress pct={sim} color="#10b981" />
                      </div>
                    );
                  })
                  : <p style={{ fontSize: 12, color: "#94a3b8", fontStyle: "italic" }}>Type 2+ words to compare!</p>}
              </Card>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {active === "position" && (
          <div>
            <Card color="#3b82f6" bg="#eff6ff" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#1e40af" }}>📍 Step 3: Remembering Word Order</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#1e3a8a", lineHeight: 1.8 }}>
                AI looks at ALL words at once — so it might forget which came first! We add <strong>position stickers</strong> to every token.
              </p>
            </Card>
            <div style={{ marginBottom: 16 }}>
              <Bubble side="right" color="#3b82f6">"Dog bit cat" and "cat bit dog" — same words, different order. Would you get confused?</Bubble>
              <Bubble side="left" color="#3b82f6">YES! Without position info I'd have no idea who did the biting! 😱 So every word gets a position number stamped on it.</Bubble>
            </div>
            <Card color="#3b82f6" bg="#eff6ff" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#1e40af", letterSpacing: 2, marginBottom: 12, fontWeight: 800 }}>
                YOUR TOKENS WITH POSITION STICKERS 📍
              </div>
              {tokens.length > 0 ? (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                  {tokens.map((t, i) => (
                    <div key={i} style={{ textAlign: "center", animation: `popIn 0.4s ease ${i * 0.08}s both` }}>
                      <div style={{ background: "#3b82f622", border: "2px solid #3b82f666",
                        borderRadius: 10, padding: "8px 14px", fontWeight: 700, color: "#1d4ed8", fontSize: 14 }}>{t}</div>
                      <div style={{ background: "#3b82f6", color: "#fff", borderRadius: 6,
                        padding: "3px 8px", fontSize: 11, fontWeight: 800, marginTop: 4 }}>pos {i + 1}</div>
                    </div>
                  ))}
                </div>
              ) : <p style={{ color: "#3b82f6", fontStyle: "italic" }}>Type a sentence above!</p>}
              <p style={{ fontSize: 13, color: "#1e3a8a", marginTop: 14, lineHeight: 1.7 }}>
                🔑 <strong>Final input =</strong> <span style={{ color: "#10b981", fontWeight: 700 }}>word meaning</span> + <span style={{ color: "#3b82f6", fontWeight: 700 }}>position code</span> — AI knows WHAT and WHERE!
              </p>
            </Card>
            <Card color="#3b82f6" bg="#dbeafe">
              <div style={{ fontSize: 13, fontWeight: 800, color: "#1e40af", marginBottom: 10 }}>🎵 Positions Use Sound Waves!</div>
              <p style={{ fontSize: 13, color: "#1e3a8a", lineHeight: 1.7, marginBottom: 10 }}>Each position gets a unique wave fingerprint. Position 1 always sounds different to position 2!</p>
              <svg width="100%" height="80">
                {[0, 1, 2].map(dim => {
                  const cols = ["#3b82f6", "#60a5fa", "#93c5fd"];
                  const pts = Array.from({ length: 50 }, (_, p) =>
                    `${((p / 49) * 320).toFixed(1)},${(38 - Math.sin(p / (3 + dim * 4) * 3) * 26).toFixed(1)}`
                  ).join(" ");
                  return <polyline key={dim} points={pts} fill="none" stroke={cols[dim]} strokeWidth={2} opacity={1 - dim * 0.2} />;
                })}
              </svg>
            </Card>
          </div>
        )}

        {/* STEP 4 */}
        {active === "attention" && (
          <div>
            <Card color="#8b5cf6" bg="#faf5ff" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#4c1d95" }}>👀 Step 4: Paying Attention</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#3b0764", lineHeight: 1.8 }}>
                The <strong>heart</strong> of the transformer! Each word looks at ALL others and asks: <em>"which words matter most to me?"</em>
              </p>
            </Card>
            <div style={{ marginBottom: 16 }}>
              <Bubble side="right" color="#8b5cf6">How does AI know what "it" means in "The cat sat because it was tired"?</Bubble>
              <Bubble side="left" color="#8b5cf6">"it" pays MOST attention to "cat". That's how I know the cat was tired, not the mat! 🎯</Bubble>
            </div>
            <Card color="#8b5cf6" bg="#faf5ff" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#4c1d95", letterSpacing: 2, marginBottom: 12, fontWeight: 800 }}>
                ATTENTION WEB FOR YOUR SENTENCE — hover a word! 👇
              </div>
              {tokens.length >= 2
                ? <AttentionWeb tokens={tokens} color="#8b5cf6" />
                : <p style={{ color: "#8b5cf6", fontStyle: "italic", textAlign: "center", padding: 20 }}>Type 2+ words above to see the web! 🕸️</p>}
            </Card>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
              {[
                { letter: "Q", name: "Query", emoji: "❓", desc: '"What am I looking for?"', color: "#8b5cf6" },
                { letter: "K", name: "Key",   emoji: "🗝️", desc: '"What do I contain?"',    color: "#ec4899" },
                { letter: "V", name: "Value", emoji: "💎", desc: '"Here\'s my actual info"', color: "#f59e0b" },
              ].map(({ letter, name, emoji, desc, color }) => (
                <Card key={letter} color={color} bg="#fff">
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 26 }}>{emoji}</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color, fontFamily: mono }}>{letter}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#1e293b", marginBottom: 3 }}>{name}</div>
                    <div style={{ fontSize: 11, color: "#64748b", fontStyle: "italic" }}>{desc}</div>
                  </div>
                </Card>
              ))}
            </div>
            <Card color="#8b5cf6" bg="#f5f3ff">
              <div style={{ fontSize: 13, fontWeight: 800, color: "#4c1d95", marginBottom: 8 }}>🍎 The Attention Recipe</div>
              {["1️⃣ Every word asks a Question (Q): 'What am I looking for?'",
                "2️⃣ Every word has a Key (K): 'Here's what I'm about'",
                "3️⃣ Match questions to keys → get attention scores 0 to 1",
                "4️⃣ Use scores to grab the right Values (V) from other words",
                "5️⃣ Each word now has full context! 🎉"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 7, background: "#fff",
                  borderRadius: 10, padding: "8px 12px", border: "1px solid #ddd6fe" }}>
                  <span style={{ fontSize: 13, color: "#4c1d95", lineHeight: 1.6 }}>{s}</span>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* STEP 5 */}
        {active === "thinking" && (
          <div>
            <Card color="#ec4899" bg="#fdf2f8" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#831843" }}>🧠 Step 5: Deep Thinking</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#831843", lineHeight: 1.8 }}>
                After attention gathers info, each word goes through its own personal <strong>thinking layer</strong>. Plus clever shortcuts called <strong>residuals</strong> stop it forgetting who it started as!
              </p>
            </Card>
            <div style={{ marginBottom: 16 }}>
              <Bubble side="right" color="#ec4899">Attention is like asking friends for advice… then what?</Bubble>
              <Bubble side="left" color="#ec4899">Then each word goes home and thinks privately! That's the Feed-Forward layer 🤔</Bubble>
              <Bubble side="right" color="#ec4899">And residuals?</Bubble>
              <Bubble side="left" color="#ec4899">Before thinking, you leave a sticky note: "original me = X". After thinking, you add X back. You never totally forget who you were! 📝</Bubble>
            </div>
            <Card color="#ec4899" bg="#fdf2f8" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#831843", letterSpacing: 2, marginBottom: 14, fontWeight: 800 }}>
                ONE TRANSFORMER BLOCK — THE JOURNEY OF "{tokens[0] || "each word"}"
              </div>
              {[
                { step: `📥 "${tokens[0] || "word"}" arrives`, desc: "As a list of numbers", col: "#3b82f6" },
                { step: "👀 Attention", desc: `Looks at all ${tokens.length} words`, col: "#8b5cf6" },
                { step: "➕ Add original back", desc: "Don't forget where we started!", col: "#ec4899" },
                { step: "📊 Normalise", desc: "Keep numbers tidy", col: "#f59e0b" },
                { step: "🧠 Feed-Forward", desc: "Private deep thinking", col: "#10b981" },
                { step: "➕ Add original back again", desc: "Safety shortcut ✅", col: "#ec4899" },
                { step: "📤 Richer word comes out", desc: "Same shape, but smarter! 🎓", col: "#14b8a6" },
              ].map((row, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 7,
                  background: "#fff", border: `2px solid ${row.col}33`, borderRadius: 12, padding: "9px 14px" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: row.col, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: row.col }}>{row.step}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{row.desc}</div>
                  </div>
                  {i < 6 && <div style={{ color: "#94a3b8", fontSize: 14 }}>↓</div>}
                </div>
              ))}
            </Card>
            <Card color="#ec4899" bg="#fff">
              <div style={{ fontSize: 13, fontWeight: 800, color: "#831843", marginBottom: 8 }}>🏗️ How many layers?</div>
              {[{ m: "Original Transformer (2017)", n: 6, col: "#3b82f6" }, { m: "GPT-3", n: 96, col: "#8b5cf6" }, { m: "GPT-4 (estimated)", n: 120, col: "#ec4899" }]
                .map(({ m, n, col }) => (
                  <div key={m} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#475569", marginBottom: 4 }}>
                      <span>{m}</span><strong style={{ color: col }}>{n} layers</strong>
                    </div>
                    <Progress pct={(n / 120) * 100} color={col} />
                  </div>
                ))}
            </Card>
          </div>
        )}

        {/* STEP 6 */}
        {active === "training" && (
          <div>
            <Card color="#14b8a6" bg="#f0fdfa" style={{ marginBottom: 20 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 22, color: "#134e4a" }}>🏋️ Step 6: Practice Makes Perfect</h2>
              <p style={{ margin: 0, fontSize: 15, color: "#134e4a", lineHeight: 1.8 }}>
                A fresh transformer knows <strong>absolutely nothing</strong> — just random numbers. It learns by reading billions of sentences and getting better at guessing the next word!
              </p>
            </Card>
            <div style={{ marginBottom: 16 }}>
              <Bubble side="right" color="#14b8a6">How does AI learn to talk?</Bubble>
              <Bubble side="left" color="#14b8a6">We show it billions of sentences. I try to predict the next word. If I'm wrong, I tweak my numbers slightly. After <strong>trillions</strong> of tries, I get really good! 📚</Bubble>
              <Bubble side="right" color="#14b8a6">Like a baby learning by listening?</Bubble>
              <Bubble side="left" color="#14b8a6">Exactly!! 🎉 Except I read the whole internet in a few weeks. And I'm much worse at walking 🚶‍♂️😅</Bubble>
            </div>
            <Card color="#14b8a6" bg="#f0fdfa" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#134e4a", letterSpacing: 2, marginBottom: 12, fontWeight: 800 }}>
                🎮 THE GUESSING GAME — YOUR SENTENCE!
              </div>
              {tokens.length >= 2 ? (
                <div style={{ background: "#fff", borderRadius: 12, padding: "14px 16px", border: "2px solid #14b8a633" }}>
                  <div style={{ fontSize: 14, color: "#1e293b", fontWeight: 600, marginBottom: 10 }}>
                    "{tokens.slice(0, -1).join(" ")} ___"
                  </div>
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 10 }}>What word comes next? AI guesses:</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[tokens[tokens.length - 1], "moon", "pizza", "rocket"]
                      .filter((x, i, a) => a.indexOf(x) === i).slice(0, 4)
                      .map((opt, i) => (
                        <div key={opt} style={{
                          background: i === 0 ? "#14b8a622" : "#f8fafc",
                          border: `2px solid ${i === 0 ? "#14b8a6" : "#e2e8f0"}`,
                          borderRadius: 10, padding: "6px 14px", fontSize: 13,
                          color: i === 0 ? "#0d9488" : "#64748b", fontWeight: i === 0 ? 700 : 500,
                        }}>
                          {i === 0 ? "✅ " : ""}{opt}
                        </div>
                      ))}
                  </div>
                  <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 8 }}>AI does this billions of times until it always picks the right answer!</p>
                </div>
              ) : <p style={{ color: "#14b8a6", fontStyle: "italic" }}>Type 2+ words above to play!</p>}
            </Card>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, marginBottom: 16 }}>
              {[{ emoji: "📊", title: "Training Data", val: "570 GB", sub: "of text for GPT-3", col: "#14b8a6" },
                { emoji: "🔁", title: "Training Steps", val: "300B", sub: "adjustments made", col: "#3b82f6" },
                { emoji: "💻", title: "GPU Days", val: "3,640", sub: "to train GPT-3", col: "#8b5cf6" },
                { emoji: "💰", title: "Training Cost", val: "$4.6M", sub: "estimated GPT-3", col: "#ec4899" }]
                .map(({ emoji, title, val, sub, col }) => (
                  <Card key={title} color={col} bg="#fff">
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <div style={{ fontSize: 26 }}>{emoji}</div>
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: col }}>{val}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#1e293b" }}>{title}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{sub}</div>
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
            <Card color="#14b8a6" bg="#ccfbf1">
              <div style={{ fontSize: 14, color: "#134e4a", lineHeight: 2 }}>
                🌟 <strong>The full journey for "{userText}":</strong><br />
                <span style={{ color: "#f59e0b", fontWeight: 700 }}>Chopped into {tokens.length} tokens</span> →{" "}
                <span style={{ color: "#10b981", fontWeight: 700 }}>number codes</span> →{" "}
                <span style={{ color: "#3b82f6", fontWeight: 700 }}>positions added</span> →{" "}
                <span style={{ color: "#8b5cf6", fontWeight: 700 }}>attention</span> →{" "}
                <span style={{ color: "#ec4899", fontWeight: 700 }}>deep thinking</span> →{" "}
                <span style={{ color: "#14b8a6", fontWeight: 700 }}>answer! 🎉</span>
              </div>
            </Card>
          </div>
        )}

        {/* QUIZ */}
        <Card color={step.color} bg="#fff" style={{ marginTop: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: step.color, marginBottom: 10, letterSpacing: 1 }}>
            🧩 QUICK QUIZ — {step.label.toUpperCase()}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 14 }}>{QUIZZES[active].q}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {QUIZZES[active].opts.map((opt, i) => {
              const isCorrect = i === QUIZZES[active].ans;
              let bg = "#f8fafc", border = "#e2e8f0", col = "#475569";
              if (quizResult !== null) {
                if (isCorrect)       { bg = "#f0fdf4"; border = "#10b981"; col = "#065f46"; }
                else if (quiz === i) { bg = "#fef2f2"; border = "#f87171"; col = "#991b1b"; }
              }
              return (
                <button key={i} onClick={() => handleQuiz(i)}
                  style={{ background: bg, border: `2px solid ${border}`, borderRadius: 12,
                    padding: "12px 14px", cursor: quizResult ? "default" : "pointer",
                    fontFamily: sans, fontSize: 13, color: col, textAlign: "left",
                    fontWeight: isCorrect && quizResult ? 700 : 500, transition: "all 0.2s" }}>
                  {quizResult !== null && isCorrect ? "✅ " : ""}{opt}
                </button>
              );
            })}
          </div>
          {quizResult === "correct" && (
            <div style={{ marginTop: 12, background: "#f0fdf4", border: "2px solid #10b981",
              borderRadius: 12, padding: "12px 16px", fontSize: 14, color: "#065f46",
              fontWeight: 700, animation: "popIn 0.3s ease" }}>
              🎉 Correct! You're getting it!
            </div>
          )}
          {quizResult === "wrong" && (
            <div style={{ marginTop: 12, background: "#fef2f2", border: "2px solid #f87171",
              borderRadius: 12, padding: "12px 16px", fontSize: 14, color: "#991b1b",
              animation: "popIn 0.3s ease" }}>
              Not quite — look for the ✅ answer. Keep going! 💪
            </div>
          )}
        </Card>

        {/* PREV / NEXT */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
          <button onClick={() => idx > 0 && setActive(STEPS[idx - 1].id)} disabled={idx === 0}
            style={{ background: idx === 0 ? "#f1f5f9" : "#fff", border: "2px solid #e2e8f0",
              borderRadius: 12, padding: "10px 20px", fontFamily: sans, fontSize: 13, fontWeight: 700,
              color: idx === 0 ? "#94a3b8" : "#475569", cursor: idx === 0 ? "default" : "pointer" }}>
            ← Previous
          </button>
          <div style={{ fontSize: 12, color: "#94a3b8", alignSelf: "center" }}>{idx + 1} of {STEPS.length}</div>
          <button onClick={() => idx < STEPS.length - 1 && setActive(STEPS[idx + 1].id)}
            disabled={idx === STEPS.length - 1}
            style={{ background: idx === STEPS.length - 1 ? "#f1f5f9" : step.color,
              border: "none", borderRadius: 12, padding: "10px 20px", fontFamily: sans,
              fontSize: 13, fontWeight: 700, color: idx === STEPS.length - 1 ? "#94a3b8" : "#fff",
              cursor: idx === STEPS.length - 1 ? "default" : "pointer",
              boxShadow: idx < STEPS.length - 1 ? `0 4px 12px ${step.color}44` : "none" }}>
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
