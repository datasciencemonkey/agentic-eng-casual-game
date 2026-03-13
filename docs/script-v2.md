# "Is Dev a Simulation?" — Final Script v2

---

## PERSISTENT UI

- Top-left: Progress bar — "Chapter 1 of 4" with estimated time remaining
- Top-right: Subtle timer (counts up, visible but not dominant)
- Bottom: Thin ambient grid lines, pulsing slowly — the "simulation" aesthetic

---

## ACT 1: THE BRIEF

*Screen dark. No terminal boot. No logos. Just a question.*

*Text fades in, one line at a time, slow:*

```
You've shipped 200 projects.

How many shipped the way you planned?
```

*Beat. 3 seconds of silence.*

```
How many shipped on time?
```

*Beat.*

```
You already know the answer.
```

*Fade to black. Then:*

```
> SCENARIO LOADED.
> Your CEO walks out of a board meeting.
> She wants a customer-facing insights app.
> Connected to your data lake. Governed. In production.
> "How fast can we move?"
```

*Text at bottom: "This experience takes about 8 minutes."*

*Two doors materialize from the dark. Faint ambient hum.*

**DOOR 1:** `[ HUMAN CAPITAL ]`
*"Hire smart. Plan well. Execute."*

**DOOR 2:** `[ HUMAN + AGENTIC CAPITAL ]`
*"Hire smart. Amplify with agents. Ship."*

*Small text underneath:* `You will play both paths.`

*Player picks a door. Whichever they don't pick, they'll play after.*

---

## ACT 2A: THE TRADITIONAL PATH

*Progress bar updates: "Chapter 2 of 4 — The Build"*

### Stage 1: Scoping (Day 1–21)

*Counter appears top-right. Starts ticking. Slow, deliberate.*

```
> You assemble the team.
> 1 PM. 2 backend devs. 1 frontend dev. 1 data engineer. 1 QA.
> Six calendars. One shared goal. Zero shared context.
```

```
> First available slot for a kickoff? Next Thursday.
```

*Choice moment:*

`[ Fast-track: Compress discovery into one all-day session ]`
`[ Thorough: Three rounds of stakeholder interviews over two weeks ]`

**If Fast-track:**
```
> The all-day session surfaces 14 requirements.
> By Friday, three stakeholders email addendums.
> The requirements doc is now 23 pages.
> Nobody agrees on priority.
> Days elapsed: 9. Meetings: 4. Slack threads: 31.
```

**If Thorough:**
```
> Stakeholder interviews reveal conflicting priorities.
> Sales wants real-time. Finance wants batch. Legal wants audit logs on everything.
> You schedule an alignment meeting. Then another.
> Days elapsed: 21. Meetings: 11. Slack threads: 58.
```

*Either way, counter lands in the same zone. Then:*

```
> Requirements are "final."
> (They are never final.)
```

### Stage 2: Building (Day 22–95)

```
> Architecture review: 3 weeks.
> Two senior engineers disagree on microservices vs. monolith.
> A compromise is reached. It satisfies nobody.
```

*Choice moment:*

`[ Build auth in-house — your security team insists ]`
`[ Use a third-party auth provider — faster, but another vendor ]`

**If in-house:**
```
> Auth takes 6 weeks. Your security team reviews it twice.
> They find 3 vulnerabilities. Back to dev.
> The frontend team has been idle for a month.
```

**If third-party:**
```
> Procurement takes 4 weeks. Legal reviews the DPA.
> Integration takes 2 weeks. Your security team still reviews it.
> They find 1 vulnerability in the integration layer. Back to dev.
```

*Either way:*

```
> The data engineer finishes the pipeline.
> It works on the test dataset. Production data is 40x larger.
> Performance tuning: 3 more weeks.
```

```
> Someone built a workaround in a notebook.
> It works. Nobody knows how. Everyone depends on it.
```

```
> An SI sends a revised SOW. +$140K. +8 weeks.
> You absorb it. What choice do you have?
```

### Stage 3: Quality Gate (Day 96–130)

```
> Code review begins.
> Reviewer 1 is on PTO. Reviewer 2 has 47 open PRs.
> Review takes 3 weeks.
```

```
> QA finds 22 bugs.
> 8 are critical. 6 are "cosmetic." 8 are "works as designed"
> but nobody designed it that way.
```

```
> UAT with business users.
> "This isn't what we asked for."
> "Actually, it is. But what you asked for isn't what you needed."
> Back to Stage 2. Two more sprints.
```

### Stage 4: Delivery (Day 147)

*Counter slows. Each day ticks audibly.*

```
> It ships. Mostly.
> The dashboard loads in 11 seconds. The SLA was 3.
> Two of six features are descoped.
> The audit trail has gaps nobody wants to discuss.
```

```
> Total: 6 people. 23 meetings. 147 days.
> Fully loaded cost: $380,000.
> The CEO asks: "Why did this take 5 months?"
> Nobody has a good answer.
```

*Screen slowly dims. Counter freezes.*

*If this was the first path played:*
```
> That was one way.
> Ready to see another?
```
*Door 2 materializes. Player enters.*

---

## ACT 2B: THE AUGMENTED PATH

*Screen resets. Counter resets. But the tick rate is noticeably faster.*

### Stage 1: Scoping (Day 1–2)

```
> Same CEO. Same ask. Same data.
> Different approach.
```

```
> You open a terminal. One person. One agent.
```

*Terminal animation: cursor blinks, then types:*

```
$ "Build a customer insights app. Connect to the data lake.
   Serve it on Databricks Apps. Ship it governed."
```

*Agent responds — not instant. Deliberate. Showing reasoning:*

```
> Scanning Unity Catalog...
> Found schema: customer_360
>   - customer_metrics (42 columns, daily refresh)
>   - churn_predictions (ML model output, updated hourly)
>   - purchase_history (3.2B rows, partitioned by date)
> Checking permissions... ✓ read access via data_analyst role
> Column 'email' tagged PII — will use masked view
> Column 'ssn' tagged RESTRICTED — excluded
```

*This moment lingers. 5-6 seconds of the agent reasoning through data governance. Not rushed.*

```
> The agent asks:
> "I found churn predictions alongside purchase history.
>  Should the app include a churn risk view?"
> You: "Yes. But filter to accounts over $50K ARR."
> Agent: "Understood. Adding ARR filter to churn view."
```

*Choice moment:*

`[ Let the agent pick the tech stack ]`
`[ Specify: FastAPI backend, React frontend ]`

**If agent picks:**
```
> Agent chose: FastAPI + React.
> "FastAPI for type-safe API layer, React for interactive dashboards.
>  Both deploy natively on Databricks Apps with zero auth config."
```

**If you specify:**
```
> Agent confirms: FastAPI + React.
> "Good choice. Both deploy natively on Databricks Apps
>  with zero auth config."
```

*Either way:*

```
> Scoping complete.
> Hours elapsed: 2. Meetings: 0.
> Every decision logged in MLflow.
```

### Stage 2: Building (Hour 3–8)

*Terminal animation intensifies. Code streaming. Files appearing. Tests running.*

```
> Auth? Databricks Apps handles it. SSO out of the box.
> No procurement. No DPA. No security review of a third-party vendor.
```

```
> Data access? Unity Catalog.
> Same governance your data team already configured.
> The agent doesn't bypass policy. It operates within it.
```

```
> The agent builds the API layer.
> Then the frontend. Then the tests.
> You're reading the diffs as they come in.
```

*Ambient counter: AI Gateway token tracker ticking up — $3... $7... $12...*

*The agent hits a problem:*

```
> ⚠ Agent flagged an issue:
> "The churn_predictions table has a 30-day lookback window.
>  But purchase_history suggests a 90-day sales cycle
>  for accounts over $50K. Using 30-day lookback may
>  undercount at-risk accounts by ~40%."
>
> Agent suggests: "Extend lookback to 90 days for the
>  filtered ARR segment. Shall I proceed?"
> You: "Yes. Good catch."
```

*This is the "power" moment — the agent isn't just fast, it's reasoning about your business logic.*

**--- STORY DROP ---**

*Screen shifts. New scene. Different color temperature — warmer.*

```
> MEANWHILE — at a consumer goods company...
>
> A data analyst — not a developer — needed a
> supply chain visibility app.
> Three data sources. Three different teams' spreadsheets.
> An SI quoted 6 months and $400K.
>
> She opened a terminal on Databricks Apps.
> Unity Catalog already governed the data.
> The agent bridged the silos in hours.
> She reviewed every line. Pushed back twice.
> Shipped it in a day.
>
> It's still running in production.
```

*Screen returns to your path. Terminal resumes.*

```
> AI Gateway cost so far: $31.
> Lines of code generated: 4,200.
> Lines reviewed by you: 4,200.
> Test coverage: 94%.
```

### Stage 3: Quality Gate (Hour 9–11)

*Everything changes.*

*The terminal pauses. The dark cinematic palette lifts — screen brightens. Warmer tones. The ambient hum quiets.*

*A human silhouette steps forward. This is deliberate. This is the beat.*

```
> The agent is done building.
> Now it's your turn.
```

**CODE REVIEW**

```
> You open the diff. 4,200 lines across 23 files.
> The agent annotates its reasoning for each major decision:
>   - "Used connection pooling (max 20) to stay within
>      warehouse concurrency limits"
>   - "Added retry logic for transient API failures
>      with exponential backoff"
>   - "Masked PII columns per Unity Catalog tags
>      before rendering in frontend"
```

```
> You flag something:
> "The dashboard defaults to a 7-day view.
>  Our business users think in monthly cycles.
>  Default to 30 days. Add a quarterly toggle."
>
> Agent revises. 4 minutes. Done.
```

*Choice moment:*

`[ Approve and proceed to UAT ]`
`[ Request more changes — the color scheme doesn't match brand guidelines ]`

**If more changes:**
```
> You: "Use our brand palette. Primary: #1B3A5C. Accent: #E87722."
> Agent updates all component styles. 2 minutes.
> You review. Approve.
```

**If approve:**
```
> Moving to UAT.
```

**UAT**

```
> You walk a business user through the app.
> Live data. Real dashboards. Their actual customers.
```

```
> "Can you add a filter for region?"
> You tell the agent. Done in 4 minutes.
```

```
> "What about an export to PDF for the board deck?"
> Agent adds it. 6 minutes. Including print-friendly styling.
```

```
> The business user says:
> "This is exactly what we asked for."
>
> (Because you were in the room when they asked,
>  and in the terminal when it was built.)
```

*The tagline appears, centered, larger font:*

**`The agent built it in 11 hours.`**
**`You decided it was ready.`**

### Stage 4: Delivery (Hour 12)

*Screen returns to dark cinematic mode. But the energy is different — confident, not tense.*

```
> It ships. All of it.
> Dashboard loads in 800ms.
> All six features. Plus two the business user added in UAT.
```

```
> MLflow traced every agent action.
> AI Gateway tracked every token: $47.
> Unity Catalog logged every data access.
> Databricks Apps handled auth, hosting, and SSL.
```

```
> The CEO asks: "How did this take one day?"
> You open the MLflow experiment.
> You show her every decision, every review, every cost.
> She can audit the entire build in 20 minutes.
>
> You have a very good answer.
```

*Counter freezes.*

---

## ACT 3: THE REVEAL

*Progress bar: "Chapter 3 of 4 — The Truth"*

*Both scorecards materialize side by side. Numbers animate up, line by line.*

### Detailed Breakdown

```
                        HUMAN CAPITAL          HUMAN + AGENTIC
                        ONLY                   CAPITAL

Requirements            23 days                2 days
Architecture Review     18 days                0 (agent proposes,
                                                human validates)
Development             42 days                8 hours (agent)
Testing                 31 days                2 hours (agent, 94% coverage)
Deployment Prep         15 days                1 hour (Databricks Apps)
UAT & Compliance        18 days                1 day (human-led)
─────────────────────────────────────────────────────────
TOTAL TIME              147 days               3.5 days
                                               (11 hrs agent +
                                                3 days human)

TOTAL COST              $380,000               $2,507
                        (6 people x 5 months   ($47 compute +
                         @ blended rate)         1 engineer x 3.5 days)

PEOPLE                  6                      1 + agent

MEETINGS                23                     0

AUDIT TRAIL             Partial                Complete
                        (gaps in notebook       (every action traced
                         workarounds)            in MLflow)

TEST COVERAGE           61%                    94%

CEO CONFIDENCE          "Why did this          "Show me the
                         take 5 months?"        MLflow traces."
```

*Numbers settle. Beat. 5 seconds of silence.*

*Then, below the scorecard:*

```
But here's what the scorecard doesn't show:
```

*New line items fade in:*

```
                        HUMAN CAPITAL          HUMAN + AGENTIC
                        ONLY                   CAPITAL

Projects shipped        1                      1
by your 6-person team   (in 5 months)          (in 3.5 days)
this quarter

Projects shipped                               The other 5 people?
by those same 6         ...                    Running their own
people this quarter                            agent-assisted builds.

Org throughput          1 project              6+ projects
this quarter            per team               per team

Backlog cleared?        No.                    Shrinking fast.
```

*The message:*

**`Nobody loses their job. The backlog loses its grip.`**

---

## ACT 3.5: DAY TWO (Epilogue)

*Progress bar: "Chapter 4 of 4 — What Happens Next"*

*Screen doesn't celebrate. It asks the quiet question.*

```
> Day 1 was impressive. But you've been here before.
> The real question is what happens on Day 30.
```

```
> Day 30:
> The data schema changes. A new column is added to customer_metrics.
> Unity Catalog lineage flags every downstream dependency.
> The agent proposes a migration. You review and approve.
> Downtime: 0.
```

```
> Day 90:
> The churn model starts drifting. MLflow monitoring catches it.
> Alert fires. The agent retrains on fresh data.
> You review the evaluation metrics. Approve the new version.
> Users never notice.
```

```
> Day 365:
> The CEO asks for a mobile version.
> Same agent. Same catalog. Same governance.
> You ship it in a day.
> Again.
```

*Beat.*

```
> Development isn't a simulation.
> But it doesn't have to feel like one.
```

---

## CTA SCREEN

*5 seconds of silence after the last line. No rush.*

*Then, three options materialize — not as buttons, but as terminal commands:*

```
> WHAT NEXT?

$ see-it-live        → Watch the full build, uncut.

$ try-it-yourself    → Run this scenario in a Databricks workspace.

$ share              → Send this to your engineering leadership.
                       [pre-written email: "Worth 8 minutes before
                        our Thursday meeting."]
```

*Small text at bottom:*

```
Built on Databricks Apps. Governed by Unity Catalog.
Traced by MLflow. Powered by any model you choose.
```

---

## REPLAY PROMPT

*After CTA, if player only played one path:*

```
> You've seen one path.
> Play the other? The contrast is the point.
```

*If player completed both paths:*

```
> Different choices. Same structural constraints.
> The bottleneck was never the decisions.
> It was the architecture.
```
