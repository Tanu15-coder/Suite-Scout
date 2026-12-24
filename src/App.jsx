import { useEffect, useMemo, useState } from "react";
import { useSaved } from "./lib/store.js";
import { REPO } from "./lib/issues.js";
import Icon from "./components/Icon.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import Home from "./pages/Home.jsx";
import Start from "./pages/Start.jsx";
import Explore from "./pages/Explore.jsx";
import Keyword from "./pages/Keyword.jsx";
import Gaps from "./pages/Gaps.jsx";
import Build from "./pages/Build.jsx";
import Review from "./pages/Review.jsx";
import Quiz from "./pages/Quiz.jsx";
import Hunt from "./pages/Hunt.jsx";

const PAGES = [["start", "Start here"], ["hunt", "Bug Hunt"], ["explore", "Explore"], ["gaps", "Gaps"], ["build", "Build a test"], ["review", "Review"], ["quiz", "Quiz"]];

function useRoute() {
  const read = () => location.hash.slice(1) || "home";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => { setRoute(read()); window.scrollTo(0, 0); };
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

async function load(name) {
  const response = await fetch(`./data/${name}.json`);
  if (!response.ok) throw new Error(`Could not load ${name}.json`);
  return response.json();
}

export default function App() {
  const route = useRoute();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useSaved("version", 0);
  const [draft, setDraft] = useSaved("draft", null);

  useEffect(() => {
    Promise.all([load("suite"), load("issues")])
      .then(([suite, issues]) => setData({ ...suite, issues }))
      .catch((e) => setError(e.message));
  }, []);

  // One flat list of gaps, used by the Home, Explore and Gaps pages.
  const gaps = useMemo(() => (data?.topics ?? []).flatMap((topic) => [
    ...topic.gaps.map((gap) => ({ ...gap, topic, item: null })),
    ...topic.cases.flatMap((item) => item.gaps.map((gap) => ({ ...gap, topic, item }))),
  ]), [data]);

  if (error) return <p className="band">{error}. Refresh the page to try again.</p>;
  if (!data) return <p className="band">Loading the test suite…</p>;

  const startDraft = (next) => { setDraft(next); location.hash = "build"; };
  const shared = { data, gaps, version, setVersion, startDraft };
  const topic = route.startsWith("keyword-") && data.topics.find((t) => `keyword-${t.id}` === route);
  const page = topic ? "explore" : route;

  return (
    <>
      <header className="top">
        <a className="brand" href="#home"><Icon name="compass" size={20} />Suite Scout</a>
        <nav aria-label="Main">
          {PAGES.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined}>{label}</a>)}
        </nav>
        <ThemeToggle />
      </header>
      <main>
        {topic ? <Keyword key={topic.id} topic={topic} {...shared} />
          : route === "start" ? <Start />
          : route === "hunt" ? <Hunt {...shared} />
          : route === "explore" ? <Explore {...shared} />
          : route === "gaps" ? <Gaps {...shared} />
          : route === "build" ? <Build {...shared} draft={draft} setDraft={setDraft} />
          : route === "review" ? <Review {...shared} />
          : route === "quiz" ? <Quiz {...shared} />
          : <Home {...shared} />}
      </main>
      <footer className="foot">
        <p><Icon name="compass" /><strong>Suite Scout</strong> · A workspace for JSON Schema tests</p>
        <p><a href="https://json-schema.org/docs">JSON Schema docs<Icon name="external" size={13} /></a><a href={REPO}>GitHub<Icon name="external" size={13} /></a></p>
        <small>An independent project, not an official JSON Schema site. Test data: JSON Schema Test Suite (MIT), copy {data.meta.commit}, {data.meta.built}.</small>
      </footer>
    </>
  );
}
