/* My interview rounds, loaded into the home dashboard's Interviews card.
   The first load fills the card. After that, raising "version" only fills in what the page
   doesn't have yet (e.g. a round's questions), so edits made on the page are kept.
   Each round: label, who, date (YYYY-MM-DD) or dateText, topics, strong, weak (items split by ";"),
   status, asked (questions; end one with " ⚠" if you missed it or were weak on it). */
window.LEARN_MY_INTERVIEWS = {
  version: 2,
  companies: [
    { name: "ZoomInfo", rounds: [
      { label: "Technical", who: "Vinod", date: "2026-11-12",
        topics: "Intro, IC fit, API authoring, authN vs authZ, status codes, API gateway, to-do API design, soft delete",
        strong: "Project background", weak: "401 vs 402 slip; long answers", status: "Expected negative",
        asked: [
          "Intro, tied to API and MCP work",
          "Comfortable with an IC role?",
          "Authored APIs from scratch, or consumed them?",
          "Authentication vs authorization",
          "Status code for failed authentication / failed authorization ⚠",
          "When do you get a 429?",
          "What is an API gateway, and why use one?",
          "Design a to-do list API",
          "Hard delete or soft delete?",
          "Your questions for me"
        ] } ] },
    { name: "NineLeap", rounds: [
      { label: "Screening", who: "", date: "2026-11-18",
        topics: "Recent Java work, microservices, Elasticsearch, deployments, cloud",
        strong: "Elasticsearch use", weak: "Long intro; thin on cloud", status: "Passed to technical",
        asked: [
          "Recent Java work and your own contributions",
          "Other microservices implementations",
          "Elasticsearch: have you used it, and for what purpose?",
          "Deployment experience; on-prem or cloud?",
          "Cloud experience"
        ] } ] },
    { name: "Prodpt", rounds: [
      { label: "Technical", who: "Abdullah", date: "2026-11-20",
        topics: "Slow API deep dive, Redis, k6 numbers, Kafka flow, main method",
        strong: "Redis design", weak: "Numbers shifted under grilling; void main question", status: "Not progressed",
        asked: [
          "Tell me about yourself",
          "Why was the API slow? What does it return? What latency should it have?",
          "Are you assuming those numbers? ⚠",
          "How does the Redis layer work? Stale or duplicate data?",
          "Virtual users, requests per second, cloud or on-prem, number of pods",
          "Kafka: how you used it, events per second, an event flow",
          "Explain public static void main(String[] args)",
          "If main is void, how does it return a result? ⚠"
        ] } ] },
    { name: "KPMG", rounds: [
      { label: "Technical", who: "Arun", date: "2026-11-23",
        topics: "Coding (non-repeating chars, duplicates), HashMap vs CHM, abstract class, DI, slow SQL",
        strong: "Coding got done", weak: "Core Java basics; no plan before coding", status: "Open",
        asked: [
          "Intro and lead experience",
          "Coding: non-repeating characters (Java 8), then duplicate elements in an array",
          "HashMap vs ConcurrentHashMap",
          "What is an abstract class?",
          "What is dependency injection?",
          "Improving slow SQL queries"
        ] } ] },
    { name: "ADA", rounds: [
      { label: "Hiring manager", who: "", date: "", dateText: "Late Nov",
        topics: "", strong: "", weak: "", status: "Not recorded", asked: [] } ] },
    { name: "Wipro", rounds: [
      { label: "Round 1", who: "", date: "2026-12-12",
        topics: "Quarkus vs Spring, microservices design, Redis rollout, REST design, CI/CD, 2 coding problems, Kafka, testing, Postgres vs MySQL, OAuth, distributed transactions",
        strong: "Redis, Kafka, testing stories", weak: "OAuth; Saga; Quarkus; a coding compile slip", status: "Cleared",
        asked: [
          "Quarkus vs Spring Boot ⚠",
          "A microservices architecture you designed: challenges and solutions",
          "Redis: finding the bottleneck, designing and rolling out the cache",
          "REST API design: methods and status codes",
          "Maven/Gradle and Git in pipelines; CI/CD stages",
          "Coding: unique elements of a list in first-seen order",
          "Coding: first non-repeated character",
          "Kafka ordering; retries, dead letter topics, idempotency",
          "Testing approach; meaningful coverage",
          "JaCoCo 46% → 80%: finding uncovered branches",
          "PostgreSQL vs MySQL",
          "OAuth 2.0 in Spring Boot and grant types ⚠",
          "Transactions across microservices ⚠"
        ] },
      { label: "Round 2", who: "", date: "2026-12-21",
        topics: "CHM internals, == vs equals, map/flatMap, CompletableFuture, GC, exceptions, immutable, Actuator, singleton/factory, Company coding + streams, microservice call, scenarios (10 s API, double submit, service down), React 404, CORS, 5,000 concurrent",
        strong: "Prod-issue story; circuit breaker", weak: "~9 core Java and Spring misses; asked no question at the end", status: "Awaiting",
        asked: [
          "A production issue and your approach",
          "ConcurrentHashMap internals ⚠",
          "== vs equals() ⚠",
          "map vs flatMap ⚠",
          "CompletableFuture ⚠",
          "How garbage collection works ⚠",
          "Checked vs unchecked exceptions ⚠",
          "Create an immutable class ⚠",
          "Dependency injection",
          "@ControllerAdvice vs exception handling",
          "Spring Boot Actuator ⚠",
          "Factory pattern",
          "Write a singleton ⚠",
          "Coding: add a Company only if it's new ⚠",
          "The same with streams ⚠",
          "Calling another microservice: write the code",
          "@Autowired into a static field? ⚠",
          "A REST API takes 10 seconds: troubleshoot",
          "Double submit creates duplicates ⚠",
          "One microservice is down: protect the app",
          "404 when refreshing a React page ⚠",
          "Spring Boot vs Quarkus ⚠",
          "React experience",
          "CORS error from React ⚠",
          "5,000 concurrent requests: scale it ⚠",
          "Any questions? (you said no) ⚠"
        ] } ] },
    { name: "Sage Intacct", rounds: [
      { label: "Round 1", who: "Ravi", date: "2026-12-15",
        topics: "Docker per branch, microservice split, HackerRank Closest Numbers, Oracle SQL (LEFT JOIN count)",
        strong: "Design talk", weak: "Coding/SQL needed nudges", status: "Cleared",
        asked: [
          "Introduce yourself",
          "Docker image per branch?",
          "How you split the system into microservices",
          "Coding: Closest Numbers (HackerRank)",
          "SQL: student count per department, including empty ones, sorted",
          "How fast can you upskill on core Java?",
          "Your question for me"
        ] },
      { label: "Round 2", who: "", date: "2026-12-18",
        topics: "", strong: "", weak: "", status: "Awaiting", note: "No debrief", asked: [] } ] },
    { name: "Outcomes", rounds: [
      { label: "First call", who: "", date: "2026-12-16",
        topics: "", strong: "", weak: "", status: "Moved on", asked: [] },
      { label: "Round 1", who: "Sachin", date: "2026-12-21",
        topics: "Background, LOCI platform, role, requirements, HLD, cloud, AI, WhatsApp-style design, DB choice, monitoring, latency",
        strong: "Project stories; AI work; good questions asked", weak: "Design started DB-first; Postgres for media; \"AWS certified\" claim to correct", status: "Feedback to HR",
        asked: [
          "Walk me through your background",
          "LOCI: pipeline or platform? What else does it support?",
          "Your current project: is it a retail website?",
          "What was your part?",
          "Where do requirements come from?",
          "Do you do HLD or coding?",
          "Cloud knowledge and services used",
          "Certification? ⚠",
          "AI knowledge",
          "HLD: WhatsApp-style messaging (text and media) for millions of users ⚠",
          "Why PostgreSQL? Can it hold GBs of media? ⚠",
          "Do you know how WhatsApp stores media?",
          "Monitoring tools used",
          "Latency after release: causes? Anything from the database side?",
          "Your questions for me"
        ] } ] },
    { name: "N-able", rounds: [
      { label: "Technical", who: "Vinay", date: "2026-12-16",
        topics: "OOP, overloading/overriding, annotations, DI, MQTT, map coding, SQL IN/=, joins, AI/RAG/MCP, Spring Cache, slow downstream, CI/CD, prod issue",
        strong: "Project stories; AI work", weak: "OOP basics; DI; plain SQL; resilience", status: "Positive; system design round next",
        asked: [
          "Intro, skills, latest project; Java version",
          "Rate yourself: Java, Spring Boot, microservices, OOP",
          "Four OOP pillars",
          "Overloading vs overriding ⚠",
          "Spring Boot annotations you've used",
          "DI, its types, loose vs tight coupling ⚠",
          "MQTT: what you did and which version; payload type",
          "Coding: create a map object (char frequency); why the order changed",
          "Rate yourself on SQL; employees with ID 3, 5, 7, then only ID 3 ⚠",
          "Do you remember joins?",
          "AI agents and MCP: what you built",
          "Database for RAG; chunking strategy ⚠",
          "IDE and how you use AI in it",
          "Spring Cache usage",
          "Slow downstream service: how do you handle it? ⚠",
          "CI/CD tool and automation",
          "Team size and your role",
          "A recent production issue",
          "Unit test coverage now",
          "Your question for me"
        ] } ] }
  ]
};
