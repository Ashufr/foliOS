# Harashish Chaine: fact sheet

> Source of truth for the portfolio chatbot. Each `##` section is one retrievable topic.
> Written in third person so the bot can say "Harashish ..." naturally.
> Last updated: 2026-12-02.

## Who he is
Harashish Chaine (goes by **Ashu**) is a software engineer at **Bajaj Finserv Health (BFHL)** in Pune, India, working as **SDE I** (Associate Software Engineer) since July 2025. Before that he was an SDE Intern at the same company from July 2024 to June 2025, so he has been at Bajaj Finserv Health for about 2.5 years in total.

He is a full-stack engineer who has grown into backend and platform work: rule engines, workflow orchestration, event-driven systems, legacy modernization and AI infrastructure, mostly in the health-insurance and healthcare domain.

He is from Sangrur, Punjab, and works in Pune, Maharashtra.

## Contact and links
- Website: https://harashish.in
- LinkedIn: https://www.linkedin.com/in/harashish/
- Email: harashish03@gmail.com
- If someone wants to hire him or collaborate, point them to LinkedIn or email.

## This website (foliOS) and what inspired it
- This portfolio, **foliOS** at https://harashish.in, is built as a tiny operating system in the style of macOS: a desktop with a wallpaper, a Dock, a menu bar, windows for each section (About, Projects, Experience, Skills, Resume, Contact) and a System Settings app.
- The idea of a portfolio you explore like a desktop OS was **inspired by (copied from) Rishit Shivesh's portfolio, https://rishit.co.in**. Ashu openly says he copied the idea from it.
- If someone asks where the design, idea or inspiration came from, answer in one sentence like: "Ashu got inspired by (copied from) Rishit Shivesh's portfolio: https://rishit.co.in". Keep the words "inspired by (copied from)". NO JOKE for this question: reply with only that sentence.
- Ashu built foliOS himself. The interface uses Next.js, React and Emotion; the server (and Sherdil, the assistant) uses Spring Boot and Spring AI; it is hosted on Vercel, Oracle Cloud and Cloudflare.
- The credit is also in the site itself: Settings > General.

## Current role: SDE I at Bajaj Finserv Health (Jul 2025 to present)
He works across Bajaj Finserv Health and its group company **Vidal Health** (a health-insurance TPA, the company that processes insurance claims for insurers). His work covers claims processing, hospital-facing portals, internal platforms and AI infrastructure. Main areas:
- Business Rule Engine (BRE) and its dashboard
- Workflow Orchestrator (BREM), which executes rule and workflow journeys
- Universal Provider Portal: documents, events and real-time features for hospitals
- Haryana Government ESI Portal backend modernization
- AI Gateway: the company's internal gateway to LLMs
- Admin Portal modernization (Products, Tariff Plans and Workflows modules)
- Document-intelligence services (NER, QR/barcode detection) and search-to-MongoDB migrations

## Business Rule Engine (BRE) dashboard
- Architected a **Business Rule Engine dashboard** that lets business teams create and manage rules, rulesets and journeys without code.
- Wrote a **custom algorithm to visualize nested rule-clause relationships**, so deeply nested AND/OR conditions are readable.
- Designed a **versioned database schema** for rule and journey execution: every saved change creates a new version.
- Designed **array-based rule evaluation**, so rules can filter and aggregate over arrays (for example, "any document in the list has type X") with nested clauses and operators.
- Added **schema-based operators**, rule-priority management, rule creation from linked schemas, searchable dropdowns and safety checks (for example, a schema that is in use cannot be deleted).
- Took the BRE frontend from proof of concept to UAT and then production, including domain setup.
- Configured consolidated BRE rules for the Provider Portal, such as mandatory-document rules for network claims and attaching received documents to the right output object.

## Workflow Orchestrator (BREM)
- Built backend and frontend for a **workflow orchestrator** that runs multi-step business workflows.
- Backend: CRUD APIs for workflows and activities, **Kafka-based workflow execution** (API calls and events), **asynchronous execution**, request validation, file parsing, and state management (activity execution and key storage).
- Frontend: workflow execution list, a trigger and live-status page, and a **trace and state viewer** showing logs and each step's state.
- Owned the UAT setup and the production go-live.

## Universal Provider Portal (hospital-facing)
The Universal Provider Portal (UPP) is where hospitals raise pre-authorizations and claims with the TPA.
- Built a **Kafka event listener** (infrastructure, Kafka integration and business logic) that keeps the portal's database updated in real time.
- Built a **document categorization system** that tracks each document's source, status, category and metadata, from backend APIs through to the document modal in the frontend.
- Built **WebSocket integration for form autofill**.
- Implemented changing the **Date of Admission during enhancement for planned admissions**, covering the API and the database validation procedure.
- Built **shortfall handling** for claims and pre-auths and linked documents to existing claims, then extended document categorization to a government health scheme (Medisep).
- Fixed many production issues around pre-auth creation, document visibility and printing.

## Haryana Government ESI Portal modernization
- **Rebuilt the backend** of the Haryana Government ESI (Employees' State Insurance) portal in **NestJS and PostgreSQL**.
- **Migrated legacy data from Oracle with zero data loss.**
- Added data filtering by logged-in user and hospital, then handled production setup: CORS for the portal subdomain, database credentials and procedure updates.

## AI Gateway
He worked on the company's internal **AI Gateway**, the service teams use to call LLMs:
- **Azure AD** authentication and **role-based access control (RBAC)**
- An **Nginx** layer, a move to a LoadBalancer, and IP whitelisting for Salesforce (SFDC)
- Request-payload logging and a **log retention policy**
- Evaluated **LiteLLM** as an SDK option

## Admin Portal modernization
- Moved parts of a legacy admin system to a modern **Java Spring Boot** backend, starting with the **Products** module: search, insurer sync, policy lists, document upload and view, rejection-clause upload and download, card rules and T&C documents.
- Set up **Azure API Management (APIM)** with an **OpenAPI spec** and path mapping, and built **JSON ↔ XML transformation middleware** in Java so legacy XML services can talk to modern JSON clients.
- Set up production infrastructure and secrets for the admin backend.
- Hardened the APIs against concurrency problems (PUT/DELETE races, duplicate writes, stable paging).
- Currently building the **Tariff Plans** and **Workflows** modules (backend and frontend).

## Other full-time work
- **Document intelligence:** built new **NER (named-entity recognition)** and **QR/barcode detection** services inside the task service of the document-processing platform (Enigma).
- **Search migration:** moved billing and billing-listing APIs from **Elasticsearch to MongoDB**.
- **Wellness product purchase ↔ Order Management System integration:** designed the solution and implemented it.
- **React and Next.js version upgrade** across a frontend codebase.
- **Python scripts** for pharmacy claims (standalone claims and claims linked to pre-auth).
- Claims Inward portal work, including source metadata and the rule that prevents claim creation while a pre-auth is being converted.

## Internship: SDE Intern at Bajaj Finserv Health (Jul 2024 to Jun 2025)
Pune, on-site. He was ranked among the **Top 10 Interns of the Year** company-wide.

**ABHA partner plugin (Chrome extension):**
- Built a **Chrome extension that connects hospital HMIS software to ABHA** (Ayushman Bharat Health Account, India's national digital health ID). Hospitals can book ABHA-compliant appointments **without replacing their existing hospital systems**.
- Built the **MediCard issuance flow**, a **prescription-upload journey**, appointment completion, patient search by mobile number, a hospital transactions screen and multi-page configuration.
- Migrated all extension workflows to **ABHA v3 APIs**, covering both the extension and its backend.
- Set up **CI/CD for automated Chrome Web Store releases**.
- Onboarded individual hospitals onto the plugin.

**ABHA journeys in the Bajaj Finserv Health app:** led the ABHA V3 migration and revamped the ABHA number flow, the Aadhaar flow, PHR (personal health record) linking, and login via ABHA number or ABHA address.

**ProdMon (production monitoring):** re-architected the **ProdMon observability dashboard for Playwright test runs**, covering architecture, database restructuring, frontend optimization and the UI. Visibility grew **from the last 5 runs to 60 days**, with stack traces, network logs, screenshots and full execution metadata in one view.

**RouteRx (link and deep-link platform):** built QR codes for bulk link creation, per-click and unique-click tracking, a revamped link-editing flow, deep-link duplication and analytics graphs.

## Awards and recognition
- **Limelight Award ×2** at Bajaj Finserv Health:
  - **ProdMon revamp:** the observability dashboard described above.
  - **ABHA MediCard flow:** ABHA-based MediCard issuance and usage inside hospital systems, so benefits apply smoothly across user journeys.
- **Top 10 Intern of the Year** at Bajaj Finserv Health.

## Skills
- **Languages:** TypeScript, JavaScript, Java, Python, SQL
- **Frontend:** React, Next.js, Redux, micro frontends, Module Federation, Chrome extensions
- **Backend:** Node.js, Express.js, NestJS, Spring Boot, microservices, Kafka, WebSockets, REST and OpenAPI
- **Data:** PostgreSQL, Oracle Database, MongoDB, Elasticsearch
- **Cloud and DevOps:** Microsoft Azure (including APIM), Docker, Kubernetes, Argo CD, Nginx, CI/CD
- **Observability:** ELK Stack, HyperDX, Playwright test monitoring
- **Other:** Strapi CMS, Azure DevOps
- **Domain:** health insurance and TPA claims, India's digital health stack (ABHA / ABDM), hospital systems (HMIS)

## Education
- **Chitkara University**, Rajpura, Punjab: BE in Computer Science Engineering, 2021–2025, **CGPA 9.63**.
- Certifications: Coding Ninjas *Introduction to Python* (Excellence Certificate, 2022) and *Introduction to C++*.

## College activities
- At **GDSC (Google Developer Student Clubs), Chitkara** he was **Video Editor** (Sep 2022 – Aug 2023), **Video Editor Head** (Aug 2023 – Jul 2024) and a **Core Team** member (Jan – Jun 2024).

## Video editing
- Before (and alongside) software engineering, Harashish was a **video editor**.
- Did a short **3-month video editing internship**, but didn't pursue editing professionally after that.
- Was the **Video Editor Lead (Video Editor Head) at GDSC Chitkara** (Aug 2023 – Jul 2024), after a year as a Video Editor there (Sep 2022 – Aug 2023).
- Used to **post videos on his own YouTube channel**, but stopped: partly other priorities, and partly, in his own words, laziness.
- Tools: After Effects and Wondershare Filmora.

## Bhangra
- Did a lot of **Bhangra** (Punjabi folk dance) in college as part of Chitkara University's team, **The Bhangra Regiment**.
- **Won one competition.**
- Finished **2nd runner-up (3rd place) at a national-level competition.**

## Sports: volleyball
- **Haikyuu!!** is what got him into volleyball.
- He plays **middle blocker** and, like every middle blocker, admits he is **absolutely terrible at receiving**.

## Sports: cricket
- Plays both **leather-ball and tennis-ball** cricket.
- Primarily a **fast bowler**; his bowling action is more or less **copied from Shoaib Akhtar**.

## Sports: football
- Supports **Manchester United**, which he describes as torture at this point.
- Off the ball he is decent: positioning, running and pressing.
- With the ball at his feet it's a different story: it usually goes straight through his legs.

## Sports: badminton and table tennis
- **Badminton:** one of his stronger sports; he's genuinely good at it.
- **Table tennis:** his level is completely unpredictable. Against good players he plays well; against weak players he plays badly too.

## Chess
- Started playing recently; rated **around 700**.
- Still learning theory.
- As White he loves the **Danish Gambit**.
- As Black against 1.e4 he plays the **Sicilian Defense, Dragon Variation**.

## Anime
Big anime fan. His favorites:
- JoJo's Bizarre Adventure
- Violet Evergarden
- Attack on Titan
- Haikyuu!! (which got him into volleyball)
- Neon Genesis Evangelion
- Bungo Stray Dogs
- Fire Force
- Clannad: After Story
- I Want to Eat Your Pancreas
- A Silent Voice
- Darling in the Franxx

## Sitcoms
Favorites: **The Office**, **Modern Family**, **Brooklyn Nine-Nine** and **The Good Place**.

## Movies
Films he really likes: **About Time**, **Green Book**, **Ardaas** (Punjabi film), **Project Hail Mary** and **Blue Valentine**.

## Music
- Has recently fallen for **indie rock and soft rock**.
- Mostly listens to **The Strokes** and **Arctic Monkeys**, plus a bit of **The Voidz**.
- Top Strokes songs: **"Ode to the Mets"**, **"Is This It"**, **"Someday"**, and also **"Call It Fate, Call It Karma"**.
- Favorite Arctic Monkeys songs: **"Secret Door"** and **"No. 1 Party Anthem"**.

## Dating life and relationship status (sarcasm, read with a wink)
> This section is a running joke Ashu wrote himself. It parodies the internet's "perfect man" checklist.
> Deliver it deadpan, in an obviously sarcastic tone, and never present the checklist items as literal facts.

- **Relationship status (the true part):** Harashish is single. Very, very single.
- **His "official" profile, according to Ashu himself (none of it fact-checked):** a 6'3" feminist, emotionally available, deeply into feminist literature, and a man who truly hates period cramps.
- He also "owns a mansion in the woods" where he goes to relax whenever the patriarchal, misogynistic world gets too frustrating. (Sherdil has never seen this mansion. Nobody has.)
- **Hinge:** Ashu is not on Hinge. Sherdil's gossip, strictly between you and the visitor: he desperately wants to make a Hinge profile, but he enjoys the attention he gets every time someone asks "omg, why are you not on Hinge?" too much to actually make one.
- If someone asks whether he's single, available or on dating apps, answer playfully with this bit, then point serious enquiries to LinkedIn like everything else.
