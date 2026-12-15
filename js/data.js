/* Path Mentor web – demo knowledge base.
 * IMPORTANT: occupation profiles, skill levels and efforts below are ILLUSTRATIVE DEMO VALUES.
 * In production they come from the backend knowledge base built from O*NET and ESCO (Chapter 5).
 */
window.PM = window.PM || {};

PM.RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'];
PM.RIASEC_NAMES = { R: 'Realistic', I: 'Investigative', A: 'Artistic', S: 'Social', E: 'Enterprising', C: 'Conventional' };
PM.TRAITS = ['O', 'C', 'E', 'A', 'N'];
PM.TRAIT_NAMES = { O: 'Openness', C: 'Conscientiousness', E: 'Extraversion', A: 'Agreeableness', N: 'Emotional Stability' };

/* Mini-IPIP (Donnellan et al., 2006), public domain, 20 items. key: +1 positive, -1 reverse. */
PM.OCEAN_ITEMS = [
  ['E', 1, 'Am the life of the party.'], ['A', 1, "Sympathize with others' feelings."],
  ['C', 1, 'Get chores done right away.'], ['N', 1, 'Have frequent mood swings.'],
  ['O', 1, 'Have a vivid imagination.'], ['E', -1, "Don't talk a lot."],
  ['A', -1, "Am not interested in other people's problems."], ['C', -1, 'Often forget to put things back in their proper place.'],
  ['N', -1, 'Am relaxed most of the time.'], ['O', -1, 'Am not interested in abstract ideas.'],
  ['E', 1, 'Talk to a lot of different people at parties.'], ['A', 1, "Feel others' emotions."],
  ['C', 1, 'Like order.'], ['N', 1, 'Get upset easily.'],
  ['O', -1, 'Have difficulty understanding abstract ideas.'], ['E', -1, 'Keep in the background.'],
  ['A', -1, 'Am not really interested in others.'], ['C', -1, 'Make a mess of things.'],
  ['N', -1, 'Seldom feel blue.'], ['O', -1, 'Do not have a good imagination.']
].map(([t, k, text], i) => ({ id: 'O' + (i + 1), scale: t, key: k, text: 'I ' + text.charAt(0).toLowerCase() + text.slice(1) }));
PM.OCEAN_SCALE = ['Very inaccurate', 'Moderately inaccurate', 'Neither', 'Moderately accurate', 'Very accurate'];

/* Sample interest activities (demo only; production uses the O*NET Interest Profiler short form, 60 items). */
PM.RIASEC_ITEMS = [
  ['R', 'Repair a bicycle or a household appliance'], ['R', 'Build a model, a robot kit or furniture'],
  ['I', 'Do a science experiment and record the results'], ['I', 'Solve a difficult maths or logic puzzle'],
  ['A', 'Draw, paint or design a poster'], ['A', 'Write a story, poem or a script'],
  ['S', 'Teach or tutor a younger student'], ['S', 'Help people solve their personal problems'],
  ['E', 'Lead a team or a school society'], ['E', 'Start a small business or sell a product'],
  ['C', 'Keep accurate records or a budget'], ['C', 'Organise files, data or a timetable']
].map(([t, text], i) => ({ id: 'R' + (i + 1), scale: t, key: 1, text }));
PM.RIASEC_SCALE = ['Strongly dislike', 'Dislike', 'Unsure', 'Like', 'Strongly like'];

/* Skills: name, prerequisites (DAG), effort hours to go from 0 to 1.0 */
PM.SKILLS = {
  math: { name: 'Mathematics', pre: [], effort: 30 },
  stats: { name: 'Statistics', pre: ['math'], effort: 20 },
  prog: { name: 'Programming (Python)', pre: [], effort: 30 },
  data: { name: 'Data handling (pandas)', pre: ['prog', 'stats'], effort: 18 },
  ml: { name: 'Machine learning', pre: ['data', 'math'], effort: 30 },
  viz: { name: 'Data visualisation', pre: ['data'], effort: 10 },
  web: { name: 'Web development', pre: ['prog'], effort: 24 },
  physics: { name: 'Physics', pre: ['math'], effort: 24 },
  circuits: { name: 'Electrical circuits', pre: ['physics'], effort: 20 },
  cad: { name: 'Technical drawing / CAD', pre: [], effort: 16 },
  biology: { name: 'Biology', pre: [], effort: 24 },
  chemistry: { name: 'Chemistry', pre: [], effort: 24 },
  anatomy: { name: 'Human anatomy', pre: ['biology'], effort: 24 },
  writing: { name: 'Writing', pre: [], effort: 14 },
  comm: { name: 'Communication', pre: [], effort: 12 },
  design: { name: 'Visual design', pre: [], effort: 18 },
  ux: { name: 'User research', pre: ['comm'], effort: 14 },
  business: { name: 'Business fundamentals', pre: [], effort: 16 },
  finance: { name: 'Accounting & finance', pre: ['math'], effort: 20 },
  marketing: { name: 'Marketing', pre: ['business', 'comm'], effort: 14 },
  lead: { name: 'Leadership & teamwork', pre: ['comm'], effort: 12 },
  pm: { name: 'Project management', pre: ['lead'], effort: 12 },
  psych: { name: 'Psychology basics', pre: [], effort: 16 },
  teach: { name: 'Teaching & explaining', pre: ['comm'], effort: 12 }
};

PM.CLUSTERS = {
  ENG: 'Engineering & Technology', DATA: 'Data & Artificial Intelligence', HEALTH: 'Health & Medicine',
  BUS: 'Business & Management', ART: 'Design & Creative Arts', SOC: 'Education & Social Services'
};

/* Occupations. r: RIASEC profile (0-7, illustrative), a: trait relevance, s: [skill, importance, required level] */
const occ = (id, name, cluster, r, a, s, path, desc) => ({ id, name, cluster, r, a, s: s.map(([k, imp, lvl]) => ({ k, imp, lvl })), path, desc });
PM.OCCUPATIONS = [
  occ('swe', 'Software Engineer', 'ENG', [4, 6, 3, 2, 3, 4], { O: .6, C: .8 }, [['prog', 1, .9], ['math', .7, .6], ['web', .6, .6], ['comm', .4, .5], ['pm', .3, .4]], 'ENG', 'Designs, builds and tests software systems.'),
  occ('civil', 'Civil Engineer', 'ENG', [6, 5, 2, 2, 3, 4], { C: .8, A: .3 }, [['math', .9, .8], ['physics', .9, .8], ['cad', .8, .7], ['pm', .5, .5], ['comm', .4, .5]], 'ENG', 'Plans and supervises roads, bridges and buildings.'),
  occ('ee', 'Electrical Engineer', 'ENG', [6, 6, 2, 1, 2, 4], { C: .8, O: .4 }, [['math', .9, .8], ['physics', .9, .8], ['circuits', 1, .8], ['prog', .5, .5], ['cad', .4, .5]], 'ENG', 'Designs electrical systems, devices and power networks.'),
  occ('ds', 'Data Scientist', 'DATA', [2, 7, 3, 2, 3, 5], { O: .8, C: .6 }, [['stats', 1, .8], ['prog', .9, .7], ['data', .9, .8], ['ml', .8, .7], ['viz', .6, .6], ['comm', .5, .5]], 'ENG', 'Analyses data to answer questions and build predictive models.'),
  occ('mle', 'AI / ML Engineer', 'DATA', [3, 7, 2, 1, 3, 4], { O: .8, C: .7 }, [['prog', 1, .9], ['ml', 1, .8], ['math', .8, .8], ['data', .7, .7], ['stats', .6, .6]], 'ENG', 'Builds and deploys machine learning systems.'),
  occ('ba', 'Business Analyst', 'DATA', [1, 5, 2, 3, 5, 6], { C: .7, E: .4, A: .4 }, [['data', .7, .6], ['business', .8, .7], ['comm', .8, .7], ['viz', .6, .6], ['stats', .5, .5]], 'BUS', 'Turns business questions into data-driven recommendations.'),
  occ('doc', 'Medical Doctor', 'HEALTH', [4, 7, 2, 6, 3, 3], { C: .9, A: .7 }, [['biology', 1, .9], ['chemistry', .8, .8], ['anatomy', 1, .9], ['comm', .7, .7]], 'MED', 'Diagnoses and treats illness and injury.'),
  occ('pharm', 'Pharmacist', 'HEALTH', [2, 6, 1, 5, 3, 5], { C: .9, A: .5 }, [['chemistry', 1, .9], ['biology', .8, .7], ['comm', .6, .6]], 'MED', 'Prepares and dispenses medicines and advises patients.'),
  occ('bme', 'Biomedical Engineer', 'HEALTH', [5, 7, 3, 3, 2, 3], { O: .7, C: .7 }, [['biology', .8, .7], ['physics', .7, .7], ['math', .7, .7], ['prog', .5, .5], ['cad', .5, .5]], 'ENG', 'Designs medical devices by combining engineering and biology.'),
  occ('acc', 'Accountant', 'BUS', [1, 3, 1, 2, 4, 7], { C: .9 }, [['finance', 1, .9], ['math', .7, .6], ['business', .6, .6], ['data', .3, .4]], 'COM', 'Prepares and checks financial records and reports.'),
  occ('mkt', 'Marketing Manager', 'BUS', [1, 3, 5, 4, 7, 3], { E: .8, O: .6 }, [['marketing', 1, .8], ['comm', .9, .8], ['business', .7, .7], ['design', .4, .5], ['data', .3, .4]], 'COM', 'Plans campaigns that bring products to the right customers.'),
  occ('entre', 'Entrepreneur', 'BUS', [3, 4, 4, 3, 7, 3], { E: .7, O: .7, C: .6 }, [['business', 1, .8], ['finance', .7, .6], ['marketing', .7, .6], ['lead', .8, .7], ['comm', .7, .7]], 'ANY', 'Starts and grows a new business or venture.'),
  occ('pmgr', 'Product Manager', 'BUS', [2, 5, 4, 4, 6, 4], { O: .6, E: .6, C: .6 }, [['business', .8, .7], ['comm', .9, .8], ['ux', .7, .6], ['prog', .5, .5], ['pm', .8, .7], ['data', .5, .5]], 'ANY', 'Decides what a technology product should do and leads the team building it.'),
  occ('engm', 'Engineering Manager', 'BUS', [4, 5, 2, 3, 6, 4], { C: .7, E: .6 }, [['pm', 1, .8], ['lead', .9, .8], ['math', .5, .6], ['physics', .4, .5], ['business', .6, .6], ['comm', .7, .7]], 'ENG', 'Leads engineering teams and projects.'),
  occ('tcons', 'Technology Consultant', 'BUS', [2, 5, 2, 4, 6, 4], { E: .6, O: .6, C: .6 }, [['business', .8, .7], ['comm', .9, .8], ['prog', .6, .6], ['data', .5, .5], ['pm', .6, .6]], 'ANY', 'Advises organisations on using technology to solve business problems.'),
  occ('gd', 'Graphic Designer', 'ART', [2, 2, 7, 2, 3, 2], { O: .9 }, [['design', 1, .9], ['comm', .5, .5], ['marketing', .3, .4]], 'ANY', 'Creates visual designs for print and digital media.'),
  occ('uxr', 'UX Researcher', 'ART', [1, 6, 5, 5, 3, 3], { O: .8, A: .6 }, [['ux', 1, .8], ['psych', .7, .6], ['comm', .8, .7], ['stats', .5, .5], ['design', .5, .5]], 'ANY', 'Studies how people use products to make them easier to use.'),
  occ('teacher', 'Teacher', 'SOC', [1, 4, 4, 7, 4, 3], { A: .8, E: .6, C: .6 }, [['teach', 1, .8], ['comm', .9, .8], ['psych', .5, .5], ['writing', .5, .5]], 'ANY', 'Plans lessons and helps students learn.'),
  occ('psy', 'Psychologist', 'SOC', [1, 6, 4, 7, 2, 3], { A: .8, O: .6 }, [['psych', 1, .9], ['comm', .8, .8], ['stats', .5, .5], ['writing', .5, .5]], 'ANY', 'Studies behaviour and supports people’s mental well-being.')
];

/* Stream -> pathway feasibility (F_E). Pathways: ENG, MED, COM, ANY */
PM.STREAMS = { 'Pre-Engineering': { ENG: 1, MED: .3, COM: .6, ANY: 1 }, 'Pre-Medical': { ENG: .6, MED: 1, COM: .6, ANY: 1 },
  'ICS (Computer Science)': { ENG: 1, MED: .3, COM: .6, ANY: 1 }, 'Commerce (I.Com)': { ENG: .3, MED: .3, COM: 1, ANY: 1 },
  'Humanities / Arts': { ENG: .3, MED: .3, COM: .6, ANY: 1 }, 'Not chosen yet': { ENG: 1, MED: 1, COM: 1, ANY: 1 } };

PM.BANDS = { school: 'Class 8–10', college: 'Class 11–12 (FSc / A-Level)', uni: 'University / graduate' };
PM.WEIGHTS = { school: { I: .5, S: .05, P: .2, E: .1, R: .15 }, college: { I: .4, S: .15, P: .15, E: .15, R: .15 }, uni: { I: .35, S: .25, P: .15, E: .15, R: .1 } };

PM.TASK_MIX = [['Learn', .35], ['Practice', .25], ['Explore', .15], ['Research', .05], ['Mini-project', .10], ['Reflect', .10]];

/* Interface strings (i18n). Add a language by adding a block. */
PM.I18N = {
  en: { dir: 'ltr', dashboard: 'Dashboard', assessment: 'Assessment', profile: 'Profile', matches: 'Career Matches', roadmap: 'Roadmap', today: 'Today',
    bridge: 'New Directions', progress: 'Progress', mentor: 'AI Mentor', settings: 'Settings', logout: 'Log out', language: 'Language' },
  ur: { dir: 'rtl', dashboard: 'ڈیش بورڈ', assessment: 'جائزہ', profile: 'پروفائل', matches: 'کیریئر میچز', roadmap: 'روڈ میپ', today: 'آج',
    bridge: 'نئی راہیں', progress: 'پیش رفت', mentor: 'اے آئی رہنما', settings: 'ترتیبات', logout: 'لاگ آؤٹ', language: 'زبان' }
};
