import { groundProfile } from "../src/ground";
import { sourceText } from "../src/ai";
import { defaultState, type Entry, type Job, type Profile, type State } from "../src/types";

/** Sample data for the browser demo. Everyone and every employer here is made up; links use example.com. */

const dayMs = 864e5;
const iso = (days: number) => new Date(Date.now() + days * dayMs).toISOString();
/** ReadyTalent writes dates as d/m/yyyy, job boards as yyyy-mm-dd. */
const dmy = (days: number) => { const d = new Date(Date.now() + days * dayMs); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };
const ymd = (days: number) => iso(days).slice(0, 10);

const profile: Profile = {
  name: "Alex Tan", email: "alex.tan@example.com", phone: "+65 0000 0000", location: "Singapore",
  availability: `May – Aug ${new Date().getFullYear() + 1} (full-time)`,
  portfolio: "https://alextan.example.com", linkedin: "", github: "https://code.example.com/alextan", links: "",
  summary: "Computer Science student who builds full-stack web apps and data tools.",
  skills: ["Python", "TypeScript", "React", "Node.js", "SQL", "PostgreSQL", "Docker", "Git", "GitHub Actions", "AWS", "Linux", "pandas", "scikit-learn", "Flask", "WebSockets", "PowerShell", "HTML", "CSS"],
  education: [{
    title: "Bachelor of Science in Computer Science", org: "Singapore Institute of Technology", location: "Singapore", dates: "2024 – 2028",
    details: ["GPA 4.3 / 5.0", "Relevant coursework: Databases, Algorithms, Operating Systems, Computer Networks, Statistics"],
  }],
  experience: [
    {
      title: "Software Engineering Intern", org: "Acme Fintech", location: "Singapore", dates: "May 2026 – Aug 2026",
      details: [
        "Built a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes",
        "Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records",
        "Added automated tests and CI checks with GitHub Actions",
        "Demonstrated new features to the operations team every two weeks",
      ],
    },
    {
      title: "IT Support Assistant (part-time)", org: "Campus Helpdesk", location: "Singapore", dates: "Jan 2025 – Apr 2026",
      details: [
        "Resolved about 20 support tickets a week for staff and students",
        "Wrote 12 how-to guides for common account and Wi-Fi problems",
        "Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop",
      ],
    },
  ],
  projects: [
    {
      title: "Campus Bus Tracker", org: "Node.js, React, WebSockets, PostgreSQL", location: "", dates: "2026",
      details: ["Shows live bus arrivals, pushed to the browser over WebSockets", "Used by 300 students weekly", "Runs in Docker containers on AWS, deployed from GitHub Actions"],
    },
    {
      title: "Recipe Recommender", org: "Python, scikit-learn, Flask", location: "", dates: "2025",
      details: ["Recommends recipes from the ingredients at hand, trained on 20,000 recipes", "Won 2nd place out of 40 teams at a campus hackathon"],
    },
    {
      title: "Transit Delay Dashboard", org: "Python, pandas, SQL", location: "", dates: "2025",
      details: ["Cleaned and joined 1.2 million arrival records with pandas", "Validated each load with row counts and duplicate checks", "Charted delays by route and hour in a weekly report"],
    },
    {
      title: "Home Network Monitor", org: "Python, Linux, Raspberry Pi", location: "", dates: "2025",
      details: ["Collects login and firewall logs from 6 devices", "Sends an alert after 5 failed logins in a minute", "Documented the setup so others can repeat it"],
    },
    { title: "Study Timer", org: "Kotlin, Android", location: "", dates: "2024", details: ["Android timer app written for a first-year module"], onlyIfVeryRelevant: true },
  ],
  awards: ["2nd place, Campus Hackathon 2025"],
  sections: [{
    title: "Leadership & Co-Curricular Activities",
    entries: [
      { title: "Technical Lead", org: "Computing Club", location: "", dates: "2025 – Present", details: ["Ran 6 beginner programming workshops for 80 students", "Reviews code for a team of 5 volunteers"] },
      { title: "Orientation Group Leader", org: "Student Union", location: "", dates: "2025", details: ["Guided 15 new students through their first week"] },
    ],
  }],
  additional: ["Soft Skills: Communication | Teamwork | Problem Solving | Documentation", "Languages: English | Mandarin"],
};

const about = "Fluent in English and Mandarin. Enjoys explaining technical work to people outside the team.";

/** What the AI would have answered for one job. Lists name entries of the profile above, best first. */
type Prepared = {
  keywords: string[]; summary: string; skills: string[]; softSkills: string;
  /** Bullets for the two jobs in the profile, then [project title, bullets]. */
  intern: string[]; support: string[]; projects: [string, string[]][]; leadership: string[];
  letter: string;
};
type Sample = { job: Job; prepared: Prepared };

const job = (j: Partial<Job> & Pick<Job, "id" | "title" | "company" | "skills" | "description" | "requirements" | "posted" | "deadline">, whatTheyDo: string): Job => ({
  type: "", salary: "", location: "", vacancies: "", website: "", active: true, scrapedAt: iso(-1),
  companyProfile: `${whatTheyDo}\n\n(Made-up company. This posting was written for the demo.)`, ...j,
});
const lines = (...s: string[]) => s.map((x) => `• ${x}`).join("\n");

export const samples: Sample[] = [
  {
    job: job({
      id: "demo-1", title: "Software Engineer Intern", company: "Otterly Analytics", type: "Internship", salary: "$1,800 / month", location: "one-north", vacancies: "2",
      programmes: ["Bachelor of Science (Hons) in Computing Science"], posted: dmy(-3), deadline: dmy(9), skills: ["Python", "React", "TypeScript", "SQL", "Git"],
      description: "Join the team behind our analytics platform. You will build internal dashboards in React and the Python services that feed them, and ship something every week.\n\n" + lines("Build and test dashboard features with a mentor", "Write Python services that read from PostgreSQL", "Join product managers in fortnightly demos"),
      requirements: lines("Studying Computer Science or a related degree", "Comfortable with Python and one front-end framework", "Clear communication"),
    }, "Otterly Analytics makes reporting tools for small shops."),
    prepared: {
      keywords: ["Python", "React", "TypeScript", "SQL", "PostgreSQL", "Git", "dashboard", "automated tests", "CI", "Communication", "Teamwork", "product managers", "GraphQL"],
      summary: "Computer Science student applying for software engineering internships. Built a React and TypeScript dashboard at Acme Fintech that cut report preparation from 2 hours to 10 minutes, and runs a live bus tracker used by 300 students weekly.",
      skills: ["Python", "React", "TypeScript", "SQL", "PostgreSQL", "Git", "GitHub Actions", "Node.js", "Docker", "WebSockets", "HTML", "CSS"], softSkills: "Communication | Teamwork | Problem Solving",
      intern: ["Built a React and TypeScript dashboard for the operations team, cutting report preparation from 2 hours to 10 minutes", "Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records", "Demonstrated new features every two weeks and added automated tests and CI checks with GitHub Actions"],
      support: ["Resolved about 20 support tickets a week for staff and students", "Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop"],
      projects: [["Campus Bus Tracker", ["Built a React front end that shows live bus arrivals over WebSockets, used by 300 students weekly", "Deploys Docker containers to AWS from GitHub Actions"]], ["Transit Delay Dashboard", ["Cleaned and joined 1.2 million arrival records with pandas", "Charted delays by route and hour in a weekly report"]], ["Recipe Recommender", ["Built a Flask app that recommends recipes, trained on 20,000 recipes", "Won 2nd place out of 40 teams at a campus hackathon"]]],
      leadership: ["Technical Lead"],
      letter: `I am a Computer Science student at the Singapore Institute of Technology, and I would like to join Otterly Analytics as a Software Engineer Intern. Your team builds dashboards in React with Python services behind them, which is the work I did last summer.

At Acme Fintech I built a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes. I also wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records, and added automated tests and CI checks. Every two weeks I showed new features to the operations team.

Outside work I built a campus bus tracker that 300 students use weekly. It pushes live arrivals to the browser and runs in Docker containers on AWS. I would bring the same care for real users to your weekly releases.`,
    },
  },
  {
    job: job({
      id: "demo-2", title: "Data Engineering Intern", company: "Quokka Freight", type: "Internship", salary: "$1,600 / month", location: "Jurong East", vacancies: "1",
      programmes: ["Bachelor of Science (Hons) in Computing Science", "Bachelor of Engineering (Hons) in Electronics and Data Engineering"], posted: dmy(-6), deadline: dmy(4), skills: ["Python", "SQL", "pandas", "PostgreSQL", "Airflow"],
      description: "Help us turn shipment records into data people can trust.\n\n" + lines("Build Python pipelines that load shipment data into PostgreSQL", "Add data validation and fix quality problems at the source", "Prepare weekly reports for the operations team"),
      requirements: lines("Good Python and SQL", "Has worked with large datasets", "Attention to detail", "Airflow is a bonus"),
    }, "Quokka Freight moves parcels between warehouses."),
    prepared: {
      keywords: ["Python", "SQL", "pandas", "PostgreSQL", "data validation", "duplicate checks", "weekly report", "Airflow", "ETL", "Problem Solving", "Documentation"],
      summary: "Computer Science student applying for data engineering internships. Wrote Python services that reconcile 50,000 daily transactions at Acme Fintech, and cleaned and joined 1.2 million transit records with checks on every load.",
      skills: ["Python", "SQL", "PostgreSQL", "pandas", "Docker", "Linux", "Git", "GitHub Actions", "AWS", "scikit-learn"], softSkills: "Problem Solving | Documentation | Communication",
      intern: ["Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records", "Built a dashboard for the operations team that cut report preparation from 2 hours to 10 minutes", "Added automated tests and CI checks with GitHub Actions"],
      support: ["Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop", "Wrote 12 how-to guides for common account and Wi-Fi problems"],
      projects: [["Transit Delay Dashboard", ["Cleaned and joined 1.2 million arrival records with pandas and SQL", "Added data validation to each load with row counts and duplicate checks", "Charted delays by route and hour in a weekly report"]], ["Recipe Recommender", ["Trained a scikit-learn recommender on 20,000 recipes"]], ["Campus Bus Tracker", ["Stores live bus arrivals in PostgreSQL for 300 weekly users"]]],
      leadership: ["Technical Lead"],
      letter: `I would like to apply for the Data Engineering Intern role at Quokka Freight. Your posting asks for someone who can make shipment data trustworthy, and checking data is the part of my projects I care about most.

For my Transit Delay Dashboard I cleaned and joined 1.2 million arrival records with pandas and SQL. Each load is validated with row counts and duplicate checks, so a bad file is caught before it reaches the weekly report.

At Acme Fintech I wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records, and built a dashboard that cut report preparation from 2 hours to 10 minutes. I demonstrated the work to the operations team every two weeks. I have not used Airflow yet and would be glad to learn it with your team.`,
    },
  },
  {
    job: job({
      id: "demo-3", title: "Cybersecurity Analyst Intern", company: "Moonsnail Security", type: "Internship", salary: "$1,500 / month", location: "Raffles Place", vacancies: "3",
      programmes: ["Bachelor of Science (Hons) in Information and Communications Technology (Information Security)"], posted: dmy(-10), deadline: dmy(2), skills: ["Linux", "Python", "Networking", "SIEM"],
      description: "Work beside our analysts as they watch over customer networks.\n\n" + lines("Review alerts and firewall logs", "Write Python scripts that speed up routine checks", "Document incidents and follow-up steps"),
      requirements: lines("Interest in security monitoring", "Basic Linux and networking knowledge", "Careful documentation"),
    }, "Moonsnail Security watches networks for small clinics."),
    prepared: {
      keywords: ["Linux", "Python", "firewall logs", "alert", "Computer Networks", "Documentation", "SIEM", "incident response", "support tickets", "PowerShell"],
      summary: "Computer Science student applying for security analyst internships. Built a Linux monitor that collects login and firewall logs from 6 devices and alerts on repeated failed logins, and resolved about 20 support tickets a week at a campus helpdesk.",
      skills: ["Linux", "Python", "PowerShell", "Docker", "Git", "SQL", "AWS", "GitHub Actions"], softSkills: "Documentation | Problem Solving | Communication",
      intern: ["Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records", "Added automated tests and CI checks with GitHub Actions"],
      support: ["Resolved about 20 support tickets a week for staff and students", "Wrote 12 how-to guides for common account and Wi-Fi problems", "Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop"],
      projects: [["Home Network Monitor", ["Collects login and firewall logs from 6 devices", "Sends an alert after 5 failed logins in a minute", "Documented the setup so others can repeat it"]], ["Campus Bus Tracker", ["Runs in Docker containers on AWS, deployed from GitHub Actions"]]],
      leadership: ["Technical Lead"],
      letter: `I am applying for the Cybersecurity Analyst Intern role at Moonsnail Security. I like the patient side of security: reading logs, noticing what looks wrong and writing down what was done about it.

My Home Network Monitor does this on a small scale. It collects login and firewall logs from 6 devices with Python on Linux, and sends an alert after 5 failed logins in a minute. I documented the setup so that other people can repeat it.

At the Campus Helpdesk I resolved about 20 support tickets a week and wrote 12 how-to guides for common account and Wi-Fi problems. I have not worked with a commercial SIEM, and learning one beside your analysts is a large part of why I am applying.`,
    },
  },
  {
    job: job({
      id: "demo-4", title: "Full Stack Developer (Fresh Grad)", company: "Kopi Comet Labs", type: "Full-Time", salary: "$4,200 - $5,000 / month", location: "Punggol", vacancies: "1",
      programmes: ["Bachelor of Science (Hons) in Computing Science"], posted: dmy(-14), deadline: dmy(16), skills: ["Node.js", "React", "PostgreSQL", "Docker", "AWS"],
      description: "Build ordering software for cafés from the database to the counter screen.\n\n" + lines("Own features end to end in Node.js and React", "Keep live order updates fast with WebSockets", "Deploy with Docker on AWS"),
      requirements: lines("Has shipped a web app that people use", "Node.js, React and SQL", "Works well in a small team"),
    }, "Kopi Comet Labs builds ordering software for cafés."),
    prepared: {
      keywords: ["Node.js", "React", "WebSockets", "PostgreSQL", "Docker", "AWS", "SQL", "TypeScript", "Teamwork", "Kubernetes", "payments"],
      summary: "Computer Science student applying for full-stack developer roles. Built and runs a bus tracker in Node.js, React and WebSockets that 300 students use weekly, and shipped a React dashboard to an operations team at Acme Fintech.",
      skills: ["Node.js", "React", "TypeScript", "PostgreSQL", "WebSockets", "Docker", "AWS", "SQL", "GitHub Actions", "Git", "Python", "HTML", "CSS"], softSkills: "Teamwork | Communication | Problem Solving",
      intern: ["Built and shipped a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes", "Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records", "Added automated tests and CI checks with GitHub Actions"],
      support: ["Resolved about 20 support tickets a week for staff and students"],
      projects: [["Campus Bus Tracker", ["Built a Node.js and React app that pushes live bus arrivals to the browser over WebSockets", "Used by 300 students weekly", "Runs in Docker containers on AWS, deployed from GitHub Actions"]], ["Recipe Recommender", ["Built a Flask web app around a recommender trained on 20,000 recipes", "Won 2nd place out of 40 teams at a campus hackathon"]]],
      leadership: ["Technical Lead", "Orientation Group Leader"],
      letter: `I would like to join Kopi Comet Labs as a Full Stack Developer. You are looking for someone who has shipped a web app that people use, and I have one running today.

My Campus Bus Tracker shows live bus arrivals to 300 students weekly. I wrote the Node.js server and the React front end, store the data in PostgreSQL and push updates over WebSockets. It runs in Docker containers on AWS and deploys from GitHub Actions. Live order screens for a café need the same thing: the right state on every screen, quickly.

At Acme Fintech I shipped a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes, and showed new features to the operations team every two weeks. I also review code for a team of 5 volunteers in the Computing Club, so I am used to small teams where everyone reads each other's work.`,
    },
  },
];

const boards: Sample[] = [
  {
    job: job({
      id: "demo-5", source: "linkedin", title: "Junior Frontend Engineer", company: "Paper Lantern Commerce", type: "Full-time", employment: "Full-time", workplace: "Hybrid", level: "Entry level",
      salary: "$4,500 / month", location: "Tampines", posted: ymd(-2), deadline: ymd(20), skills: ["React", "TypeScript", "CSS", "Accessibility"],
      description: "Make our online shop faster and easier to use on every screen size.\n\n" + lines("Build storefront pages in React and TypeScript", "Work with designers on accessible components", "Measure and improve page speed"),
      requirements: lines("React and TypeScript in a real project", "Solid HTML and CSS", "Some knowledge of accessibility"),
    }, "Paper Lantern Commerce runs an online craft shop."),
    prepared: {
      keywords: ["React", "TypeScript", "HTML", "CSS", "front end", "accessibility", "Communication", "dashboard", "automated tests", "Figma"],
      summary: "Computer Science student applying for junior frontend roles. Built a React and TypeScript dashboard for an operations team at Acme Fintech and the React front end of a bus tracker used by 300 students weekly.",
      skills: ["React", "TypeScript", "HTML", "CSS", "Node.js", "WebSockets", "Git", "GitHub Actions", "Docker"], softSkills: "Communication | Teamwork | Problem Solving",
      intern: ["Built a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes", "Demonstrated new features to the operations team every two weeks", "Added automated tests and CI checks with GitHub Actions"],
      support: ["Wrote 12 how-to guides for common account and Wi-Fi problems", "Resolved about 20 support tickets a week for staff and students"],
      projects: [["Campus Bus Tracker", ["Built the React front end that shows live bus arrivals over WebSockets", "Used by 300 students weekly"]], ["Recipe Recommender", ["Built a Flask app that recommends recipes from the ingredients at hand", "Won 2nd place out of 40 teams at a campus hackathon"]]],
      leadership: ["Technical Lead"],
      letter: `I am applying to be a Junior Frontend Engineer at Paper Lantern Commerce. I enjoy the part of an app people touch, and I have built two that are used by others.

At Acme Fintech I built a React and TypeScript dashboard that cut report preparation from 2 hours to 10 minutes. I showed new features to the operations team every two weeks, and added automated tests and CI checks.

I then wrote the React front end of a campus bus tracker that 300 students use weekly, with live arrivals arriving over WebSockets. Accessibility is an area where I want to learn more, and working with your designers on components for a real shop would be a very good place to do it.`,
    },
  },
  {
    job: job({
      id: "demo-6", source: "linkedin", title: "Cloud Engineering Intern", company: "Northbound Nimbus", type: "Internship", employment: "Internship", workplace: "Remote", level: "Internship",
      salary: "US$2,000 / month", location: "Remote", posted: ymd(-4), deadline: ymd(12), skills: ["AWS", "Docker", "Linux", "Terraform", "Python"],
      description: "Keep our customers' servers healthy from anywhere.\n\n" + lines("Automate routine cloud work with Python", "Package services in Docker and deploy them on AWS", "Write runbooks the whole team can follow"),
      requirements: lines("Linux and Docker basics", "Any experience with AWS", "Clear written documentation", "Terraform is a bonus"),
    }, "Northbound Nimbus runs servers for small businesses."),
    prepared: {
      keywords: ["AWS", "Docker", "Linux", "Python", "GitHub Actions", "CI", "Terraform", "Documentation", "monitoring", "PowerShell"],
      summary: "Computer Science student applying for cloud engineering internships. Deploys a bus tracker used by 300 students weekly to AWS in Docker containers from GitHub Actions, and built a Linux monitor that watches 6 devices.",
      skills: ["AWS", "Docker", "Linux", "Python", "GitHub Actions", "PowerShell", "Git", "PostgreSQL", "Node.js"], softSkills: "Documentation | Problem Solving | Communication",
      intern: ["Added automated tests and CI checks with GitHub Actions", "Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records"],
      support: ["Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop", "Wrote 12 how-to guides for common account and Wi-Fi problems"],
      projects: [["Campus Bus Tracker", ["Runs in Docker containers on AWS, deployed from GitHub Actions", "Serves live arrivals to 300 students weekly"]], ["Home Network Monitor", ["Collects login and firewall logs from 6 devices", "Sends an alert after 5 failed logins in a minute", "Documented the setup so others can repeat it"]]],
      leadership: ["Technical Lead"],
      letter: `I would like to apply for the Cloud Engineering Intern role at Northbound Nimbus. I like automating a job once and writing down how it works, and your posting describes both halves of that.

My Campus Bus Tracker runs in Docker containers on AWS and deploys from GitHub Actions. It has 300 student users weekly. I also built a monitor on Linux that collects logs from 6 devices and sends an alert after 5 failed logins in a minute.

At the Campus Helpdesk I scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop, and wrote 12 how-to guides for common account and Wi-Fi problems. I would bring the same habit to your runbooks. Terraform is new to me, and I am keen to learn it.`,
    },
  },
  {
    job: job({
      id: "demo-7", source: "indeed", title: "IT Support Engineer", company: "Tall Teacup Systems", type: "Full-time", employment: "Full-time", workplace: "On-site", level: "Entry level",
      salary: "$42,000 a year", location: "Woodlands", posted: ymd(-7), deadline: ymd(6), skills: ["Windows", "PowerShell", "Networking", "Customer service"],
      description: "Be the friendly first call when something stops working.\n\n" + lines("Resolve support tickets by phone and on site", "Set up laptops and accounts", "Write guides that stop the same problem coming back"),
      requirements: lines("Has supported users before", "PowerShell or another scripting language", "Patient and clear communication", "Mandarin is helpful for some customers"),
    }, "Tall Teacup Systems looks after office computers."),
    prepared: {
      keywords: ["support tickets", "PowerShell", "laptop setup", "how-to guides", "Computer Networks", "Communication", "Mandarin", "Windows", "Active Directory", "Problem Solving"],
      summary: "Computer Science student applying for IT support roles. Resolved about 20 support tickets a week at a campus helpdesk, wrote 12 how-to guides and scripted laptop setup down from 45 to 15 minutes.",
      skills: ["PowerShell", "Linux", "Python", "SQL", "Docker", "Git"], softSkills: "Communication | Problem Solving | Documentation | Teamwork",
      intern: ["Demonstrated new features to the operations team every two weeks", "Built a dashboard that cut report preparation from 2 hours to 10 minutes"],
      support: ["Resolved about 20 support tickets a week for staff and students", "Scripted laptop setup in PowerShell, cutting it from 45 to 15 minutes per laptop", "Wrote 12 how-to guides for common account and Wi-Fi problems"],
      projects: [["Home Network Monitor", ["Collects login and firewall logs from 6 devices", "Documented the setup so others can repeat it"]], ["Campus Bus Tracker", ["Keeps a live service running for 300 students weekly"]]],
      leadership: ["Orientation Group Leader", "Technical Lead"],
      letter: `I am applying for the IT Support Engineer role at Tall Teacup Systems. I have spent more than a year on a helpdesk and still enjoy the moment when someone's laptop starts working again.

At the Campus Helpdesk I resolved about 20 support tickets a week for staff and students. I wrote 12 how-to guides for common account and Wi-Fi problems, so people could fix them on their own. I also scripted laptop setup in PowerShell, which cut it from 45 to 15 minutes per laptop.

I speak English and Mandarin, so I can help customers in either language. In the Computing Club I ran 6 beginner workshops for 80 students, which was good practice in explaining things patiently and without jargon.`,
    },
  },
  {
    job: job({
      id: "demo-8", source: "linkedin", title: "Data Analyst Intern", company: "Quiet Harbour Insights", type: "Internship", employment: "Internship", workplace: "Hybrid", level: "Internship",
      salary: "$1,700 / month", location: "Bishan", posted: ymd(-1), deadline: ymd(25), skills: ["SQL", "Python", "Statistics", "Data visualisation"],
      description: "Help community groups understand their own numbers.\n\n" + lines("Clean survey and attendance data in Python", "Answer questions with SQL and clear charts", "Present findings to people who are not analysts"),
      requirements: lines("Python or SQL", "Some statistics", "Explains results in plain language"),
    }, "Quiet Harbour Insights does research for community groups."),
    prepared: {
      keywords: ["SQL", "Python", "pandas", "Statistics", "weekly report", "dashboard", "data visualisation", "Communication", "Tableau", "duplicate checks"],
      summary: "Computer Science student applying for data analyst internships. Cleaned and joined 1.2 million transit records and charted delays in a weekly report, and built a dashboard that cut report preparation from 2 hours to 10 minutes.",
      skills: ["SQL", "Python", "pandas", "PostgreSQL", "scikit-learn", "Git", "React", "TypeScript"], softSkills: "Communication | Problem Solving | Teamwork",
      intern: ["Built a dashboard that cut report preparation from 2 hours to 10 minutes", "Demonstrated new features to the operations team every two weeks", "Wrote Python services that reconcile 50,000 daily transactions against PostgreSQL records"],
      support: ["Wrote 12 how-to guides for common account and Wi-Fi problems", "Resolved about 20 support tickets a week for staff and students"],
      projects: [["Transit Delay Dashboard", ["Cleaned and joined 1.2 million arrival records with pandas and SQL", "Charted delays by route and hour in a weekly report", "Validated each load with row counts and duplicate checks"]], ["Recipe Recommender", ["Trained a scikit-learn recommender on 20,000 recipes", "Won 2nd place out of 40 teams at a campus hackathon"]]],
      leadership: ["Technical Lead"],
      letter: `I would like to join Quiet Harbour Insights as a Data Analyst Intern. Helping community groups understand their own numbers needs careful analysis and plain language, and I enjoy both.

In my Transit Delay Dashboard I cleaned and joined 1.2 million arrival records with pandas and SQL, checked each load for duplicates, and charted delays by route and hour in a weekly report.

At Acme Fintech I built a dashboard that cut report preparation from 2 hours to 10 minutes and presented it to the operations team every two weeks. I also ran 6 beginner programming workshops for 80 students, so I am used to explaining technical ideas to people who are new to them.`,
    },
  },
];
export const readyTalentJobs = samples.map((s) => s.job);
export const boardJobs = boards.map((s) => s.job);
samples.push(...boards);

const pick = (list: Entry[], title: string, details?: string[]): Entry => { const e = list.find((x) => x.title === title)!; return details ? { ...e, details } : e; };

/** The answers in the shape the AI returns them; the app's own fact rules (src/ground.ts) still run on the resume. */
export const answerResume = ({ prepared: p }: Sample): Partial<Profile> => ({
  summary: p.summary, skills: p.skills, education: profile.education,
  experience: profile.experience.map((e, i) => ({ ...e, details: i ? p.support : p.intern })),
  projects: p.projects.map(([title, details]) => pick(profile.projects, title, details)),
  sections: profile.sections.map((s) => ({ ...s, entries: p.leadership.map((t) => pick(s.entries, t)) })),
  additional: [`Soft Skills: ${p.softSkills}`, "Languages: English | Mandarin"],
});
export const answerLetter = ({ prepared: p }: Sample, me: Profile) =>
  `Dear Hiring Manager,\n\n${p.letter}\n\n${me.availability ? `I am available ${me.availability}. ` : ""}Thank you for reading my application.\n\nSincerely,\n\n${me.name}`;
export const answerRoles = ["Backend Engineer Intern", "Data Engineer Intern", "Full Stack Developer", "Cloud Support Associate", "DevOps Intern", "QA Automation Engineer"];
export const answerTerms = ["software engineer intern", "react developer", "python developer intern", "data engineer intern", "junior full stack", "cloud intern aws"];

/** Approximate positions of a few MRT stations, for the "Near" filter. */
export const places: Record<string, { lat: number; lon: number }> = {
  "one-north": { lat: 1.2996, lon: 103.7876 }, "jurong east": { lat: 1.3331, lon: 103.7422 }, "raffles place": { lat: 1.284, lon: 103.8515 },
  punggol: { lat: 1.4052, lon: 103.9023 }, tampines: { lat: 1.3533, lon: 103.9452 }, woodlands: { lat: 1.437, lon: 103.7865 }, bishan: { lat: 1.351, lon: 103.8485 },
  orchard: { lat: 1.304, lon: 103.8318 }, clementi: { lat: 1.3151, lon: 103.7652 },
};

/** What a first-time visitor starts with: one job applied for, two with a finished resume and letter. */
export function seedState(): State {
  const done = [samples[0], samples[3]];
  const analyst = boards[3];
  return {
    ...defaultState, _rev: 1, profile, about, provider: "claude-code", warnTokens: false,
    saved: ["demo-1", "demo-4"], applied: { "demo-4": iso(-8) }, appStatus: { "demo-4": "Shortlisted" },
    interests: ["Software Engineer", "Data Analyst"],
    searchTerms: [{ term: "Software Engineer", on: true }, { term: "Data Analyst", on: true }, { term: "react intern", on: false }],
    keywords: Object.fromEntries(done.map((s) => [s.job.id, s.prepared.keywords])),
    tailored: Object.fromEntries(done.map((s) => [s.job.id, groundProfile(profile, answerResume(s), sourceText(profile, about))])),
    covers: Object.fromEntries(done.map((s) => [s.job.id, answerLetter(s, profile)])),
    generatedAt: Object.fromEntries(done.flatMap((s) => [[`resume:${s.job.id}`, iso(-1)], [`letter:${s.job.id}`, iso(-1)]])),
    targets: [{
      title: "Data Analyst", at: iso(-1), jobs: [analyst.job, samples[1].job],
      posting: "Turn raw data into answers that teams can act on.\n\nResponsibilities\n" + lines("Clean and join data from several sources", "Write SQL queries and build dashboards", "Check data quality before publishing", "Present findings to non-technical teams") + "\n\nRequirements\n" + lines("SQL and Python", "Basic statistics", "Clear communication") + "\n\nNice to have\n" + lines("Tableau or Power BI", "Experience with large datasets"),
      terms: ["data analyst", "junior data analyst", "data analyst intern", "reporting analyst", "sql analyst"],
      keywords: ["data", "analyst", "sql", "python", "pandas", "statistics", "dashboard", "reports", "validation"],
    }],
  };
}
