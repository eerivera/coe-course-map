// ════════════════════════════════════════════════════════════════════
//  COURSE MAP DATA. Edit this file to change what the map shows.
//  Save, then refresh index.html in your browser.
//
//  Tips
//  - Every course needs a unique `id` (short, no spaces). Prerequisites
//    refer to courses by id.
//  - Text containing an apostrophe should use double quotes:
//      "The Lord's Supper"
//  - Don't forget the comma after each } in a list.
//  - If something is misspelled (for example a prerequisite id that doesn't
//    exist), a red bar at the top of the page says what's wrong.
// ════════════════════════════════════════════════════════════════════


// ── Categories ──────────────────────────────────────────────────────
// The key (for example `scripture`) is what courses use in `cat`.
// `short` appears on course cards; `label` appears in the filters and panel.
// `light`/`dark` are the colours for light and dark mode.
// The order here is the order courses are sorted within each column.
// `review`: an open suggestion about the category itself (delete once decided).
const CATEGORIES = {
  exploring:  { label: 'Exploring Faith',     short: 'Exploring Faith', light: '#6b7280', dark: '#9ca3af' },
  scripture:  { label: 'Scripture',           short: 'Scripture',       light: '#2457c9', dark: '#7aa0ff' },
  theology:   { label: 'Theology & Doctrine', short: 'Theology',        light: '#7136c0', dark: '#b58cff' },
  church:     { label: 'Life of the Church',  short: 'Life of the Church', light: '#0a7ea4', dark: '#4cc3e6' },
  formation:  { label: 'Personal Formation',  short: 'Formation',       light: '#0f7f52', dark: '#41cc8c' },
  others:     { label: 'Engaging Others',     short: 'Engaging Others', light: '#b86a00', dark: '#f0a93a' },
  leadership: { label: 'Church Leadership',   short: 'Leadership',      light: '#bd1f45', dark: '#ff6f8e' },
};


// ── Statuses ────────────────────────────────────────────────────────
// Listed from most to least developed. `exists: true` counts toward the
// "courses we offer today" figure at the top of the page; `undeveloped: true`
// counts toward "still ideas or only have a resource picked".
// `dashed: true` gives the card a dashed border.
const STATUSES = {
  running:  { label: 'Running',         exists: true,  light: '#178a45', dark: '#4ad17f' },
  upcoming: { label: 'Upcoming',        exists: true,  light: '#2563d6', dark: '#78a6ff' },
  past:     { label: 'Offered before',  exists: false, light: '#8a4fbf', dark: '#c49af0' },
  outlined: { label: 'Outlined',        exists: false, light: '#0e7f8c', dark: '#45c8d6' },
  resource: { label: 'Resource picked', exists: false, light: '#b97800', dark: '#eeb341', undeveloped: true },
  idea:     { label: 'Idea only',       exists: false, light: '#7a808c', dark: '#8f97a6', undeveloped: true, dashed: true },
};


// ── Tags ────────────────────────────────────────────────────────────
// Labels that aren't categories, e.g. tags: ['seeker']. Drawn as solid pills on the
// card and in the panel. fill = pill colour, ink = text colour, edge = outline.
const TAGS = {
  seeker: { label: 'Seeker-friendly', fill: '#fde047', ink: '#1c1917', edge: '#ca8a04' },
};


// ── Who proposed each course ────────────────────────────────────────
// Shown only in review mode, so it never appears in the pitch view.
const SOURCES = {
  draft:   'From the pathway proposal',
  current: 'Already offered',
  past:    'Offered before',
  you:     'Your proposal',
  claude:  "Claude's suggestion",
};


// ── Column headings ─────────────────────────────────────────────────
// Columns are worked out automatically from the LONGEST chain of
// prerequisites behind each course, counting required and recommended alike.
// A course with no prerequisites sits in the first column.
// Courses marked `onramp: true` (Alpha) get their own column at the far left
// (column -1) and don't count toward anyone else's chain.
// Review mode (who proposed what, pending links, open review notes) is switched off.
// Set to true to bring back the toggle for working sessions.
const REVIEW_MODE = false;

const SHOW_COLUMN_LABELS = false;   // headings are switched off for now
const columnLabel = n => n === -1 ? 'Exploring faith' : n === 0 ? 'No prerequisites' : `${n} step${n > 1 ? 's' : ''} in`;


// Shown in the side panel when a course has no description yet.
const DESC_PLACEHOLDER = 'Description coming soon.';

// Heading for the band at the bottom holding courses marked `occasional: true`.
const OCCASIONAL_LABEL = 'Classes not regularly offered';


// ── Courses ─────────────────────────────────────────────────────────
//  id       unique short name
//  name     course title
//  short    optional shorter title for the card (the side panel shows the full name)
//  subtitle optional, shown under the title in the side panel
//  tentative true marks a working title with an asterisk (*)
//  formerly original name(s) if renamed or merged; shown as "(originally …)"
//           or "(merges … and …)". Leave out if not renamed.
//  onramp   true only for Alpha: own column at the far left
//  occasional true puts the course in the "not regularly offered" band at the bottom
//  tags     keys from TAGS, e.g. ['seeker']
//  cat      a category key from CATEGORIES
//  status   a status key from STATUSES
//  by       a key from SOURCES
//  from     where it appears in the original proposal (shown in review mode only)
//  req      ids of REQUIRED prerequisites (solid arrows)
//  rec      ids of RECOMMENDED prerequisites (dashed arrows)
//  oneOf    groups where any ONE course satisfies the requirement,
//           e.g. oneOf: [['essentials', 'story']] (dotted arrows)
//  pending  ids from req/rec/oneOf that are Claude's suggestions, not yet approved.
//           Remove an id from here to approve that link.
//  desc     short description ('' shows DESC_PLACEHOLDER). Only use text from the
//           original proposal or from Elijah; Claude's drafts are archived in docs/.
//  res      resources or books (list of text)
//  note     a note that stays visible in the pitch view ('' for none)
//  review   open suggestions for you to decide on. Delete each line once it's settled.
const COURSES = [

  // On-ramp
  { id: 'alpha', name: 'Alpha', tags: ['seeker'], onramp: true, cat: 'exploring', status: 'running', by: 'current',
    from: 'The entry stage, "Alpha - Ground Zero"', req: [], rec: [], pending: [],
    desc: "Open to believers, seekers, and non-believers.",
    res: [], note: '', review: [] },

  // Bible & Scripture
  { id: 'story', name: 'The Story of the Bible', tags: ['seeker'], cat: 'scripture', status: 'resource', by: 'draft',
    from: 'Level 1', req: [], rec: [], pending: [],
    desc: "",
    res: ["Telling God's Story by P. Vang and T. G. Carter (to rework)", 'Systematic Theology by Wayne Grudem (secondary)'],
    note: '', review: [] },

  { id: 'study', tentative: true, name: 'How to Read & Study the Bible', cat: 'formation', status: 'idea', by: 'you',
    from: 'Handwritten on the proposal as "How we study…"', req: [], rec: [], pending: [],
    desc: "",
    res: [], note: '', review: [] },

  { id: 'deep', name: 'Old & New Testament: A Deep Dive', cat: 'scripture', status: 'resource', by: 'draft',
    from: 'Level 2', req: ['story', 'study'], rec: [], pending: [],
    desc: "",
    res: ['Systematic Theology by Wayne Grudem (primary)'],
    note: '', review: [] },

  { id: 'galatians', name: 'Galatians', occasional: true, cat: 'scripture', status: 'past', by: 'past',
    from: '', req: [], rec: ['study'], pending: [],
    desc: "",
    res: [], note: '', review: [] },

  // Theology & Doctrine
  { id: 'essentials', name: 'Doctrines of the Christian Faith I', subtitle: 'Essential Doctrines',
    formerly: ['Essential Doctrines of the Christian Faith'], cat: 'theology', status: 'resource', by: 'draft',
    from: 'Level 1', req: [], rec: [], pending: [],
    desc: "",
    res: ['New City Catechism by T. Keller (to rework)'], note: '', review: [] },

  { id: 'practices', name: 'Remembrance and Celebration', subtitle: 'Ordinances of the Church',
    formerly: ['Ordinances of the Church'], cat: 'church', status: 'idea', by: 'you',
    from: 'Grew out of "Ordinances of the Church" (Level 1)', req: [], rec: [], pending: [], oneOf: [['essentials', 'story']],
    desc: `Communion and baptism, but also weddings, funerals and memorials, Advent, Good Friday, baby dedication, and more. Uses neutral language for those who don't know the word "ordinance", which the class then introduces.`,
    res: ['The Church by Edmund C. Clowney (for communion and baptism)'],
    note: '',
    review: [] },

  { id: 'articulating', name: 'Doctrines of the Christian Faith II', subtitle: 'Articulating Doctrines and Writing Doctrinal Statements',
    cat: 'theology', status: 'idea', by: 'draft',
    from: 'Level 2', req: ['essentials'], rec: ['deep', 'history'], pending: [],
    desc: "",
    res: [], note: '',
    review: ['Revisit the subtitle and scope. The proposal flags this one for development (how to raise the bar from part I without leaving the foundation).'] },

  { id: 'apologetics', name: 'Apologetics', subtitle: 'Defending Your Faith and Knowing Why',
    formerly: ['Apologetics 101'], cat: 'others', status: 'resource', by: 'draft',
    from: 'Level 2', req: ['essentials'], rec: ['hard'], pending: [],
    desc: "",
    res: ['Expository Apologetics by Voddie Baucham Jr.'], note: '',
    review: [] },

  { id: 'history', name: 'Church History', cat: 'church', status: 'idea', by: 'claude',
    from: '', req: [], rec: [], pending: [],
    desc: "Covers both general church history (beyond Acts) and the history of our denomination.",
    res: [], note: '', review: [] },

  // Spiritual Formation
  { id: 'rhythms', name: 'Spiritual Rhythms', subtitle: 'Habits That Form Us and Make Space for God', cat: 'formation', status: 'resource', by: 'draft',
    from: 'Level 1', req: [], rec: [], pending: [],
    desc: "",
    res: ['God in My Everything by Ken Shigematsu'], note: '', review: [] },

  { id: 'worship', name: 'Worship', cat: 'church', status: 'past', by: 'past',
    from: '', req: [], rec: [], pending: [],
    desc: "",
    res: [], note: '', review: [] },

  { id: 'warfare', name: 'Spiritual Warfare', cat: 'formation', status: 'upcoming', by: 'current',
    from: '', req: ['prayer'], rec: ['essentials'], pending: [],
    desc: "",
    res: [], note: '',
    review: [] },

  { id: 'prayer', name: 'Prayer', cat: 'formation', status: 'idea', by: 'claude',
    from: '', req: [], rec: [], pending: [],
    desc: "",
    res: [], note: '', review: [] },

  { id: 'ehs', name: 'Emotionally Healthy Spirituality', cat: 'formation', status: 'resource', by: 'draft',
    from: 'Level 2 (the proposal lists it as "Leading from Within", probably a copying error)', req: [], rec: ['rhythms'], pending: [],
    desc: "",
    res: ['Emotionally Healthy Spirituality by Peter Scazzero'], note: '', review: [] },

  // Interacting with the World
  { id: 'evangelism', name: 'Evangelism', subtitle: 'Being Able to Share Your Faith',
    formerly: ['Evangelism 101'], cat: 'others', status: 'resource', by: 'draft',
    from: 'Level 2', req: [], rec: ['hard'], pending: [], oneOf: [['story', 'essentials']],
    desc: "",
    res: ['How to Tell the Truth by Preston Perry'], note: '', review: [] },

  { id: 'hard', tentative: true, name: 'Hard Conversations', cat: 'others', status: 'idea', by: 'you',
    from: '', req: [], rec: [], pending: [],
    desc: "Includes how to have hard conversations with other believers.",
    res: [], note: '', review: [] },

  { id: 'political', tentative: true, name: 'Political Engagement', cat: 'others', status: 'idea', by: 'you',
    from: '', req: ['hard'], rec: [], pending: [],
    desc: "",
    res: [], note: '',
    review: [] },

  { id: 'tech', tentative: true, name: 'Engaging with Technology', formerly: ['Theology & Technology'], cat: 'formation', status: 'idea', by: 'you',
    from: '', req: [], rec: [], pending: [], oneOf: [['story', 'essentials']],
    desc: "",
    res: [], note: 'Teacher available.',
    review: ['Heavy brainstorming still to come, along with The Church & AI. Title, scope and category are all tentative.'] },

  { id: 'ai', tentative: true, name: 'The Church & AI', cat: 'church', status: 'idea', by: 'you',
    from: '', req: ['tech'], rec: [], pending: [],
    desc: "A follow-up to Engaging with Technology.",
    res: [], note: '',
    review: ['Heavy brainstorming still to come, along with Engaging with Technology. Title, scope and category are all tentative.'] },

  { id: 'faithwork', tentative: true, name: 'Faith & Work', cat: 'others',
    formerly: ['Marketplace Leadership and Vocation', 'Connecting Work and Faith', 'The Purpose of Everyday Work', 'A Biblical Theology of Work', 'Connecting Sunday Worship to Monday Work', 'Faith in the Workplace'],
    status: 'resource', by: 'draft',
    from: "Track B. It was meant as several classes, but they weren't well defined, so it is one course for now", req: [], rec: [], pending: [], oneOf: [['story', 'essentials']],
    desc: "Covers marketplace leadership and vocation, connecting work and faith, the purpose of everyday work, a biblical theology of work, connecting Sunday worship to Monday work, and faith in the workplace.",
    res: ['Every Good Endeavor by Tim Keller', 'Why Your Work Matters by Tom Nelson', 'How Then Should We Work? by Hugh Whelchel', 'Work Matters by Tom Nelson', 'The Gospel Goes to Work by Stephen Graves'],
    note: '',
    review: [
      'The course developer synthesizes the five books into one course rather than assigning all of them.',
      'Alternative to raise with the director: a two-course series. Part I would cover the everyday-work topics (Keller, Nelson x2, Graves) and be open to anyone. Part II would cover the theology of work (Whelchel) and marketplace leadership.',
      'Category: in Engaging Others for now. Personal Formation may fit, depending on scope. The director may suggest a split.',
    ] },


  // Church Leadership
  { id: 'facilitate', tentative: true, name: 'Guiding Others Through the Bible', cat: 'leadership', status: 'idea', by: 'claude',
    from: '', req: ['study'], rec: ['deep'], pending: [],
    desc: "Part education theory (possibly a large part), part exegesis.",
    res: [], note: 'Teacher available.',
    review: [] },

  { id: 'within', name: 'Leading from Within', cat: 'leadership', status: 'resource', by: 'draft',
    from: 'Track A', req: ['ehs'], rec: [], pending: [],
    desc: "",
    res: ['Emotionally Healthy Discipleship by Peter Scazzero'], note: '', review: [] },

  { id: 'leadcare', name: 'Leading and Caring for the Church', formerly: ['Leading in the Church', 'Caring for the Church'], cat: 'leadership', status: 'resource', by: 'draft',
    from: 'Track A: "Leading in the Church" and "Caring for the Church" combined', req: ['within', 'essentials', 'deep'], rec: [], pending: [],
    desc: "",
    res: ['Center Church by Tim Keller'], note: '', review: [] },

];
