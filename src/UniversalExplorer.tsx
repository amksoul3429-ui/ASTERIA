import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Compass, ExternalLink, Filter, Globe2, Search } from "lucide-react";
import type { Page } from "./core/navigation";
import type { Data, Item } from "./core/appData";
import type { RecordPage } from "./core/records";
import { normalizeKnowledgeCourse } from "./core/knowledge";
import { createUniversalKnowledgeCourses } from "./core/knowledgeCatalog";
import "./universal-explorer.css";

export type ExplorerTarget = {
  page: Page;
  item?: Item;
  recordPage?: RecordPage;
  courseId?: string;
  lessonId?: string;
  videoId?: string;
};

type Result = {
  id: string;
  title: string;
  detail: string;
  kind: string;
  page: Page;
  done?: boolean;
  searchText: string;
  target: ExplorerTarget;
};

type Props = {
  data: Data;
  onNavigate?: (page: Page) => void;
  onOpenTarget?: (target: ExplorerTarget) => void;
};

const MODULES: { title: string; page: Page; description: string; keywords: string[]; group: string }[] = [
  { title: "Command Center", page: "Overview", description: "Daily priorities, progress, focus and active work.", keywords: ["dashboard", "today", "focus", "progress", "overview"], group: "Plan & execute" },
  { title: "Mission Control", page: "Missions", description: "Create, organize, prioritize and complete missions.", keywords: ["mission", "task", "deadline", "priority", "execution"], group: "Plan & execute" },
  { title: "Daily Planner", page: "Planner", description: "Calendar, time blocks, planned tasks and daily scheduling.", keywords: ["calendar", "schedule", "time", "routine", "plan"], group: "Plan & execute" },
  { title: "Dream Life & Vision", page: "Dream Life", description: "Long-term goals, life areas, milestones and direction.", keywords: ["vision", "dream", "future", "milestone", "goal"], group: "Plan & execute" },
  { title: "Personal Evolution", page: "Evolution", description: "Habits, discipline, skills and measurable personal growth.", keywords: ["habit", "discipline", "skill", "growth", "consistency"], group: "Learn & grow" },
  { title: "Knowledge Library", page: "Knowledge", description: "Subjects, structured courses, lessons, revision and mastery.", keywords: ["course", "subject", "study", "learn", "lesson", "revision"], group: "Learn & grow" },
  { title: "Learning Intelligence", page: "Tutor", description: "Structured explanations, practice and knowledge assessment.", keywords: ["tutor", "quiz", "practice", "assessment", "mastery"], group: "Learn & grow" },
  { title: "Video Learning Studio", page: "Videos", description: "Find, organize, annotate and track educational video lessons.", keywords: ["video", "youtube", "watch", "lecture", "tutorial"], group: "Learn & grow" },
  { title: "Rewards & Achievements", page: "Rewards", description: "XP, credits, achievements, personal rewards and unlocks.", keywords: ["reward", "achievement", "xp", "credits", "unlock", "level"], group: "Manage & review" },
  { title: "Personal Journal", page: "Journal", description: "Reflections, experiences, mood and personal notes.", keywords: ["journal", "diary", "reflection", "notes"], group: "Manage & review" },
  { title: "System Reports", page: "Reports", description: "Activity history, trends and measurable progress.", keywords: ["report", "analytics", "statistics", "history"], group: "Manage & review" },
  { title: "Settings & Security", page: "Settings", description: "Appearance, privacy, data and backup controls.", keywords: ["settings", "backup", "restore", "privacy", "security", "data"], group: "Manage & review" },
  { title: "Universal Explorer", page: "Explore", description: "Search across modules, tools, learning paths and personal records.", keywords: ["explorer", "universal search", "discover", "find"], group: "System" },
];

const FEATURES: { title: string; detail: string; page: Page; keywords: string[] }[] = [
  { title: "Mission priorities & deadlines", detail: "Organize work by priority, status and due date.", page: "Missions", keywords: ["priority", "deadline", "due date", "mission"] },
  { title: "Task calendar & time blocks", detail: "Plan work across days, dates and time slots.", page: "Planner", keywords: ["calendar", "time block", "schedule", "task"] },
  { title: "Goal milestones", detail: "Break long-term goals into measurable steps.", page: "Dream Life", keywords: ["milestone", "goal", "target"] },
  { title: "Habits, check-ins & streaks", detail: "Record recurring practices and monitor consistency.", page: "Evolution", keywords: ["habit", "streak", "discipline", "routine"] },
  { title: "Course lessons & curriculum", detail: "Explore structured course content from fundamentals onward.", page: "Knowledge", keywords: ["lesson", "curriculum", "course", "study"] },
  { title: "Knowledge assessments", detail: "Use lesson questions, assessments and revision checks.", page: "Knowledge", keywords: ["quiz", "assessment", "test", "revision"] },
  { title: "Spaced revision & mastery", detail: "Review completed lessons with scheduled recall practice.", page: "Knowledge", keywords: ["spaced repetition", "revision", "mastery", "review"] },
  { title: "Learning pathways", detail: "Follow courses connected by prerequisite relationships.", page: "Knowledge", keywords: ["pathway", "prerequisite", "learning path", "sequence"] },
  { title: "Video discovery & tracking", detail: "Discover lessons and track saved, in-progress and watched videos.", page: "Videos", keywords: ["youtube", "video", "watched", "saved", "lesson"] },
  { title: "XP, credits & unlocks", detail: "Review progression and earned rewards.", page: "Rewards", keywords: ["xp", "credits", "unlock", "level", "reward"] },
  { title: "Journal search", detail: "Revisit entries, reflections and recorded moods.", page: "Journal", keywords: ["journal", "reflection", "entry", "mood"] },
  { title: "Progress reports", detail: "Review activity and progress history.", page: "Reports", keywords: ["report", "analytics", "history", "progress"] },
  { title: "Backup, import & restore", detail: "Create portable backups and restore your saved data.", page: "Settings", keywords: ["backup", "restore", "export", "import"] },
  { title: "Appearance & themes", detail: "Switch between the dark and light appearance.", page: "Settings", keywords: ["theme", "dark", "light", "appearance"] },
  { title: "Browser notifications", detail: "Manage notification permission for ASTERIA.", page: "Settings", keywords: ["notification", "alert", "permission"] },
  { title: "Installable app", detail: "Install ASTERIA when the browser supports the PWA install prompt.", page: "Settings", keywords: ["pwa", "install", "android", "app"] },
];

const TOPICS = ["Astronomy", "Cosmology", "Quantum mechanics", "Mathematics", "Computer science", "Artificial intelligence", "World history", "Philosophy", "Psychology", "Economics", "Earth science", "Literature", "Engineering", "Neuroscience", "Ecology", "Ethics"];

const textOf = (value: unknown) => typeof value === "string" ? value : value == null ? "" : String(value);
const deepText = (value: unknown) => {
  try { return JSON.stringify(value).replace(/[{}[\]"]/g, " ").replace(/[,]/g, " "); }
  catch { return textOf(value); }
};

function makeResult(
  id: string,
  title: string,
  detail: string,
  kind: string,
  page: Page,
  payload: unknown,
  target: ExplorerTarget,
  done = false,
  keywords: string[] = [],
): Result {
  return {
    id, title, detail, kind, page, done,
    searchText: [title, detail, kind, page, ...keywords, deepText(payload)].join(" ").toLocaleLowerCase(),
    target,
  };
}

function collectionResults(
  records: Item[],
  kind: string,
  page: Page,
  recordPage?: RecordPage,
): Result[] {
  return records.map(record => {
    const title = textOf(record.title) || kind;
    const detail = textOf(record.description) || textOf(record.content) || textOf(record.notes) || textOf(record.subject) || textOf(record.category) || "Saved in your ASTERIA workspace";
    return makeResult(
      kind + ":" + record.id,
      title,
      detail,
      kind,
      page,
      record,
      { page, ...(recordPage ? { recordPage, item: record } : {}) },
      Boolean(record.done) || record.status === "Completed" || record.status === "Watched",
      [textOf(record.category), textOf(record.subject), textOf(record.status), textOf(record.priority)],
    );
  });
}

export default function UniversalExplorer({ data, onNavigate, onOpenTarget }: Props) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "modules" | "records" | "knowledge" | "videos" | "discover">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [external, setExternal] = useState<{ title: string; snippet: string; url: string }[]>([]);
  const [searched, setSearched] = useState("");
  const [expanded, setExpanded] = useState(false);

  const modules = useMemo<Result[]>(() => MODULES.map(item => makeResult(
    "module:" + item.page, item.title, item.description, item.group, item.page,
    item, { page: item.page }, false, item.keywords,
  )), []);

  const features = useMemo<Result[]>(() => FEATURES.map(item => makeResult(
    "feature:" + item.title, item.title, item.detail, "Tool & feature", item.page,
    item, { page: item.page }, false, item.keywords,
  )), []);

  const records = useMemo<Result[]>(() => [
    ...collectionResults(data.missions || [], "Mission", "Missions", "Missions"),
    ...collectionResults(data.tasks || [], "Planner task", "Planner", "Planner"),
    ...collectionResults(data.goals || [], "Life goal", "Dream Life", "Dream Life"),
    ...collectionResults(data.evolution || [], "Evolution record", "Evolution"),
    ...collectionResults(data.rewards || [], "Reward", "Rewards", "Rewards"),
    ...collectionResults(data.journal || [], "Journal entry", "Journal", "Journal"),
    ...collectionResults(data.activity || [], "Activity record", "Reports"),
  ], [data.missions, data.tasks, data.goals, data.evolution, data.rewards, data.journal, data.activity]);

  // Index the complete built-in curriculum even before the Knowledge Library has been opened.
  // Saved lesson progress and custom courses are layered over the catalogue without losing content.
  const seedCourses = useMemo(() => createUniversalKnowledgeCourses(), []);
  const courses = useMemo(() => {
    const saved = (data.knowledge || []).map(normalizeKnowledgeCourse).filter((course): course is NonNullable<typeof course> => !!course);
    const savedById = new Map(saved.map(course => [course.id, course]));
    const seedIds = new Set(seedCourses.map(course => course.id));
    const catalogue = seedCourses.map(seed => {
      const previous = savedById.get(seed.id);
      if (!previous) return seed;
      const savedLessons = new Map(previous.lessons.map(lesson => [lesson.id, lesson]));
      return {
        ...seed,
        ...previous,
        lessons: seed.lessons.map(lesson => {
          const savedLesson = savedLessons.get(lesson.id);
          return savedLesson ? { ...lesson, ...savedLesson, content: lesson.content || savedLesson.content, summary: lesson.summary || savedLesson.summary } : lesson;
        }),
      };
    });
    return [...catalogue, ...saved.filter(course => !seedIds.has(course.id))];
  }, [data.knowledge, seedCourses]);

  const learning = useMemo<Result[]>(() => {
    const byId = new Map(courses.map(course => [course.id, course]));
    const courseResults = courses.map(course => makeResult(
      "course:" + course.id,
      course.title,
      course.description || course.subject || "Course in the Knowledge Library",
      "Knowledge course",
      "Knowledge",
      course,
      { page: "Knowledge", courseId: course.id },
      course.done,
      [course.subject, course.level, ...course.objectives],
    ));
    const lessonResults = courses.flatMap(course => course.lessons.map(lesson => makeResult(
      "lesson:" + course.id + ":" + lesson.id,
      lesson.title,
      lesson.summary || course.title,
      "Course lesson · " + course.title,
      "Knowledge",
      { course, lesson },
      { page: "Knowledge", courseId: course.id, lessonId: lesson.id },
      lesson.done,
      [course.subject, course.level, course.title, ...lesson.objectives, lesson.question?.prompt || "", ...(lesson.question?.options || []), ...(lesson.resources || []).map(resource => resource.label + " " + resource.url)],
    )));
    const pathways = courses.filter(course => !!course.prerequisiteCourseId).map(course => {
      const prerequisite = byId.get(course.prerequisiteCourseId);
      const title = (prerequisite?.title || "Prerequisite course") + " → " + course.title;
      return makeResult(
        "pathway:" + course.id,
        title,
        "Learning pathway · complete the prerequisite to progress to this course.",
        "Learning pathway",
        "Knowledge",
        course,
        { page: "Knowledge", courseId: course.id },
        course.unlocked,
        [course.subject, course.level, prerequisite?.title || "", "prerequisite", "pathway"],
      );
    });
    return [...courseResults, ...pathways, ...lessonResults];
  }, [courses]);

  const videos = useMemo<Result[]>(() => collectionResults(
    data.videos || [],
    "Video lesson",
    "Videos",
  ).map(result => ({
    ...result,
    detail: [result.detail, (data.videos || []).find(video => "Video lesson:" + video.id === result.id)?.provider,
      (data.videos || []).find(video => "Video lesson:" + video.id === result.id)?.subject,
      (data.videos || []).find(video => "Video lesson:" + video.id === result.id)?.status].filter(Boolean).join(" · "),
    searchText: result.searchText + " " + deepText((data.videos || []).find(video => "Video lesson:" + video.id === result.id) || {}),
    target: { page: "Videos", videoId: (data.videos || []).find(video => "Video lesson:" + video.id === result.id)?.id },
  })),
  [data.videos]);

  const searchable = useMemo(() => [...modules, ...features, ...records, ...learning, ...videos], [modules, features, records, learning, videos]);
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    let list = searchable;
    if (tab === "modules") list = [...modules, ...features];
    if (tab === "records") list = records;
    if (tab === "knowledge") list = learning;
    if (tab === "videos") list = videos;
    if (tab === "discover") list = [];
    return term ? list.filter(result => result.searchText.includes(term)) : list;
  }, [query, tab, searchable, modules, features, records, learning, videos]);

  const preview = useMemo(() => [
    ...modules.slice(0, 5),
    ...features.slice(0, 4),
    ...records.slice(0, 6),
    ...learning.filter(result => result.kind === "Knowledge course").slice(0, 4),
    ...videos.slice(0, 3),
  ], [modules, features, records, learning, videos]);

  const doExternalSearch = async (term = query) => {
    const value = term.trim();
    if (!value) return;
    setTab("discover");
    setQuery(value);
    setSearched(value);
    setLoading(true);
    setError("");
    setExternal([]);
    try {
      const response = await fetch("https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(value) + "&srlimit=8&format=json&origin=*");
      if (!response.ok) throw new Error("The external knowledge source is temporarily unavailable.");
      const json = await response.json();
      const items = (json.query?.search || []) as { title: string; snippet: string }[];
      setExternal(items.map(item => ({
        title: item.title,
        snippet: item.snippet.replace(/<[^>]*>/g, "").replace(/&quot;/g, "\"").replace(/&#039;/g, "'"),
        url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(item.title.replace(/ /g, "_")),
      })));
      if (!items.length) setError("No matching entries. Try a broader search.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Search failed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const open = (result: Result) => {
    if (onOpenTarget) onOpenTarget(result.target);
    else onNavigate?.(result.target.page);
  };

  const counts = { modules: modules.length, features: features.length, records: records.length, courses: courses.length, lessons: courses.reduce((total, course) => total + course.lessons.length, 0), videos: videos.length };
  const visibleResults = tab === "all" && !query.trim() && !expanded ? preview : filtered.slice(0, expanded ? filtered.length : 36);
  const showMore = tab === "all" && !query.trim() ? !expanded && searchable.length > preview.length : filtered.length > 36 && !expanded;

  return <section className="ux">
    <header className="ux-heading">
      <div>
        <span><Compass size={13}/> ASTERIA · UNIVERSAL EXPLORER</span>
        <h2>Explore your <em>whole system.</em></h2>
        <p>One search across your modules, tools, saved life records, the complete learning catalogue, course lessons, pathways and video library.</p>
      </div>
      <div className="ux-mark"><Globe2 size={36}/><small>CONNECTED KNOWLEDGE</small></div>
    </header>

    <div className="ux-overview-strip">
      <div><b>{counts.modules}</b><span>MODULES</span></div>
      <div><b>{counts.features}</b><span>TOOLS</span></div>
      <div><b>{counts.records}</b><span>MY RECORDS</span></div>
      <div><b>{counts.courses}</b><span>COURSES</span></div>
      <div><b>{counts.lessons}</b><span>LESSONS</span></div>
      <div><b>{counts.videos}</b><span>VIDEOS</span></div>
    </div>

    <form className="ux-search" onSubmit={event => { event.preventDefault(); if (tab === "discover") void doExternalSearch(); }}>
      <Search size={19}/>
      <input value={query} onChange={event => { setQuery(event.target.value); setExpanded(false); }} placeholder="Search everything: records, lesson content, tools, goals, pathways…"/>
      <button type="submit" disabled={!query.trim() || loading}>{loading ? "SEARCHING…" : tab === "discover" ? "DISCOVER" : "SEARCH"}</button>
    </form>

    <nav className="ux-tabs" aria-label="Explorer filters">
      {([
        ["all", "ALL"],
        ["modules", "MODULES & TOOLS"],
        ["records", "MY RECORDS"],
        ["knowledge", "KNOWLEDGE & PATHWAYS"],
        ["videos", "VIDEOS"],
        ["discover", "WORLD DISCOVERY"],
      ] as const).map(([key, label]) => <button type="button" key={key} className={tab === key ? "active" : ""} onClick={() => { setTab(key); setExpanded(false); }}>
        {label}
        {key === "records" ? <b>{records.length}</b> : key === "knowledge" ? <b>{counts.courses + counts.lessons}</b> : key === "videos" ? <b>{videos.length}</b> : null}
      </button>)}
    </nav>

    {tab === "discover" ? <>
      <div className="ux-topic-label">EXPLORE A SUBJECT BEYOND YOUR SAVED WORKSPACE</div>
      <div className="ux-topics">{TOPICS.map(topic => <button type="button" key={topic} onClick={() => void doExternalSearch(topic)}>{topic}<ArrowUpRight size={11}/></button>)}</div>
      {searched && <div className="ux-results">
        <div className="ux-result-head"><div><span>WORLD DISCOVERY · WIKIPEDIA</span><h3>{searched}</h3></div></div>
        {error && <p className="ux-error">{error}</p>}
        {external.map((result, index) => <article className="ux-result" key={result.title}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <div><h4>{result.title}</h4><p>{result.snippet}</p><a href={result.url} target="_blank" rel="noreferrer">READ SOURCE <ExternalLink size={11}/></a></div>
        </article>)}
      </div>}
    </> : <>
      <div className="ux-results-heading">
        <div>
          <b>{tab === "all" ? "YOUR COMPLETE ASTERIA INDEX" : tab === "modules" ? "MODULES & TOOLS" : tab === "records" ? "YOUR SAVED RECORDS" : tab === "knowledge" ? "COURSES, LESSONS & LEARNING PATHWAYS" : "YOUR VIDEO LIBRARY"}</b>
          <span>{query.trim() ? filtered.length + " matching results across the selected section" : filtered.length + " indexed entries · select any result to open its destination"}</span>
        </div>
        <small><Filter size={12}/> SEARCHES SAVED CONTENT, NOT JUST TITLES</small>
      </div>

      {visibleResults.length ? <div className="ux-area-grid">
        {visibleResults.map(result => <button type="button" className="ux-area-card" key={result.id} onClick={() => open(result)}>
          <span className="ux-area-card-top"><b>{result.title}</b>{result.done ? <CheckCircle2 size={15}/> : <ArrowUpRight size={15}/>}</span>
          <span className="ux-area-kind">{result.kind}</span>
          <span className="ux-area-description">{result.detail}</span>
          <small>OPEN {result.page.toUpperCase()} <ArrowRight size={12}/></small>
        </button>)}
      </div> : <div className="ux-no-results">
        <b>{query.trim() ? "No matching ASTERIA results." : "No saved entries in this section yet."}</b>
        <p>{query.trim() ? "Try another phrase, search a different section or use World Discovery." : "Create content in the relevant workspace and it will appear in this index."}</p>
        <button type="button" onClick={() => { setTab("discover"); setExpanded(false); }}>EXPLORE WORLD KNOWLEDGE <ArrowRight size={13}/></button>
      </div>}

      {showMore && <button type="button" className="ux-show-more" onClick={() => setExpanded(true)}>SHOW ALL {filtered.length} RESULTS <ArrowRight size={13}/></button>}
      {expanded && filtered.length > 36 && <button type="button" className="ux-show-more" onClick={() => setExpanded(false)}>SHOW FEWER RESULTS</button>}
    </>}

    <footer className="ux-source-note"><BookOpen size={14}/><p><b>Connected explorer.</b> Saved records are searchable across their available fields. Course lessons include their teaching content and assessments; opening a result takes you to its owning workspace or selected record. External discovery is kept separate from your private ASTERIA data.</p></footer>
  </section>;
}
