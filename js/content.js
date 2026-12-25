/* Everything you are likely to update lives here. Save the file and reload the page.
   showPlaceholders: true shows the dashed "To add" notes. Set it to false before you share the site. */
window.SITE = {
  showPlaceholders: false,

  /* Contact form. Leave empty to open the visitor's email app. After you host the site yourself you can put the
     address of a form service here (it must accept a JSON POST), and messages are sent without leaving the page. */
  formEndpoint: '',
  email: 'atikur.shafi@northsouth.edu',

  resume: { file: 'resume/Atikur-Rahman-Shafi-Resume.pdf', name: 'Atikur-Rahman-Shafi-Resume.pdf' },

  profiles: [
    { name: 'GitHub', handle: 'atikurNSU', url: 'https://github.com/atikurNSU' },
    { name: 'LinkedIn', handle: 'Md. Atikur Rahman Shafi', url: 'https://www.linkedin.com/in/md-atikur-rahman-shafi-0b7aaa256' },
    { name: 'LeetCode', url: '' },   /* add the link and the entry appears */
    { name: 'Kaggle', url: '' }
  ],

  /* Skills. used: [name, where it was used]. course: studied or listed on the resume. next: not used in a project yet.
     When you finish a project with something from "next", move it to "used" and say where. */
  skills: [
    { group: 'Programming languages', used: [['Python', 'UniLens, risk scoring, search ranking'], ['JavaScript', 'UniLens, ClassSync, exam proctoring'], ['SQL', 'Ten SQLite-backed apps']], course: ['Java', 'C'], next: ['C++', 'TypeScript'] },
    { group: 'Software engineering', used: [['REST API development', 'ClassSync, exam proctoring'], ['Backend architecture', 'ClassSync, exam proctoring'], ['Database design', 'ClassSync, exam proctoring'], ['Software testing', 'UniLens, 75 automated tests']], course: ['Object-oriented programming', 'Data structures and algorithms', 'Operating systems'], next: [] },
    { group: 'Frontend', used: [['React', 'ClassSync, exam proctoring'], ['HTML5 and CSS3', 'UniLens, this website'], ['Tailwind CSS', 'ClassSync, exam proctoring'], ['Three.js', 'Cricket game, this website']], course: [], next: ['Next.js'] },
    { group: 'Backend', used: [['Django', 'UniLens'], ['Node.js', 'ClassSync, ten SQLite-backed apps'], ['Express.js', 'ClassSync, exam proctoring']], course: [], next: ['FastAPI'] },
    { group: 'AI and machine learning', used: [['scikit-learn', 'Risk scoring, search ranking'], ['pandas', 'Search ranking'], ['NumPy', 'Risk scoring, search ranking'], ['XGBoost', 'Search ranking, team project'], ['SHAP', 'Risk scoring']], course: ['Machine learning', 'Artificial intelligence'], next: ['PyTorch', 'Deep learning fundamentals'] },
    { group: 'LLM engineering', used: [['LLM integration', 'UniLens assistant, Gemini API'], ['Prompt engineering', 'UniLens assistant'], ['AI application development', 'UniLens']], course: [], next: ['Embeddings', 'Retrieval-augmented generation (RAG)', 'Vector databases'] },
    { group: 'Databases', used: [['SQLite', 'UniLens, ten apps'], ['MongoDB', 'ClassSync, exam proctoring']], course: ['MySQL', 'Oracle SQL'], next: ['PostgreSQL', 'Redis', 'pgvector'] },
    { group: 'Tools and infrastructure', used: [['Git and GitHub', 'Every project here'], ['Cloud deployment', 'PythonAnywhere, Vercel, Streamlit, GitHub Pages']], course: [], next: ['Docker', 'GitHub Actions', 'Linux'] }
  ],

  /* The 3D keyboard: [label on the key, what it was used for] */
  keys: [
    ['Python', 'UniLens, risk scoring and search ranking'], ['JavaScript', 'UniLens, ClassSync, exam proctoring and this website'], ['Java', 'University coursework'], ['SQL', 'Ten apps, each with its own SQLite database'], ['C', 'University coursework'], ['HTML5', 'UniLens and this website'], ['CSS3', 'UniLens and this website'],
    ['React', 'ClassSync and the exam proctoring system'], ['Tailwind', 'ClassSync and the exam proctoring system'], ['Three.js', 'The 3D cricket game and the 3D scenes on this site'], ['Django', 'UniLens: the matching algorithm and the page templates'], ['Node.js', 'ClassSync and the ten SQLite-backed apps'], ['Express', 'The ClassSync and exam proctoring APIs'], ['Gemini', 'The UniLens assistant, in Bangla and English'],
    ['sklearn', 'scikit-learn: Random Forest and Isolation Forest in the risk scoring paper'], ['pandas', 'Cleaning text and handling missing values for search ranking'], ['NumPy', 'Risk scoring and search ranking'], ['XGBoost', 'Ranking model in the search ranking team project'], ['SHAP', 'Explaining each risk score to an analyst'], ['Streamlit', 'The dashboard for the risk scoring framework'], ['MediaPipe', 'Body tracking in the motion-controlled cricket game'],
    ['SQLite', 'UniLens and the ten apps'], ['MongoDB', 'ClassSync and the exam proctoring system'], ['MySQL', 'Listed on my resume'], ['Oracle', 'Oracle SQL, listed on my resume'], ['Vercel', 'Hosts ClassSync and the exam proctoring system'], ['Git', 'Version control on every project'], ['GitHub', 'Code for the projects on this site']
  ],

  /* The GitHub city: [name, repository, lines of code, what it is, live link]. The first five are the big towers. */
  repos: [
    ['ClassSync', 'ClassSync', 4167, 'timetables that refuse clashes', 'https://classsync-beta.vercel.app/'],
    ['This website', 'atikurnsu.github.io', 3448, 'the public home of this portfolio', ''],
    ['Exam Proctoring', 'online-exam-proctoring-system', 3146, 'quizzes with a face check', 'https://online-exam-proctoring-system-tau.vercel.app/'],
    ['Risk scoring', 'financial-audit-risk-scoring', 2193, 'explainable scores for audit logs', 'https://audit-risk-scoring.streamlit.app/'],
    ['Cricket', 'ghorer-math-cricket', 1499, 'a 3D game played with a real stick', 'https://atikurnsu.github.io/ghorer-math-cricket/'],
    ['Rentals', 'rental-marketplace', 349, 'rent or lend everyday items', ''],
    ['Uber Clone', 'uber-clone', 346, 'ride booking on a simulated map', ''],
    ['Restaurant', 'restaurant-management', 338, 'orders, kitchen and bills', ''],
    ['Air tickets', 'air-ticket-management', 336, 'flights, seats and boarding passes', ''],
    ['CV review', 'cv-review-system', 334, 'a score and fixes for a CV', ''],
    ['Safety app', 'women-safety-app', 326, 'SOS, check-ins and fake calls', ''],
    ['Travel', 'travel-app', 322, 'day plans for Bangladesh', ''],
    ['Students', 'student-management', 313, 'records, marks and GPA', ''],
    ['Mood log', 'mental-health-app', 304, 'mood, breathing and a journal', ''],
    ['Advising', 'university-advising', 290, 'semester plans with clash checks', '']
  ],

  /* What the laptop shows. Each tab links to the full section. */
  laptop: [
    { tab: 'Me', title: 'Atikur Rahman Shafi', html: '<p class="big1">AI Software Engineer</p><p>Computer science student at North South University, Dhaka. I build web platforms and machine learning tools, then test them and put them in front of people.</p><p class="live">Open to internships and junior roles</p>', to: 'about', link: 'More about me' },
    { tab: 'Projects', title: 'What I have built', html: '<ul><li><a href="#unilens"><b>UniLens</b></a> Django platform for students with disabilities. Live, 75 tests.</li><li><a href="#risk"><b>Risk scoring</b></a> Explainable fraud scores for audit logs. Live, draft paper.</li><li><a href="#git"><b>ClassSync</b></a> Timetables that refuse clashes. Live, React and Express.</li></ul><p><a href="#github"><b>5 projects are live right now</b></a></p>', to: 'work', link: 'See all projects' },
    { tab: 'Skills', title: 'What I work with', html: '<dl><div><dt>Software</dt><dd>Python, JavaScript, Django, React, Express</dd></div><div><dt>AI and ML</dt><dd>scikit-learn, pandas, SHAP, Gemini API</dd></div><div><dt>Data</dt><dd>SQLite, MongoDB, MySQL</dd></div></dl>', to: 'skills', link: 'See where I used them' },
    { tab: 'Path', title: 'Where I have worked', html: '<ul><li><b>UniLens capstone team</b> 2026</li><li><b>Secretary, NSU ACM Student Chapter</b> May 2024 to 2026</li><li><b>Cybersecurity research, NSU</b> Ongoing</li></ul>', to: 'experience', link: 'See my experience' },
    { tab: 'Hire', title: 'Talk to me', html: '<p>Email is the quickest way to reach me.</p><p class="big1"><a href="mailto:atikur.shafi@northsouth.edu">atikur.shafi@northsouth.edu</a></p><p><a href="#resume">Read my resume</a></p>', to: 'contact', link: 'Send a message' }
  ]
};
document.documentElement.classList.toggle('no-todo', !window.SITE.showPlaceholders);
