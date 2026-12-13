import { useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Activity,
  ArrowDownUp,
  BookOpen,
  ChevronRight,
  Code2,
  Compass,
  FileCode2,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Home,
  Moon,
  Play,
  RotateCcw,
  Search,
  Settings2,
  Sun,
  Trash2,
  TreePine,
  Undo2,
  Redo2,
  Plus,
  CheckCircle2,
  Copy,
} from "lucide-react";
import {
  bf,
  clone,
  count,
  leafCount,
  internalCount,
  height,
  findParent,
  findMin,
  findMax,
  nodeDepth,
  averageSearchPath,
  validateBST,
  inorder,
  insert,
  levelorder,
  postorder,
  preorder,
  remove,
  removeBST,
  search,
  validate,
  type Node,
  type Event,
} from "./engine";
import { generateCppProgram, groupTreeOperations, type ProgramOptions } from "./generateCpp";
import { MAX_TREE_NODES, parseIntegerSequence, parseSafeInteger } from "./inputValidation";
type Page =
  | "Overview"
  | "Tree builder"
  | "Insertion lab"
  | "Deletion lab"
  | "Search & traversals"
  | "Rotation lab"
  | "Manual builder"
  | "Code studio"
  | "Challenges"
  | "Learn AVL"
  | "Complexity"
  | "C++ generator"
  | "BST vs AVL"
  | "Testing center"
  | "Export center"
  | "Reference";
const nav: { group: string; items: { name: Page; icon: typeof Home }[] }[] = [
  {
    group: "WORKSPACE",
    items: [
      { name: "Overview", icon: Home },
      { name: "Tree builder", icon: GitBranch },
    ],
  },
  {
    group: "PRACTICE & LEARN",
    items: [
      { name: "Challenges", icon: Activity },
      { name: "Learn AVL", icon: GraduationCap },
    ],
  },
  {
    group: "ANALYSIS",
    items: [
      { name: "BST vs AVL", icon: GitBranch },
      { name: "Complexity", icon: Compass },
      { name: "Testing center", icon: Activity },
    ],
  },
  {
    group: "DEVELOPMENT",
    items: [
      { name: "Code studio", icon: Code2 },
      { name: "C++ generator", icon: FileCode2 },
      { name: "Export center", icon: FileCode2 },
      { name: "Reference", icon: BookOpen },
    ],
  },
];
const cpp = `#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    explicit Node(int value) : key(value), height(1), left(nullptr), right(nullptr) {}\n};\n\nint height(Node* n) { return n ? n->height : 0; }\nint balance(Node* n) { return n ? height(n->left) - height(n->right) : 0; }\nNode* rotateRight(Node* y) {\n    Node* x = y->left; Node* t = x->right;\n    x->right = y; y->left = t;\n    y->height = 1 + max(height(y->left), height(y->right));\n    x->height = 1 + max(height(x->left), height(x->right));\n    return x;\n}\nNode* rotateLeft(Node* x) {\n    Node* y = x->right; Node* t = y->left;\n    y->left = x; x->right = t;\n    x->height = 1 + max(height(x->left), height(x->right));\n    y->height = 1 + max(height(y->left), height(y->right));\n    return y;\n}\nNode* insert(Node* root, int key) {\n    if (!root) return new Node(key);\n    if (key < root->key) root->left = insert(root->left, key);\n    else if (key > root->key) root->right = insert(root->right, key);\n    else return root; // ignore duplicates\n    root->height = 1 + max(height(root->left), height(root->right));\n    int b = balance(root);\n    if (b > 1 && key < root->left->key) return rotateRight(root);\n    if (b < -1 && key > root->right->key) return rotateLeft(root);\n    if (b > 1 && key > root->left->key) { root->left = rotateLeft(root->left); return rotateRight(root); }\n    if (b < -1 && key < root->right->key) { root->right = rotateRight(root->right); return rotateLeft(root); }\n    return root;\n}\nvoid inorder(Node* root) { if (root) { inorder(root->left); cout << root->key << ' '; inorder(root->right); } }\nint main() { Node* root = nullptr; for (int key : {30, 20, 10, 25, 28}) root = insert(root, key); inorder(root); cout << '\\n'; }`;
function flatten(root: Node | null) {
  const out: { n: Node; x: number; y: number; parent: Node | null }[] = [];
  let i = 0;
  const walk = (n: Node | null, d: number, p: Node | null) => {
    if (!n) return;
    walk(n.left, d + 1, n);
    out.push({ n, x: ++i * 74, y: 58 + d * 84, parent: p });
    walk(n.right, d + 1, n);
  };
  walk(root, 0, null);
  return out;
}
function TreeView({
  root,
  selected,
  onSelect,
  compact = false,
}: {
  root: Node | null;
  selected: number | null;
  onSelect: (v: number) => void;
  compact?: boolean;
}) {
  const pos = flatten(root);
  const width = Math.max(560, (pos.length + 1) * 74);
  const h = Math.max(270, (height(root) + 1) * 84);
  return (
    <div className="tree-scroll">
      <svg
        width={width}
        height={h}
        role="img"
        aria-label="Interactive tree visualization"
      >
        {pos.map(({ n, parent }) => {
          if (!parent) return null;
          const a = pos.find((p) => p.n === parent)!,
            b = pos.find((p) => p.n === n)!;
          return (
            <line
              key={`e${n.id}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className="edge"
            />
          );
        })}
        {pos.map(({ n, x, y }) => (
          <g
            key={n.id}
            onClick={() => onSelect(n.value)}
            className="node-g"
            tabIndex={0}
            role="button"
            aria-label={`Node ${n.value}, height ${n.height}, balance ${bf(n)}`}
          >
            <circle
              cx={x}
              cy={y}
              r={compact ? 21 : 25}
              className={`node-circle ${selected === n.value ? "selected" : ""} ${Math.abs(bf(n)) > 1 ? "unbalanced" : ""}`}
            />
            <text x={x} y={y + 5} textAnchor="middle" className="node-value">
              {n.value}
            </text>
            {!compact && (
              <text x={x} y={y + 43} textAnchor="middle" className="node-meta">
                h{n.height} · bf{bf(n)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
function OverviewPlayground({root,events,value,setValue,mode,setMode,onInsert,onReset,setNotice}:{root:Node|null;events:Event[];value:string;setValue:(v:string)=>void;mode:"AVL"|"BST";setMode:(m:"AVL"|"BST")=>void;onInsert:()=>void;onReset:()=>void;setNotice:(s:string)=>void}){
  const steps=groupTreeOperations(events);
  const [showProgram,setShowProgram]=useState(false);
  const [options,setOptions]=useState<ProgramOptions>({height:true,depth:false,balance:false,traversals:false});
  const source=generateCppProgram(steps,options);
  const setOption=(key:keyof ProgramOptions)=>setOptions(current=>({...current,[key]:!current[key]}));
  const download=()=>{const url=URL.createObjectURL(new Blob([source],{type:"text/x-c++src"}));const a=document.createElement("a");a.href=url;a.download="my-avl-tree.cpp";a.click();URL.revokeObjectURL(url);setNotice("Complete C++ program downloaded.")};
  const copy=()=>{void navigator.clipboard?.writeText(source);setNotice("Complete C++ program copied.")};
  return <section className="overview-playground panel">
    <div className="playground-heading"><div><span className="eyebrow">LIVE BUILD · CODE TRACE</span><h2>Build your tree. Follow the code.</h2><p>Add values in any order. Watch each node appear and review the matching insertion trace beside it.</p></div><div className="mode-switch"><button className={mode==="AVL"?"on":""} onClick={()=>setMode("AVL")}>AVL</button><button className={mode==="BST"?"on":""} onClick={()=>setMode("BST")}>BST</button></div></div>
    <div className="playground-input"><label className="sr-only" htmlFor="overview-key">Next integer</label><input id="overview-key" type="number" value={value} onChange={e=>setValue(e.target.value)} placeholder="Type a value, e.g. 30" onKeyDown={e=>e.key==="Enter"&&onInsert()}/><button className="button primary" onClick={onInsert}><Plus size={16}/>Add node</button><button className="button" onClick={onReset}><RotateCcw size={15}/>Clear</button><span className="tag">{mode} INSERTION</span></div>
    <div className="playground-columns"><div className="playground-tree"><div className="panel-head"><div><span className="eyebrow">YOUR TREE · {count(root)} NODES</span><h3>{root?"Current structure":"Waiting for your first value"}</h3></div><span className={root&&validate(root)?"tag green":"tag"}>{!root?"EMPTY":validate(root)?"BALANCED AVL":mode==="BST"?"BST MODE":"NEEDS CHECK"}</span></div><TreeView root={root} selected={null} onSelect={()=>{}}/><div className="playground-foot">Each inserted integer follows BST ordering. AVL mode applies rotations when a node becomes unbalanced.</div></div>
      <div className="playground-code"><div className="code-title"><div><span className="eyebrow">LIVE ALGORITHM TRACE</span><h3>{steps.length?`${steps.length} operation${steps.length===1?"":"s"}`:"Ready for step 1"}</h3></div><span className="tag">C++ PATTERN</span></div>{steps.length?<div className="code-steps">{steps.map((step,i)=>{const details=step.events;const call=step.action==="insert"?`root = insertNode(root, ${step.value}, ${step.mode==="AVL"});`:`root = eraseNode(root, ${step.value}, ${step.mode==="AVL"});`;return <article className="code-step" key={`${i}-${step.value}-${step.action}`}><div className="step-title"><b>STEP {String(i+1).padStart(2,"0")}</b><span>{step.action} {step.value} · {step.mode}</span></div><pre><code><span className="code-comment">// {step.action} {step.value}</span>{"\n"}<span className="code-active">{call}</span></code></pre><div className="trace-lines">{details.filter(e=>["visited","created","height","rotation","deleted"].includes(e.type)).map((e,j)=><div key={j} className={`trace-line ${e.type}`}><i/>{e.type==="visited"?`Compare at ${e.value} → ${e.detail}`:e.type==="created"?`Create node ${e.value}`:e.type==="height"?`Update ${e.value}: ${e.detail}`:e.type==="deleted"?`Delete node ${e.value}`:`${e.detail} at ${e.value}`}</div>)}</div></article>})}</div>:<div className="code-empty"><Code2 size={20}/><span>Your first insertion will add its C++ call and algorithm trace here.</span></div>}</div>
    </div>
    <div className="playground-note"><b>Code and tree stay in sync.</b><span>Each trace is produced by the same algorithm operation that updated the tree. The full C++ listing below is generated for this operation sequence and does not claim compilation.</span></div>
    <div className="complete-program-toggle"><div><b>Finished building?</b><span>Generate one complete C++ program from this tree’s operation history.</span></div><button className="button primary" disabled={!root} onClick={()=>setShowProgram(!showProgram)}><Code2 size={15}/>{showProgram?"Hide complete program":"Show complete program"}</button></div>
    {showProgram&&<div className="complete-program"><div className="program-options"><span className="eyebrow">INCLUDE IN THE PROGRAM OUTPUT</span>{([ ["height","Height"],["depth","Depth"],["balance","Balance factor"],["traversals","All traversals"]] as [keyof ProgramOptions,string][]).map(([key,label])=><label key={key}><input type="checkbox" checked={options[key]} onChange={()=>setOption(key)}/>{label}</label>)}<div className="program-actions"><button className="button" onClick={copy}><Copy size={14}/>Copy code</button><button className="button" onClick={download}><FileCode2 size={14}/>Download .cpp</button></div></div><pre className="complete-code"><code>{source}</code></pre><div className="playground-foot">This complete source starts at <code>#include &lt;iostream&gt;</code>, replays your recorded insertions and deletions in order, prints each node’s left/right links, and releases allocated nodes at the end. Enabled analysis options are included in the generated report.</div></div>}
  </section>
}
function App() {
  const [root, setRoot] = useState<Node | null>(null),
    [page, setPage] = useState<Page>("Overview"),
    [dark, setDark] = useState(false),
    [mode, setMode] = useState<"AVL" | "BST">("AVL"),
    [value, setValue] = useState(""),
    [sequence, setSequence] = useState("30, 20, 10, 25, 28, 40"),
    [selected, setSelected] = useState<number | null>(null),
    [events, setEvents] = useState<Event[]>([]),
    [eventHistory, setEventHistory] = useState<Event[][]>([[]]),
    [history, setHistory] = useState<(Node | null)[]>([null]),
    [cursor, setCursor] = useState(0),
    [query, setQuery] = useState(""),
    [path, setPath] = useState<number[]>([]),
    [trav, setTrav] = useState<
      "Inorder" | "Preorder" | "Postorder" | "Level order"
    >("Inorder"),
    [attempt, setAttempt] = useState(0),
    [notice, setNotice] = useState(""),
    [level, setLevel] = useState<"Beginner" | "Standard" | "Technical">(
      "Beginner",
    ),
    [lesson, setLesson] = useState(0);
  const go = (p: Page) => {
    setPage(p);
    setNotice("");
  };
  const commit = (next: Node | null, ev: Event[] = [], appendEvents = false) => {
    const h = history.slice(0, cursor + 1);
    h.push(clone(next));
    const nextEvents = appendEvents ? [...(eventHistory[cursor] ?? []), ...ev] : ev;
    const eh = eventHistory.slice(0, cursor + 1);
    eh.push(nextEvents);
    setHistory(h);
    setEventHistory(eh);
    setCursor(h.length - 1);
    setRoot(clone(next));
    setEvents(nextEvents);
    setSelected(null);
  };
  const add = (raw = value) => {
    try {
      if (count(root) >= MAX_TREE_NODES) throw new Error(`This tree reached the ${MAX_TREE_NODES}-node limit.`);
      const v = parseSafeInteger(raw);
      const ev: Event[] = [{ type: "insert-start", value: v, detail: mode }];
      const next = insert(clone(root), v, mode === "AVL", ev);
      commit(next, ev, true);
      setValue("");
      setNotice(`${v} inserted into the ${mode} tree.`);
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : "Could not insert this value.",
      );
    }
  };
  const del = () => {
    try {
      const v = parseSafeInteger(value);
      if (!search(root, v).includes(v)) throw new Error(`${v} is not in this tree.`);
      const ev: Event[] = [{ type: "delete-start", value: v, detail: mode }];
      const priorPath = search(root, v);
      priorPath.slice(0, -1).forEach((current, i) => ev.push({ type: "visited", value: current, detail: priorPath[i + 1] < current ? "go left" : "go right" }));
      const next = mode === "AVL" ? remove(clone(root), v, ev) : removeBST(clone(root), v);
      ev.push({ type: "deleted", value: v });
      commit(next, ev, true);
      setValue("");
      setNotice(`Deleted ${v}; affected ancestors were rebalanced.`);
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not delete this value."); }
  };
  const loadSequence = () => {
    try {
      const vals = parseIntegerSequence(sequence);
      let r: Node | null = null;
      const all: Event[] = [];
      for (const v of vals) { all.push({ type: "insert-start", value: v, detail: mode }); r = insert(r, v, mode === "AVL", all); }
      commit(r, all);
      setNotice(`${vals.length} values loaded as ${mode}.`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Invalid sequence.");
    }
  };
  const randomTree = (kind: "random" | "ascending" | "descending") => {
    const values = Array.from({ length: 10 }, (_, i) => i - 4);
    if (kind === "random") values.sort(() => Math.random() - 0.5);
    if (kind === "descending") values.reverse();
    let next: Node | null = null;
    const ev: Event[] = [];
    for (const v of values) { ev.push({ type: "insert-start", value: v, detail: mode }); next = insert(next, v, mode === "AVL", ev); }
    commit(next, ev);
    setSequence(values.join(", "));
    setNotice(`Generated ${kind} ${mode} sequence.`);
  };
  const undo = () => {
    if (cursor > 0) {
      setCursor(cursor - 1);
      setRoot(clone(history[cursor - 1]));
      setEvents(eventHistory[cursor - 1] ?? []);
      setNotice("Moved back one tree snapshot.");
    }
  };
  const redo = () => {
    if (cursor < history.length - 1) {
      setCursor(cursor + 1);
      setRoot(clone(history[cursor + 1]));
      setEvents(eventHistory[cursor + 1] ?? []);
      setNotice("Moved forward one tree snapshot.");
    }
  };
  const stats = useMemo(
    () => ({ nodes: count(root), h: height(root), sorted: inorder(root) }),
    [root],
  );
  const doSearch = () => {
    let v: number;
    try { v = parseSafeInteger(query); } catch (e) { setNotice(e instanceof Error ? e.message : "Enter an integer to search for."); return; }
    const p = search(root, v);
    setPath(p);
    setNotice(
      p[p.length - 1] === v
        ? `Found ${v} after ${p.length} comparisons.`
        : `${v} was not found. Visited ${p.join(" → ") || "no nodes"}.`,
    );
  };
  const pageTitle = page === "Overview" ? "A closer look at balance." : page;
  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <TreePine size={18} />
          </div>
          <div>
            <b>AVL LAB</b>
            <span>INTERACTIVE LEARNING</span>
          </div>
        </div>
        <div className="session">
          <i /> Session only <span>•</span> unsaved
        </div>
        <nav>
          {nav.map((group) => (
            <section key={group.group}>
              <small className="nav-label">{group.group}</small>
              {group.items.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  onClick={() => go(name)}
                  className={`nav-item ${page === name ? "active" : ""}`}
                >
                  <Icon size={17} />
                  <span>{name}</span>
                  {page === name && <ChevronRight size={15} />}
                </button>
              ))}
            </section>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="version">
            <span className="live-dot" /> Algorithms run in your browser
          </div>
          <button className="nav-item" onClick={() => go("Reference")}>
            <Settings2 size={17} />
            Reference & settings
          </button>
          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <b>Aijaz Ahmed</b>
              <span>2540107@students.au.edu.pk</span>
            </div>
            <HelpCircle size={17} />
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            <span>AVL Interactive Lab</span>
            <ChevronRight size={14} />
            <b>{page}</b>
          </div>
          <div className="top-actions">
            <span className="session-pill">
              <i /> In-memory session
            </span>
            <button
              className="icon-btn"
              aria-label="Toggle theme"
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>
        <div className="content">
          <div className="page-head">
            <div>
              <div className="eyebrow">
                {page === "Overview"
                  ? "DATA STRUCTURES · FIELD GUIDE"
                  : "AVL TREE INTERACTIVE LAB"}
              </div>
              <h1>{pageTitle}</h1>
              <p>
                {page === "Overview"
                  ? "Build intuition for self-balancing trees by making every operation visible."
                  : "Explore the structure, one deliberate operation at a time."}
              </p>
            </div>
            <div className="head-controls">
              <button
                className="button subtle"
                onClick={undo}
                disabled={cursor === 0}
              >
                <Undo2 size={16} />
                Undo
              </button>
              <button
                className="button subtle"
                onClick={redo}
                disabled={cursor >= history.length - 1}
              >
                <Redo2 size={16} />
                Redo
              </button>
              <button
                className="icon-btn"
                aria-label="Reset tree"
                onClick={() => {
                  commit(null);
                  setNotice("Tree cleared.");
                }}
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
          {notice && (
            <div className="notice" role="status">
              <CheckCircle2 size={16} />
              {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}
          {["Tree builder", "Insertion lab", "Deletion lab", "Search & traversals", "Rotation lab"].includes(page) && (
            <div className="lab-tabs" aria-label="Tree tools">
              {([ ["Tree builder", "Build"], ["Insertion lab", "Insert"], ["Deletion lab", "Delete"], ["Search & traversals", "Search & traverse"], ["Rotation lab", "Rotations"] ] as [Page,string][]).map(([destination,label]) => (
                <button key={destination} className={page===destination?"active":""} onClick={()=>go(destination)}>{label}</button>
              ))}
            </div>
          )}
          {page === "Overview" && (
            <>
              <div className="hero-grid">
                <article className="hero-card">
                  <div className="hero-kicker">
                    <span>01</span> THE BALANCED SEARCH TREE
                  </div>
                  <h2>
                    Small height.
                    <br />
                    <em>Better decisions.</em>
                  </h2>
                  <p>
                    An AVL tree keeps every branch in check. Explore insertions,
                    rotations and searches on a tree that responds to every
                    move.
                  </p>
                  <div className="hero-actions">
                    <button
                      className="button primary"
                      onClick={() => go("Learn AVL")}
                    >
                      Start learning <ChevronRight size={16} />
                    </button>
                    <button
                      className="button"
                      onClick={() => go("Tree builder")}
                    >
                      Open visual builder
                    </button>
                  </div>
                  <div className="hero-foot">
                    <span>HEIGHT CONVENTION</span>
                    <span>Empty tree = 0&nbsp; · &nbsp;Leaf = 1</span>
                  </div>
                </article>
                <article className="diagram-card">
                  <div className="card-heading">
                    <div>
                      <span className="eyebrow">A BALANCED EXAMPLE</span>
                      <h3>Every node has a local rule.</h3>
                    </div>
                    <span className="tag green">VALID AVL</span>
                  </div>
                  <TreeView
                    root={demoTree()}
                    selected={null}
                    onSelect={() => {}}
                    compact
                  />
                  <div className="formula">
                    <b>BF</b> = height(left) − height(right)
                    <span>Each node stays within −1 and +1.</span>
                  </div>
                </article>
              </div>
              <OverviewPlayground
                root={root}
                events={events}
                value={value}
                setValue={setValue}
                mode={mode}
                setMode={setMode}
                onInsert={() => add()}
                onReset={() => { commit(null); setNotice("Overview tree cleared."); }}
                setNotice={setNotice}
              />
              <div className="section-row">
                <div>
                  <span className="eyebrow">CHOOSE YOUR NEXT STEP</span>
                  <h2>One structure. Many ways in.</h2>
                </div>
                <button className="text-link" onClick={() => go("Reference")}>
                  View reference <ChevronRight size={15} />
                </button>
              </div>
              <div className="feature-grid">
                {[
                  {
                    n: "01",
                    title: "Build a tree",
                    desc: "Insert values and watch the structure take shape.",
                    p: "Tree builder",
                    icon: GitBranch,
                  },
                  {
                    n: "02",
                    title: "Study rotations",
                    desc: "See the four cases that restore balance.",
                    p: "Rotation lab",
                    icon: ArrowDownUp,
                  },
                  {
                    n: "03",
                    title: "Practice a search",
                    desc: "Follow comparisons through the tree.",
                    p: "Search & traversals",
                    icon: Search,
                  },
                  {
                    n: "04",
                    title: "Work in C++",
                    desc: "Explore implementation with editable code.",
                    p: "Code studio",
                    icon: Code2,
                  },
                ].map((x) => (
                  <button
                    className="feature-card"
                    key={x.n}
                    onClick={() => go(x.p as Page)}
                  >
                    <div className="feature-top">
                      <span>{x.n}</span>
                      <x.icon size={18} />
                    </div>
                    <h3>{x.title}</h3>
                    <p>{x.desc}</p>
                    <ChevronRight className="feature-arrow" size={16} />
                  </button>
                ))}
              </div>
              <div className="quick-start">
                <div>
                  <div className="eyebrow">QUICK START</div>
                  <h3>Try a sequence</h3>
                  <p>Enter integers to construct a tree instantly.</p>
                </div>
                <div className="quick-form">
                  <input
                    value={sequence}
                    onChange={(e) => setSequence(e.target.value)}
                    aria-label="Integer sequence"
                  />
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as "AVL" | "BST")}
                  >
                    <option>AVL</option>
                    <option>BST</option>
                  </select>
                  <button className="button primary" onClick={loadSequence}>
                    <Play size={15} />
                    Visualize
                  </button>
                </div>
              </div>
            </>
          )}
          {(page === "Tree builder" ||
            page === "Insertion lab" ||
            page === "Deletion lab" ||
            page === "Manual builder") && (
            <>
              <div className="workspace-grid">
                <section className="panel tree-panel">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">LIVE TREE · {mode} MODE</span>
                      <h2>Structure</h2>
                    </div>
                    <div className="mode-switch">
                      <button
                        className={mode === "AVL" ? "on" : ""}
                        onClick={() => setMode("AVL")}
                      >
                        AVL
                      </button>
                      <button
                        className={mode === "BST" ? "on" : ""}
                        onClick={() => setMode("BST")}
                      >
                        BST
                      </button>
                    </div>
                  </div>
                  <div className="stats">
                    <div>
                      <b>{stats.nodes}</b>
                      <span>NODES</span>
                    </div>
                    <div>
                      <b>{stats.h}</b>
                      <span>HEIGHT</span>
                    </div>
                    <div>
                      <b>
                        {stats.nodes
                          ? Math.max(...posBalances(root).map(Math.abs))
                          : 0}
                      </b>
                      <span>MAX |BF|</span>
                    </div>
                    <div>
                      <b className={root && validate(root) ? "good" : "muted"}>
                        {!root ? "—" : validate(root) ? "Valid" : "Check"}
                      </b>
                      <span>AVL STATUS</span>
                    </div>
                  </div>
                  <div className="canvas">
                    <TreeView
                      root={root}
                      selected={selected}
                      onSelect={setSelected}
                    />
                    {!root && (
                      <div className="empty-canvas">
                        <GitBranch size={22} />
                        <b>Your tree starts here</b>
                        <span>Insert an integer to create the root node.</span>
                      </div>
                    )}
                  </div>
                  <div className="tree-legend">
                    <span>
                      <i className="legend-node" />
                      Node value
                    </span>
                    <span>h = height</span>
                    <span>bf = balance factor</span>
                    <span className="hint">Select a node to inspect</span>
                  </div>
                </section>
                <aside className="panel controls-panel">
                  <span className="eyebrow">OPERATION</span>
                  <h3>
                    {page === "Deletion lab"
                      ? "Remove a value"
                      : page === "Insertion lab"
                        ? "Insert a value"
                        : page === "Manual builder"
                          ? "Construct manually"
                          : "Build your tree"}
                  </h3>
                  <p className="muted-text">
                    {page === "Manual builder"
                      ? "Use ordered insertions to form the tree; validation reports complete BST and AVL rules."
                      : "Add one integer or a sequence. Duplicate keys are rejected."}
                  </p>
                  <label className="field-label">INTEGER VALUE</label>
                  <div className="input-row">
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        (page === "Deletion lab" ? del() : add())
                      }
                      placeholder="e.g. 42"
                    />
                    <button
                      className="button primary square"
                      onClick={() => (page === "Deletion lab" ? del() : add())}
                    >
                      {page === "Deletion lab" ? (
                        <Trash2 size={16} />
                      ) : (
                        <Plus size={17} />
                      )}
                    </button>
                  </div>
                  {page !== "Deletion lab" && (
                    <>
                      <label className="field-label">VALUE SEQUENCE</label>
                      <textarea
                        rows={3}
                        value={sequence}
                        onChange={(e) => setSequence(e.target.value)}
                        placeholder="10, 20, 30"
                      />
                      <button className="button full" onClick={loadSequence}>
                        Insert sequence <ArrowDownUp size={15} />
                      </button>
                      <div className="random-actions">
                        <button className="button" onClick={() => randomTree("random")}>Random tree</button>
                        <button className="button" onClick={() => randomTree("ascending")}>Ascending</button>
                        <button className="button" onClick={() => randomTree("descending")}>Descending</button>
                      </div>
                    </>
                  )}
                  <div className="divider" />
                  <span className="eyebrow">SELECTED NODE</span>
                  {selected === null ? (
                    <p className="muted-text">
                      Select a node in the canvas to inspect it.
                    </p>
                  ) : (
                    <div className="inspect">
                      <b>{selected}</b>
                      <span>ID {findNode(root, selected)?.id}</span>
                      <span>parent {findParent(root, selected)?.value ?? "root"}</span>
                      <span>depth {nodeDepth(root, selected)}</span>
                      <span>left {findNode(root, selected)?.left?.value ?? "∅"}</span>
                      <span>right {findNode(root, selected)?.right?.value ?? "∅"}</span>
                      <span>height {findNode(root, selected)?.height}</span>
                      <span>
                        balance {bf(findNode(root, selected) ?? null)}
                      </span>
                      <span>subtree {count(findNode(root, selected))} nodes · h{height(findNode(root, selected))}</span>
                      <span>{Math.abs(bf(findNode(root, selected) ?? null)) <= 1 ? "Balanced" : "Unbalanced"}</span>
                      <button onClick={() => setSelected(findParent(root, selected)?.value ?? null)}>Inspect parent</button>
                      <button onClick={() => setSelected(findNode(root, selected)?.left?.value ?? findNode(root, selected)?.right?.value ?? null)}>Inspect child</button>
                      <button onClick={() => setSelected(null)}>
                        Clear selection
                      </button>
                    </div>
                  )}
                  <div className="divider" />
                  <span className="eyebrow">OPERATION HISTORY</span>
                  <div className="event-list">
                    {events
                      .slice(-8)
                      .reverse()
                      .map((ev, i) => (
                        <div className="event" key={`${i}${ev.type}`}>
                          <i className={ev.type} />
                          <span>
                            <b>{eventTitle(ev.type)}</b>
                            {ev.detail ||
                              (ev.value !== undefined ? String(ev.value) : "")}
                          </span>
                        </div>
                      ))}
                    {!events.length && (
                      <div className="muted-text small">
                        Operations will appear here.
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </>
          )}
          {page === "Search & traversals" && (
            <div className="workspace-grid">
              <section className="panel tree-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">PATH EXPLORER</span>
                    <h2>Search a value</h2>
                  </div>
                </div>
                <div className="input-row search-row">
                  <input
                    value={query}
                    type="number"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Integer to find"
                    onKeyDown={(e) => e.key === "Enter" && doSearch()}
                  />
                  <button className="button primary" onClick={doSearch}>
                    <Search size={16} />
                    Search
                  </button>
                </div>
                <TreeView
                  root={root}
                  selected={path[path.length - 1] ?? null}
                  onSelect={setSelected}
                />
                <div className="path-line">
                  <b>VISITED</b>
                  {path.length
                    ? path.join("  →  ")
                    : "Run a search to reveal the comparison path."}
                </div>
              </section>
              <aside className="panel controls-panel">
                <span className="eyebrow">TRAVERSAL ORDER</span>
                <h3>Visit every node</h3>
                <div className="segmented">
                  {(
                    ["Inorder", "Preorder", "Postorder", "Level order"] as const
                  ).map((t) => (
                    <button
                      className={trav === t ? "on" : ""}
                      onClick={() => setTrav(t)}
                      key={t}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="muted-text">
                  {trav === "Inorder"
                    ? "Left, root, right — a BST visits values in sorted order."
                    : trav === "Preorder"
                      ? "Root, left, right — useful for copying a tree."
                      : trav === "Postorder"
                        ? "Left, right, root — useful for deleting a tree."
                        : "Level by level, from the root down."}
                </p>
                <div className="sequence-box">
                  <span>VISIT SEQUENCE</span>
                  <p>
                    {(trav === "Inorder"
                      ? inorder(root)
                      : trav === "Preorder"
                        ? preorder(root)
                        : trav === "Postorder"
                          ? postorder(root)
                          : levelorder(root)
                    ).join(" → ") || "—"}
                  </p>
                </div>
                <button
                  className="button"
                  onClick={() =>
                    setNotice(
                      `${trav}: ${(trav === "Inorder" ? inorder(root) : trav === "Preorder" ? preorder(root) : trav === "Postorder" ? postorder(root) : levelorder(root)).join(" → ") || "empty tree"}`,
                    )
                  }
                >
                  <Play size={15} />
                  Play traversal
                </button>
              </aside>
            </div>
          )}
          {page === "Rotation lab" && (
            <RotationPage
              add={add}
              value={value}
              setValue={setValue}
              root={root}
              setNotice={setNotice}
            />
          )}
          {page === "Code studio" && (
            <div className="code-workspace">
              <div className="panel editor-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">C++17 · EDITABLE TEMPLATE</span>
                    <h2>AVL implementation</h2>
                  </div>
                  <span className="tag">EDITOR ONLY</span>
                </div>
                <Editor
                  height="520px"
                  defaultLanguage="cpp"
                  defaultValue={cpp}
                  theme={dark ? "vs-dark" : "vs"}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    padding: { top: 16 },
                    readOnly: false,
                  }}
                />
                <div className="editor-foot">
                  <span>Code runs nowhere in this browser-only studio.</span>
                  <button
                    className="button small-button"
                    onClick={() =>
                      setNotice(
                        "Execution is not enabled: no sandboxed C++ compiler is bundled. Your code stays in this tab memory only.",
                      )
                    }
                  >
                    Execution details
                  </button>
                </div>
              </div>
              <aside className="panel controls-panel">
                <span className="eyebrow">VISUALIZATION BRIDGE</span>
                <h3>Connect code to a tree</h3>
                <p className="muted-text">
                  Arbitrary C++ cannot be safely inferred by parsing its source.
                  This visualizer uses its own TypeScript AVL engine.
                </p>
                <label className="field-label">TRY THE BUILT-IN ENGINE</label>
                <div className="input-row">
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Insert integer"
                  />
                  <button
                    className="button primary square"
                    onClick={() => add()}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <TreeView
                  root={root}
                  selected={selected}
                  onSelect={setSelected}
                  compact
                />
                <div className="tag amber">C++ EXECUTION UNAVAILABLE</div>
              </aside>
            </div>
          )}
          {page === "C++ generator" && (
            <Generator code={cpp} setNotice={setNotice} />
          )}
          {page === "BST vs AVL" && <CompareLab setNotice={setNotice} />}
          {page === "Testing center" && <TestingCenter setNotice={setNotice} />}
          {page === "Export center" && (
            <ExportCenter root={root} events={events} setNotice={setNotice} />
          )}
          {page === "Challenges" && (
            <div className="challenge-layout">
              <section className="panel challenge-card">
                <div className="challenge-top">
                  <span className="eyebrow">CHALLENGE 01 · BEGINNER</span>
                  <span className="tag">ATTEMPT {attempt + 1}</span>
                </div>
                <h2>Which rotation restores balance?</h2>
                <p>Insert these values into an empty AVL tree, in order:</p>
                <div className="challenge-sequence">
                  30 <span>→</span> 10 <span>→</span> 20
                </div>
                <p className="muted-text">What is the first imbalance case?</p>
                <div className="answer-grid">
                  {["LL", "RR", "LR", "RL"].map((a) => (
                    <button
                      key={a}
                      onClick={() => {
                        if (a === "LR") {
                          setNotice(
                            "Correct. The new value entered the left subtree’s right child: rotate left at 10, then right at 30.",
                          );
                          setAttempt(attempt + 1);
                        } else {
                          setNotice(
                            `${a} is not this pattern. Trace 20: it goes left at 30, then right at 10.`,
                          );
                          setAttempt(attempt + 1);
                        }
                      }}
                    >
                      {a}
                      <small>
                        {a === "LL"
                          ? "left · left"
                          : a === "RR"
                            ? "right · right"
                            : a === "LR"
                              ? "left · right"
                              : "right · left"}
                      </small>
                    </button>
                  ))}
                </div>
                <button
                  className="text-link"
                  onClick={() =>
                    setNotice(
                      "Hint: compare the inserted key with the unbalanced node, then with its child.",
                    )
                  }
                >
                  Get a hint
                </button>
              </section>
              <section className="panel challenge-aside">
                <span className="eyebrow">YOUR TREE SESSION</span>
                <TreeView
                  root={root}
                  selected={null}
                  onSelect={() => {}}
                  compact
                />
                <p>
                  Try building the sequence in the tree builder, then return to
                  check your intuition.
                </p>
                <button className="button" onClick={() => go("Tree builder")}>
                  Open tree builder <ChevronRight size={15} />
                </button>
              </section>
            </div>
          )}
          {page === "Learn AVL" && (
            <Learning
              lesson={lesson}
              setLesson={setLesson}
              level={level}
              setLevel={setLevel}
              go={go}
            />
          )}
          {page === "Complexity" && <Complexity root={root} go={go} />}
          {page === "Reference" && <Reference />}
          <footer className="footer">
            <span>AVL TREE INTERACTIVE LAB</span>
            <span>
              Made by Aijaz Ahmed ·{" "}
              <a href="mailto:2540107@students.au.edu.pk">
                2540107@students.au.edu.pk
              </a>
            </span>
            <span>HEIGHT: EMPTY = 0 · LEAF = 1</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
function demoTree() {
  let r: Node | null = null;
  for (const v of [30, 20, 40, 10, 25, 35, 50]) r = insert(r, v);
  return r;
}
function posBalances(n: Node | null): number[] {
  return n ? [bf(n), ...posBalances(n.left), ...posBalances(n.right)] : [];
}
function findNode(n: Node | null, v: number): Node | null {
  return !n
    ? null
    : n.value === v
      ? n
      : v < n.value
        ? findNode(n.left, v)
        : findNode(n.right, v);
}
function eventTitle(t: string) {
  return (
    (
      {
        "insert-start": "Insert operation",
        "delete-start": "Delete operation",
        created: "Node created",
        visited: "Comparison",
        height: "Height updated",
        rotation: "Rotation",
        deleted: "Node deleted",
      } as Record<string, string>
    )[t] ?? t
  );
}
function RotationPage({
  add,
  value,
  setValue,
  root,
  setNotice,
}: {
  add: (v?: string) => void;
  value: string;
  setValue: (v: string) => void;
  root: Node | null;
  setNotice: (v: string) => void;
}) {
  const [caseNo, setCase] = useState("LL");
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(false);
  const examples: Record<string, number[]> = {
    LL: [30, 20, 10],
    RR: [10, 20, 30],
    LR: [30, 10, 20],
    RL: [10, 30, 20],
  };
  let demo: Node | null = null;
  for (const v of examples[caseNo].slice(0, step >= 2 ? 3 : step >= 1 ? 2 : 1))
    demo = insert(demo, v, false);
  if (step === 3) {
    demo = null;
    for (const v of examples[caseNo]) demo = insert(demo, v, true);
  }
  return (
    <div className="rotation-layout">
      <section className="panel rotation-panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">FOUR CASES · LIVE DEMONSTRATION</span>
            <h2>Rotation simulator</h2>
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={manual}
              onChange={(e) => setManual(e.target.checked)}
            />
            <span>Practice mode</span>
          </label>
        </div>
        <div className="rotation-tabs">
          {["LL", "RR", "LR", "RL"].map((c) => (
            <button
              className={caseNo === c ? "on" : ""}
              onClick={() => {
                setCase(c);
                setStep(0);
              }}
              key={c}
            >
              {c}
              <small>
                {c === "LL"
                  ? "left-left"
                  : c === "RR"
                    ? "right-right"
                    : c === "LR"
                      ? "left-right"
                      : "right-left"}
              </small>
            </button>
          ))}
        </div>
        <div className="rotation-explain">
          <span className="tag amber">{caseNo} CASE</span>
          <h3>
            {caseNo === "LL"
              ? "Left subtree’s left side grew."
              : caseNo === "RR"
                ? "Right subtree’s right side grew."
                : caseNo === "LR"
                  ? "Left subtree’s right side grew."
                  : "Right subtree’s left side grew."}
          </h3>
          <p>
            {caseNo === "LL"
              ? "A single right rotation at the unbalanced root brings the left child up."
              : caseNo === "RR"
                ? "A single left rotation at the unbalanced root brings the right child up."
                : caseNo === "LR"
                  ? "First rotate left at the left child; then rotate right at the unbalanced root."
                  : "First rotate right at the right child; then rotate left at the unbalanced root."}
          </p>
        </div>
        <TreeView root={demo} selected={null} onSelect={() => {}} />
        <div className="rotation-controls">
          <button
            className="button"
            onClick={() => setStep(Math.max(0, step - 1))}
          >
            Previous
          </button>
          <span>Step {step + 1} of 4</span>
          <button
            className="button primary"
            onClick={() => setStep(Math.min(3, step + 1))}
          >
            Next step <ChevronRight size={15} />
          </button>
        </div>
        {step >= 3 && (
          <div className="notice">
            Balanced root: 20. The BST order is preserved.
          </div>
        )}
      </section>
      <aside className="panel controls-panel">
        <span className="eyebrow">PRACTICE WITH YOUR TREE</span>
        <h3>
          {manual
            ? "Add values, then inspect the imbalance"
            : "Build an example"}
        </h3>
        <p className="muted-text">
          {manual
            ? "Enter values into the shared tree and try a rotation case. The AVL engine remains available in the builder."
            : "The simulator steps through a deterministic example. The live tree on this session remains yours."}
        </p>
        <div className="input-row">
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Integer"
          />
          <button className="button primary square" onClick={() => add()}>
            <Plus size={16} />
          </button>
        </div>
        <TreeView root={root} selected={null} onSelect={() => {}} compact />
        <button
          className="button full"
          onClick={() =>
            setNotice(
              "Apply the identified rotation by rebuilding the sequence in BST mode, then inspect the AVL result in AVL mode.",
            )
          }
        >
          Rotation guidance
        </button>
      </aside>
    </div>
  );
}
function Generator({
  code,
  setNotice,
}: {
  code: string;
  setNotice: (s: string) => void;
}) {
  return (
    <div className="generator-layout">
      <section className="panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">COMPLETE IMPLEMENTATION</span>
            <h2>AVL insertion in C++17</h2>
          </div>
          <button
            className="button"
            onClick={() => {
              void navigator.clipboard?.writeText(code);
              setNotice("C++ source copied to clipboard.");
            }}
          >
            <Copy size={15} />
            Copy code
          </button>
        </div>
        <pre className="code-block">{code}</pre>
        <div className="editor-foot">
          <span>Example inserts 30, 20, 10, 25, 28 and prints inorder.</span>
          <button
            className="button small-button"
            onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([code], { type: "text/plain" }),
              );
              a.download = "avl_insert.cpp";
              a.click();
              URL.revokeObjectURL(a.href);
            }}
          >
            Download .cpp
          </button>
        </div>
      </section>
      <aside className="panel controls-panel">
        <span className="eyebrow">IN THIS TEMPLATE</span>
        {[
          "AVL node and height",
          "Left and right rotation",
          "All four insertion cases",
          "Duplicate key policy",
          "Inorder traversal",
          "Sample main function",
        ].map((x) => (
          <div className="check-row" key={x}>
            <CheckCircle2 size={16} />
            {x}
          </div>
        ))}
        <p className="muted-text">
          Deletion is available in the interactive engine. This downloadable
          template focuses on insertion and rotations.
        </p>
      </aside>
    </div>
  );
}
function Learning({
  lesson,
  setLesson,
  level,
  setLevel,
  go,
}: {
  lesson: number;
  setLesson: (n: number) => void;
  level: string;
  setLevel: (s: "Beginner" | "Standard" | "Technical") => void;
  go: (p: Page) => void;
}) {
  const topics = [
    "Tree foundations",
    "Binary search trees",
    "Height and depth",
    "Balance factor",
    "AVL invariants",
    "LL rotation",
    "RR rotation",
    "LR rotation",
    "RL rotation",
    "AVL insertion",
    "AVL deletion",
    "Search and traversal",
    "Time complexity",
    "C++ implementation",
  ];
  const title = topics[lesson];
  return (
    <div className="learning-layout">
      <aside className="panel lesson-nav">
        <span className="eyebrow">FIELD GUIDE · 14 TOPICS</span>
        {topics.map((t, i) => (
          <button
            className={lesson === i ? "on" : ""}
            onClick={() => setLesson(i)}
            key={t}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {t}
          </button>
        ))}
      </aside>
      <article className="panel lesson-body">
        <div className="panel-head">
          <span className="tag">
            LESSON {String(lesson + 1).padStart(2, "0")}
          </span>
          <select
            value={level}
            onChange={(e) =>
              setLevel(e.target.value as "Beginner" | "Standard" | "Technical")
            }
          >
            <option>Beginner</option>
            <option>Standard</option>
            <option>Technical</option>
          </select>
        </div>
        <span className="eyebrow">{level.toUpperCase()} EXPLANATION</span>
        <h2>{title}</h2>
        <p>
          {lesson < 3
            ? "A binary tree stores values in nodes connected by edges. Each node can have a left child and a right child. In a binary search tree, every key in the left subtree is smaller and every key in the right subtree is larger."
            : lesson < 9
              ? "An AVL tree is a binary search tree that also constrains local height differences. The balance factor is height(left) − height(right). At every node it must be −1, 0 or +1. When insertion or deletion violates this rule, a rotation repairs the shape while preserving sorted order."
              : "AVL operations follow one search path and update heights on the way back up. The four rotation cases depend on which child path made the subtree heavy. AVL height grows logarithmically with the number of nodes, so search, insertion and deletion take O(log n) time."}
        </p>
        <div className="lesson-callout">
          <b>HEIGHT CONVENTION</b>
          <p>
            An empty subtree has height 0; a leaf node has height 1. Therefore
            BF(node) = height(left) − height(right).
          </p>
        </div>
        <div className="lesson-visual">
          <TreeView
            root={demoTree()}
            selected={null}
            onSelect={() => {}}
            compact
          />
        </div>
        <div className="knowledge">
          <span className="eyebrow">KNOWLEDGE CHECK</span>
          <h3>
            For node 30, if the left subtree has height 2 and the right has
            height 1, what is its balance factor?
          </h3>
          {["−1", "0", "+1"].map((x, i) => (
            <button
              key={x}
              onClick={(e) => {
                const el = e.currentTarget;
                el.classList.toggle(i === 2 ? "correct" : "incorrect");
              }}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="lesson-footer">
          <button
            className="button"
            disabled={!lesson}
            onClick={() => setLesson(lesson - 1)}
          >
            Previous
          </button>
          <button
            className="button primary"
            onClick={() =>
              lesson < topics.length - 1
                ? setLesson(lesson + 1)
                : go("Tree builder")
            }
          >
            {lesson < topics.length - 1 ? "Next lesson" : "Practice in builder"}{" "}
            <ChevronRight size={15} />
          </button>
        </div>
      </article>
    </div>
  );
}
function Complexity({
  root,
  go,
}: {
  root: Node | null;
  go: (p: Page) => void;
}) {
  const rows = [
    ["Search", "O(log n)", "O(log n)", "O(n)"],
    ["Insert", "O(log n)", "O(log n)", "O(n)"],
    ["Delete", "O(log n)", "O(log n)", "O(n)"],
    ["Single rotation", "O(1)", "O(1)", "O(1)"],
    ["Auxiliary recursion", "O(log n)", "O(log n)", "O(n)"],
  ];
  return (
    <div className="complexity-layout">
      <section className="panel">
        <span className="eyebrow">GROWTH RATE COMPARISON</span>
        <h2>Height is the difference.</h2>
        <p className="muted-text">
          AVL enforces a logarithmic height bound by restoring local balance
          after insertions and deletions. A plain BST can become a chain when
          values arrive in sorted order.
        </p>
        <div className="complexity-table">
          <div className="table-row table-head">
            <b>OPERATION</b>
            <b>AVL</b>
            <b>BST · AVG</b>
            <b>BST · WORST</b>
          </div>
          {rows.map((row) => (
            <div className="table-row" key={row[0]}>
              {row.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          ))}
        </div>
        <div className="lesson-callout">
          <b>WHY LOGARITHMIC?</b>
          <p>
            AVL’s minimum-node recurrence is N(h) = 1 + N(h−1) + N(h−2), which
            grows at least as fast as the Fibonacci sequence. Therefore height
            is O(log n).
          </p>
        </div>
        <button className="button" onClick={() => go("Tree builder")}>
          Compare with your tree <ChevronRight size={15} />
        </button>
      </section>
      <aside className="panel controls-panel">
        <span className="eyebrow">CURRENT SESSION</span>
        <div className="big-stat">
          {count(root)}
          <span>nodes</span>
        </div>
        <p>
          Tree height: {height(root)}. A height of 0 means the tree is empty.
        </p>
        <div className="bar-chart">
          <div style={{ height: `${Math.max(6, height(root) * 28)}px` }} />
          <div
            style={{
              height: `${Math.max(18, Math.ceil(Math.log2(count(root) + 1)) * 28)}px`,
            }}
          />
        </div>
        <div className="chart-legend">
          <span>Current tree</span>
          <span>Balanced height estimate</span>
        </div>
        <p className="muted-text">
          For this tree size, ⌈log₂(n + 1)⌉ ={" "}
          {Math.ceil(Math.log2(count(root) + 1))}.
        </p>
      </aside>
    </div>
  );
}
function CompareLab({ setNotice }: { setNotice: (s: string) => void }) {
  const [input, setInput] = useState("10, 20, 30, 40, 50, 25");
  const [values, setValues] = useState<number[]>([]);
  const [bst, setBst] = useState<Node | null>(null);
  const [avl, setAvl] = useState<Node | null>(null);
  const [rotationCount, setRotationCount] = useState(0);
  const run = () => {
    let list: number[];
    try { list = parseIntegerSequence(input); } catch (e) { setNotice(e instanceof Error ? e.message : "Enter integers separated by commas or spaces."); return; }
    if (new Set(list).size !== list.length) { setNotice("Enter unique integers separated by commas or spaces."); return; }
    let a: Node | null = null, b: Node | null = null, rotations = 0;
    for (const v of list) { a = insert(a, v, false); const ev: Event[] = []; b = insert(b, v, true, ev); rotations += ev.filter((e) => e.type === "rotation").length; }
    setValues(list); setBst(a); setAvl(b); setRotationCount(rotations);
  };
  const searched = values.length ? values[values.length - 1] : 25;
  const bp = search(bst, searched), ap = search(avl, searched);
  return <div className="compare-page"><section className="panel compare-toolbar"><div><span className="eyebrow">SAME INPUT · TWO POLICIES</span><h2>Compare BST and AVL</h2><p className="muted-text">Tree height and path length are structural counts, not execution-time benchmarks.</p></div><div className="input-row"><input value={input} onChange={e=>setInput(e.target.value)} aria-label="Comparison sequence"/><button className="button primary" onClick={run}>Compare <ArrowDownUp size={15}/></button></div></section><div className="compare-grid"><section className="panel"><div className="panel-head"><h3>Binary search tree</h3><span className="tag">NO ROTATIONS</span></div><TreeView root={bst} selected={null} onSelect={()=>{}} compact/><MetricStrip root={bst}/><p className="muted-text">Search {searched}: {bp.join(" → ") || "—"} ({bp.length} comparisons)</p></section><section className="panel"><div className="panel-head"><h3>AVL tree</h3><span className="tag green">{rotationCount} ROTATION STEPS</span></div><TreeView root={avl} selected={null} onSelect={()=>{}} compact/><MetricStrip root={avl}/><p className="muted-text">Search {searched}: {ap.join(" → ") || "—"} ({ap.length} comparisons)</p></section></div><div className="panel compare-note"><b>What changed?</b><span>The BST keeps insertion order and can become a chain for sorted input. AVL rotations maintain balance, which bounds search, insertion and deletion height by O(log n). This comparison counts node visits and rotations; it does not claim measured time.</span></div></div>;
}
function MetricStrip({root}:{root:Node|null}) { return <div className="metric-strip"><span>{count(root)} nodes</span><span>{internalCount(root)} internal</span><span>height {height(root)}</span><span>{leafCount(root)} leaves</span><span>range {findMin(root) ?? "—"} … {findMax(root) ?? "—"}</span><span>avg path {averageSearchPath(root).toFixed(2)}</span></div>; }
function TestingCenter({setNotice}:{setNotice:(s:string)=>void}) {
 const [input,setInput]=useState("30, 20, 10, 25, 28, 40, 50"); const [report,setReport]=useState<string[]>([]); const [passed,setPassed]=useState<boolean|null>(null);
 const run=()=>{let seq:number[];try{seq=parseIntegerSequence(input);}catch(e){setNotice(e instanceof Error?e.message:"Test sequence must contain only integers.");return;}let r:Node|null=null;const out:string[]=[];let ok=true;const seen=new Set<number>();for(const v of seq){if(seen.has(v)){out.push(`ERROR duplicate key ${v} rejected`);ok=false;continue;}seen.add(v);r=insert(r,v,true);const bst=validateBST(r),avl=validate(r),nodes=count(r),valid=bst&&avl&&nodes===seen.size;out.push(`${valid?"PASS":"FAIL"} after insert ${v}: BST ${bst?"valid":"invalid"}; AVL ${avl?"valid":"invalid"}; ${nodes} nodes`);ok&&=valid;}setReport(out);setPassed(ok);setNotice(ok?`${seq.length} insertion checks passed.`:"Validation reported a failure.");};
 const stress=()=>{let r:Node|null=null;const seen=new Set<number>();let ok=true;let seed=12345;for(let i=0;i<300;i++){seed=(seed*1103515245+12345)&0x7fffffff;const v=(seed%2001)-1000;if(seen.has(v))continue;seen.add(v);r=insert(r,v,true);if(!validate(r)||count(r)!==seen.size){ok=false;break;}}for(const v of Array.from(seen).slice(0,100)){r=remove(r,v);seen.delete(v);if(!validate(r)||count(r)!==seen.size){ok=false;break;}}setPassed(ok);setReport([`${ok?"PASS":"FAIL"} deterministic stress run`,`${seen.size} nodes remain after insertions and deletions`,"After each operation: BST order, stored height and AVL balance validated."]);setNotice(ok?"Stress validation passed.":"Stress validation found an invariant violation.");};
 return <div className="testing-layout"><section className="panel"><span className="eyebrow">LOCAL INVARIANT CHECKS</span><h2>Tree testing center</h2><p className="muted-text">Validate each AVL insertion and run a deterministic in-memory stress sequence. Duplicate keys are reported as errors.</p><label className="field-label">CUSTOM INPUT SEQUENCE</label><textarea rows={3} value={input} onChange={e=>setInput(e.target.value)}/><div className="test-actions"><button className="button primary" onClick={run}><CheckCircle2 size={15}/>Run sequence</button><button className="button" onClick={stress}>Run 300-step stress test</button><button className="button" onClick={()=>setInput("-5, -1, 0, 4, 9")}>Negative & zero case</button><button className="button" onClick={()=>setInput("7, 7, 7")}>Duplicate case</button></div>{passed!==null&&<div className={`validation-banner ${passed?"pass":"fail"}`}>{passed?"All checked invariants hold":"Validation reported a failure"}</div>}<div className="validation-report">{report.map((line,i)=><div key={i}>{line}</div>)}</div></section><aside className="panel"><span className="eyebrow">VALIDATION RULES</span>{["Strict BST ordering","Stored heights match child heights","Every balance factor is −1, 0, or +1","Node count matches unique keys","No duplicate key acceptance"].map(x=><div className="check-row" key={x}><CheckCircle2 size={16}/>{x}</div>)}<p className="muted-text">Tests run locally in the browser. Stress sequence uses a fixed seed for repeatable results.</p></aside></div>;
}
function ExportCenter({root,events,setNotice}:{root:Node|null;events:Event[];setNotice:(s:string)=>void}) {
 const download=(name:string,content:string,type:string)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href);setNotice(`${name} exported locally.`);};
 const svg=()=>{const p=flatten(root),w=Math.max(560,(p.length+1)*74),h=Math.max(270,(height(root)+1)*84);const edges=p.filter(x=>x.parent).map(({n,parent})=>{const a=p.find(x=>x.n===parent)!;const b=p.find(x=>x.n===n)!;return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#9aa4b2" stroke-width="2"/>`;}).join("");const nodes=p.map(({n,x,y})=>`<g><circle cx="${x}" cy="${y}" r="24" fill="white" stroke="#2563eb" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-family="monospace" font-size="13">${n.value}</text><text x="${x}" y="${y+41}" text-anchor="middle" font-family="monospace" font-size="9">h${n.height} · bf${bf(n)}</text></g>`).join("");return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#fafaf9"/>${edges}${nodes}</svg>`;};
 return <div className="export-grid"><section className="panel"><span className="eyebrow">LOCAL FILES · NO PERSISTENCE</span><h2>Export your session</h2><p className="muted-text">Exports are generated in this tab and downloaded to your device.</p><div className="export-actions"><button className="button primary" disabled={!root} onClick={()=>download("avl-tree.svg",svg(),"image/svg+xml")}><FileCode2 size={16}/>Download tree SVG</button><button className="button" disabled={!root} onClick={()=>download("avl-tree.txt",`Inorder: ${inorder(root).join(", ")}\nPreorder: ${preorder(root).join(", ")}\nLevel order: ${levelorder(root).join(", ")}\nHeight: ${height(root)}\nNodes: ${count(root)}`,"text/plain")}><Copy size={16}/>Tree summary</button><button className="button" onClick={()=>download("avl-operation-history.json",JSON.stringify(events,null,2),"application/json")}><Activity size={16}/>Operation history JSON</button><button className="button" onClick={()=>window.print()}><FileCode2 size={16}/>Print this page</button></div><div className="divider"/><span className="eyebrow">CURRENT TREE PREVIEW</span><TreeView root={root} selected={null} onSelect={()=>{}} compact/></section><aside className="panel"><span className="eyebrow">SESSION SUMMARY</span><MetricStrip root={root}/><p className="muted-text">SVG includes node values, height and balance labels. Tree and operation data remain in memory until refresh.</p></aside></div>;
}
function Reference() {
  return (
    <div className="reference-grid">
      {[
        {
          title: "Node height",
          body: "Height of an empty tree is 0. A leaf is height 1. A node’s height is 1 + max(left height, right height).",
        },
        {
          title: "Balance factor",
          body: "BF(node) = height(left) − height(right). AVL invariant: every node has BF in {−1, 0, +1}.",
        },
        {
          title: "Rotation cases",
          body: "LL → rotate right. RR → rotate left. LR → rotate left at child, then right. RL → rotate right at child, then left.",
        },
        {
          title: "Duplicate values",
          body: "The interactive TypeScript engine rejects duplicate keys and leaves the existing tree unchanged.",
        },
        {
          title: "Session model",
          body: "Tree, code and challenge state live only in React memory. Refreshing the page starts a new session. No account or backend is used.",
        },
        {
          title: "C++ execution",
          body: "The editor offers syntax highlighting but does not compile or run C++. No student code is uploaded or executed.",
        },
      ].map((x, i) => (
        <article className="panel ref-card" key={x.title}>
          <span className="eyebrow">
            REFERENCE {String(i + 1).padStart(2, "0")}
          </span>
          <h3>{x.title}</h3>
          <p>{x.body}</p>
        </article>
      ))}
    </div>
  );
}
export default App;
