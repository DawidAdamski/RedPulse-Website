---
title: "AI SDLC: from idea to maintenance"
description: "An agent writes code in hours, so the work moves elsewhere: to the documents before the first line and to the harness that keeps the loop in check. I go through the whole cycle on my own project, Kaleta, and describe what I fixed in it along the way."
pubDate: 2027-01-11
tags: [ai, agents, sdlc, security]
draft: false
translationOf: ai-sdlc-od-pomyslu-do-utrzymania
levels:
  - name: "Surface"
    audience: "For the person who decides on bringing agents into a team and wants to know where the work and the cost move"
    body: |
      An AI agent writes code faster than I can read it. That moves the work to two places. The first is the beginning: before the agent writes a single line, there must be documents that say what we are building, within what limits, and how we will check that it works. The second is the whole rest of the project's life: the harness, a set of gates, hooks (scripts that run automatically on agent actions) and tests that guards the “write, check, fix” loop.

      A large part of this work is done once, when the project is set up. The foundation is the same as in human teams: a test environment, gates and review. The rest depends on the language and on what we are building.

      <figure>
      <img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-naglowek.jpg" alt="Illustration: a white robot puts a navy package on a circular conveyor belt carrying other packages, while a red arm checks it before it is sent on" loading="lazy">
      <figcaption>The agent puts work into circulation, and a gate checks it on every lap.</figcaption>
      </figure>

      I show the whole cycle on Kaleta, my open source home budget app. While writing this text I went through Kaleta with the same list and fixed what I found. The description is at the end.

      The text has three levels. The first is for the person who decides: what AI SDLC is, where the work moves and how much it costs. The second goes through the cycle step by step. The third shows the harness from the inside, the cost of the loop, the security of the agent itself, and code factories.

      ### What AI SDLC is

      SDLC (software development life cycle) covers requirements, design, development, testing, release and maintenance. **AI SDLC** is the same cycle, except that at every stage AI agents do part of the work. A human decides what we build, makes the decisions and signs off on the result.

      An agent mainly speeds up one stage of this cycle, writing code, so across a whole company the gain is much smaller than for the code alone. Łukasz Kałużny and Szymon Warda went through the cycle phase by phase in episode 204 of Patoarchitekci, a Polish podcast about software architecture, and quoted an estimate by Krzysztof Dąbrowski of mBank: across the whole process AI gives 3–4%, because writing code is only one of many processes <a class="ref" href="#source-1">[1]</a>. With requirements, AI helps you think, but it will not go and talk to the legal department or to procurement. Only a human can also say that we don't need something after all. I will refer to Łukasz and Szymon quite often in this text, because their observations mean a lot to me.

      ### Vibe coding and the engineering approach

      In February 2025 Andrej Karpathy, one of the best-known AI researchers, gave the name **“vibe coding”** to work in which you give in to the vibes and forget that the code even exists <a class="ref" href="#source-2">[2]</a>. Simon Willison, a programmer who has blogged about AI tools for years, made it more precise: vibe coding is building software with a model without reading the code the model wrote <a class="ref" href="#source-3">[3]</a>. For a weekend prototype that is enough, and it is a lot of fun.

      In the longer run it looks the way I showed it in my “AI Agents” talk. On day one you ask AI to “make an app”. It works, there is euphoria. After a week you add features ad hoc and things get a little tangled, but it seems fine. After two weeks a bug in one place breaks three others, and without tests you don't know what you broke. After a month you try to refactor and it turns out that the agent does not understand its own code. After two months you start over.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-vibe-coding.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-vibe-coding.svg" alt="Timeline: day 1 euphoria, week 1 ad hoc features, week 2 a bug breaks three others, month 1 a refactor without understanding, month 2 starting over" loading="lazy"></a>
      <figcaption>The timeline from my “AI Agents” talk, redrawn for this text.</figcaption>
      </figure>

      The agent is not to blame here. Without a specification it generates whatever, and it does so quickly, so it also gets to the wrong place within an hour.

      Then there is the Pareto principle, 80% of the effect from 20% of the work. An agent delivers the first 80% very quickly. The Patoarchitekci hosts discuss this problem in the same episode 204 and point out that the trouble starts with the remaining 20%: with frameworks and libraries the agent will do “that first 80%”, and you will be fixing the rest and swearing <a class="ref" href="#source-1">[1]</a>. It is tempting to ship that 80% as a product. An unfinished product like that takes its revenge in maintenance, because nobody knows what it lacks, and it cannot be maintained.

      Cory Doctorow, a writer and technology commentator, has a word for a similar kind of decay: **enshittification**. He used it to describe how internet platforms die: first they are good to their users, then they abuse their users for the benefit of business customers, and finally they squeeze the business customers to take all the value for themselves <a class="ref" href="#source-4">[4]</a>. In Doctorow's account someone spoils the platform on purpose, for profit. The unfinished 80% rots without anyone's ill will, but the effect I see is similar: every quick patch gets stuck onto code that nobody understands, and the product gets worse for the user from release to release. Doctorow writes about it in his essay “Code is a liability (not an asset)”: the longer a system runs, the more technical debt (more on that below) it carries, and “AI can write code, but AI can't do software engineering” <a class="ref" href="#source-5">[5]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Trivia</p>

      The word enshittification caught on quickly. The American Dialect Society chose it as its word of the year for 2023 <a class="ref" href="#source-6">[6]</a>, and the Australian Macquarie Dictionary as its word of the year for 2024 <a class="ref" href="#source-7">[7]</a>. The Polish equivalent is “gównowacenie”. The publisher Otwarte used it as the title of the Polish translation of Doctorow's book in August 2026 <a class="ref" href="#source-8">[8]</a>.

      </aside>

      Willison called working with an agent while the engineer still looks after the code **vibe engineering** <a class="ref" href="#source-9">[9]</a>, and Kent Beck, the creator of TDD (test-driven development: test first, then code), called it augmented coding. The agent still writes the code, but Beck keeps an eye on the code, its complexity, the tests and their coverage <a class="ref" href="#source-10">[10]</a>. Willison notes that AI tools amplify the expertise an engineer already has <a class="ref" href="#source-9">[9]</a>. A senior with an agent works faster, and someone without that knowledge produces problems faster.

      | | Vibe coding | Engineering approach |
      |---|---|---|
      | Requirements | in your head and in successive prompts | written down before the agent starts |
      | Code | nobody reads it | read by a human or a gate, depending on the risk |
      | Tests | if the agent adds them on its own | a condition without which the task is not done |
      | When it makes sense | a prototype, a one-off script, learning | code that someone will maintain |

      ### SDD is only part of AI SDLC

      From what I see, corporations now want **spec-driven development (SDD)**, and this is often what they call AI SDLC. In SDD the specification comes first and the code follows from it. IBM defines SDD as a methodology in which a detailed specification is written and agreed before implementation starts, and becomes the single source of truth about what we build and how <a class="ref" href="#source-11">[11]</a>.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Concept: three levels of SDD</p>

      In a technical report on arXiv, Deepak Babu Piskala distinguishes three levels of SDD <a class="ref" href="#source-12">[12]</a>. In spec-first, the specification is written before the code. In spec-anchored, it lives on together with the code and changes with it. In spec-as-source, people edit only the specification and a machine generates the code. Piskala also lists the traps: over-specification, specifications that rot and stop matching the code, and a false sense of security, because passing a specification test does not guarantee a correct program. For prototypes, he says, SDD can be overkill.

      </aside>

      SDD tools are multiplying quickly. Spec Kit is a set of commands from GitHub that leads an agent from a specification through a plan to a task list. Since it was published in August 2025 it has collected more than 157 thousand stars <a class="ref" href="#source-13">[13]</a>. Microsoft made a training module for it, also available in Polish, in which you create the files `constitution.md`, `spec.md`, `plan.md` and `tasks.md` <a class="ref" href="#source-14">[14]</a>. AWS has Kiro, an editor with an agent that works from specifications <a class="ref" href="#source-15">[15]</a>. SpecDD is an open source framework under the Apache 2.0 license that keeps `.sdd` files next to the code <a class="ref" href="#source-16">[16]</a>. At the QCon AI conference Red Hat talked about its agentic SDLC, which uses parts of Spec Kit among other things <a class="ref" href="#source-17">[17]</a>.

      A specification is a good start, but it covers only the first part of the cycle: what we build and how we will check it. It won't tell you who will read the change, whether the agent committed a token to the repo, how to release a version with a dependency list, or what to do when the agent pulls in a package nobody has checked. Episode 204 ends with a biting punchline: “If you had a good process, you were ready already” <a class="ref" href="#source-1">[1]</a>. Agents are plugged into a process that already works. That is why I describe the whole process of building software with an agent, and preparing the specification is part of it: SDD is steps 1 to 4, and the harness takes up the rest.

      ### The cycle in one paragraph

      First I set up the project: a test environment, gates and a contract for the agent. Then I write documents in three layers, loosely in the spirit of TOGAF. TOGAF is an enterprise architecture standard from The Open Group that takes architecture from business goals through data and applications down to technology. I take only the division into layers from it: every document has its place, and you know which decision it follows from. Business says what and why. Solution adds limits and standards: non-functional requirements, architecture decisions and security. Technology says how to build it and how to check it. Everything is tied together by the **contract**, a file the agent reads at the start of every session. Only then does the loop start: implementation, verification, release and maintenance. The documents change together with the code throughout the life of the project.

      The full set is a dozen or so documents and may look excessive, especially in a small project. They pay off later. An agent starts every session from zero and knows only what is written down. Six months from now, when there is a change or a failure, the plan and the architecture decision say why the code looks the way it does. The same goes for contracts between services, the written rules of how endpoints talk to each other: what they send, what they return and what errors they report. An agent that changes one side can then see what it will break on the other. Arjun Iyer, the head of Signadot, a company that sells test environments, writes that most teams have no single source of truth for contracts between services, and that a typical bug in agent code is a renamed field that a consumer did not expect <a class="ref" href="#source-18">[18]</a>. Without written contracts this knowledge has to be reconstructed from code, which costs time for both the human and the agent.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-warstwy-kontrakt.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-warstwy-kontrakt.svg" alt="Three layers, business, solution and technology, converge into one contract that feeds the write, check, fix loop" loading="lazy"></a>
      <figcaption>Three layers of documents converge into the contract, and the contract feeds the loop. The step numbers refer to the second part of the text.</figcaption>
      </figure>

      Not every project needs every document. I divide them into three tiers, and each higher one includes the lower ones:

      | Tier | When | What is added |
      |---|---|---|
      | Maximum | many services, regulation, sensitive data, critical risk | contracts between services, a threat model, regulatory requirements and a description of integrations, every scenario linked to a test, a list of software components (SBOM, software bill of materials) with every release |
      | Optimum | a product meant to live for years, or team work | a PRD, the product requirements document, with the scope of the first version, a domain glossary and behaviour scenarios, non-functional requirements, architecture decisions (ADRs) and a description of the technology stack, a test environment brought up with one command |
      | Minimum | every project, including an internal tool | the problem and the goal with a success criterion, a task plan with acceptance criteria, a contract for the agent with a definition of done, automatic gates: tests, a secret scan and a dependency scan |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-piramida-dokumentow.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-piramida-dokumentow.svg" alt="Pyramid of documents: at the base the minimum for every project, above it the optimum for a product meant to last years, at the top the maximum for many services, regulation and critical risk" loading="lazy"></a>
      <figcaption>The higher you go, the fewer projects need a given tier. I describe each document in the second part of the text (level 2).</figcaption>
      </figure>

      ### Why the documents come first

      People fill gaps with guesses too. In episode 211 Łukasz gave Szymon a task from his own project to solve live: a tool for searching firewall logs. From the start Szymon assumed it would be “full agentic”, built entirely on agents. It turned out that it is used by a human who runs queries when they need something. Łukasz's answer was short: “and you didn't ask” <a class="ref" href="#source-19">[19]</a>.

      An agent does the same, only faster. If the documents don't say who the user is, it will assume something and build the whole system around it. It won't ask of its own accord.

      Non-functional requirements are the ones most often missing. A **functional requirement** says what the system does, e.g. “the user adds a transaction from the keyboard”. A **non-functional** one says what the system must be like while doing it: how fast, how secure, how easy to maintain, and whether a person with a screen reader can use it. The agent will build the features, because you ask for them. Performance, security, maintainability and accessibility it won't add on its own if nobody writes them down.

      <aside class="ramka ramka-przyklad">
      <p class="ramka-tytul">Example: requirements in a home budget app</p>

      | Functional: what the system does | Non-functional: what it must be like |
      |---|---|
      | The user adds a transaction from the keyboard, without a mouse. | Performance: the list of transactions for a whole year opens in under a second. |
      | A transfer between your own accounts does not count as an expense. | Security: one household's data is invisible to another. |
      | Import of a bank statement as a CSV file. | Maintainability: every budget calculation rule has a test. |
      | The monthly budget shows how much is left in each category. | Accessibility: every screen can be operated with a screen reader. |

      The numbers and thresholds in the right column are examples. In a real project the business sets them together with the team.

      </aside>

      The same episode 211 also has concrete numbers. Szymon estimated that turning such a tool into a product by hand would take one to two weeks. With an agent it took Łukasz 9 hours including tests. About 3 hours went on working out how to do it properly, and the first version was ready half an hour after it was clear what was wanted <a class="ref" href="#source-19">[19]</a>.

      Piotr Gankiewicz, who develops Apache Iggy, a message streaming platform written in Rust, says the same from the infrastructure side: he spends more time on research and on the most precise specification possible than on writing code by hand <a class="ref" href="#source-20">[20]</a>. Swami Sivasubramanian of AWS described rebuilding the replication engine in Alf, the AWS locking service, with Kiro. Without a way to check the results he supervised the agent for four nights before he noticed the problem; with a specification and a test environment it took about two hours <a class="ref" href="#source-18">[18]</a>.

      Tools try to patch the gaps in requirements. Spec Kit has a `clarify` command that asks up to five questions about underspecified places in the specification and writes the answers back into the document <a class="ref" href="#source-21">[21]</a>. Planning modes in agents do something similar. It helps in part, because the agent asks only about the gaps it notices itself.

      ### What must exist before the first line of code

      In a proper project, before the agent writes the first line of code, you tick items off as on a shopping list:

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Checklist: before the first line of code</p>

      ☐ functional and non-functional requirements, written down and agreed with the business (examples above, steps 1 and 2)\
      ☐ architecture decisions recorded as ADRs, short notes on what we decided and why (step 2)\
      ☐ contracts between services, if the system has more than one (part of integrations in step 2)\
      ☐ a test environment brought up with one command (step 0)\
      ☐ gates in CI, the automatic build and test pipeline, that block a change: tests, lint, a secret scan and a dependency scan (step 0)\
      ☐ a contract for the agent with a definition of done, the conditions under which a task is finished (step 4)

      </aside>

      It looks like a lot. Most of it is done once per project and then only maintained. Details and a checklist are in level 2.

      ### Faster, but is it better

      There is less hard data than the headlines suggest, and it points in different directions.

      In 2025 the research organisation METR ran a randomised experiment: 16 experienced open source developers and 246 real tasks. With AI the tasks took 19% longer, and after the study the participants were still convinced that AI had sped them up by 20% <a class="ref" href="#source-22">[22]</a>. The 19% itself is now out of date, and METR says so on the study page. In the next round, described in February 2026, the raw results point towards a speed-up, but the uncertainty intervals include zero. METR considers that result uncertain and probably too low, because some developers don't want to work without AI and drop out or hold some tasks back <a class="ref" href="#source-23">[23]</a>. So what I remember from METR is the gap between the feeling and the measurement.

      DORA, Google's research programme on the performance of software delivery teams, estimated in its 2024 report that a 25% increase in AI adoption goes with a drop in delivery throughput of 1.5% and in stability of 7.2% <a class="ref" href="#source-24">[24]</a>. A year later throughput was already rising along with AI adoption, but stability was still falling. DORA summed it up like this: AI amplifies what is already in the team and does not fix what doesn't work <a class="ref" href="#source-25">[25]</a>.

      GitClear, which sells code analysis tools, counted in its 2026 report that the share of copied code in changed lines rose from 9.4% in 2022 to 15.7% in the first half of 2026, while moved code, an approximation of refactoring, fell from 21% to 3.8% <a class="ref" href="#source-26">[26]</a>. The method is approximate, but the direction matches the timeline from my talk.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-twarde-dane.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-twarde-dane.svg" alt="Three bar charts: METR 2025, feeling minus 20% of time, measurement plus 19%; DORA 2024, per 25% growth in AI adoption throughput minus 1.5%, stability minus 7.2%; GitClear, from 2022 to 2026 copied code from 9.4% to 15.7%, moved code from 21% to 3.8%" loading="lazy"></a>
      <figcaption>Numbers from METR, DORA and GitClear, each on its own scale. In METR's 2025 study what matters is the gap between feeling and measurement; the 19% itself is out of date.</figcaption>
      </figure>

      Since AI amplifies what it finds, it needs good things to amplify: clear requirements, tests and gates.

      ### Technical debt grows faster

      **Technical debt** is the shortcuts in code that speed up work today and then cost something with every change. GitClear's data suggests that with AI we take it on faster. In my view AI amplifies everything it finds, technical debt included. DORA says the same about teams <a class="ref" href="#source-25">[25]</a>. In code it looks like this: the agent repeats existing shortcuts because it takes them as a pattern, so every unpaid debt grows faster than in manual work. I found a practical answer from Dominik Szczepaniak, a backend programmer (senior software engineer at CKSource) whose blog I read. In “Dług technologiczny w dobie AI” (technical debt in the age of AI) he notes that small debt, such as missing tests or duplication, can now be paid off with one or a few prompts, so there is no reason to leave it. Architectural debt becomes more dangerous, because the pace of work with AI multiplies the effects of a bad decision. As a remedy he suggests an ADR that, when debt is taken on, also contains a plan for paying it off, and he advises writing an ADR or an RFC, a change proposal for discussion, before the implementation <a class="ref" href="#source-27">[27]</a>.

      In one of the episodes Szymon of Patoarchitekci suggests that the agent should write “short-sighted” code, without guessing what will happen in a year, and do a refactor roughly every five iterations, because by then the requirements are known. Łukasz has a rule for how much complexity to allow: “think about what happens when they make you maintain it” <a class="ref" href="#source-1">[1]</a>. I suggest two tracks. Small debt I pay off right away, because it is one prompt or a few. Architectural debt I record in an ADR with a repayment plan (step 2) and come back to it during maintenance (step 13).

      ### Two objections

      The first objection is “waterfall is back”, the old model in which you first write documentation for months and only then code. In a text about spec-driven development tools, Birgitta Böckeler of Thoughtworks points out that one heavy process does not fit small changes, and that verbose markdown files are hard to review. She writes that she would rather review code than all those markdown files <a class="ref" href="#source-28">[28]</a>. I agree. The documents I write about are short and change in the loop. In Kaleta the median time from saving a plan to archiving it after the merge is one day. It is a note for one task, not a quarterly specification.

      At its Universe 2026 conference GitHub showed a non-linear agentic SDLC in which every stage goes back to the business and to feedback. Łukasz and Szymon called it the new Scrum and added a line I remembered: we don't have requirements, as always, but now there is an agent that will help us go on not having them <a class="ref" href="#source-29">[29]</a>. An agent will not replace agreements; at most it will cover up that they are missing.

      The second objection: “code is cheap, let's build a prototype first”. Agreed, it is a good practice. A quick prototype and checking an idea with numbers before optimising it change product work <a class="ref" href="#source-30">[30]</a>. But a prototype is also a document. It answers a question and then goes in the bin, or becomes the specification of the version that stays. A prototype shipped as a product is the same unfinished 80% from the Pareto principle.

      Both objections end in the same place. The agent writes the code, and people's work moves towards documents: the requirements, decisions and plans the agent uses. The costs move together with the work.

      ### What this means for a company

      The cost moves to four places:

      - **Decisions at the start.** Someone has to write down what we build and within what limits. That is a person who understands the business and the system. An agent can help them at most.
      - **Project setup.** The test environment, the gates and the contract for the agent are done once per project and then maintained.
      - **Verification of every change.** An agent produces more changes than the team can read. The higher the risk of the application, the more human attention per change.
      - **Maintenance.** Updates of dependencies, models and the agent tools themselves continue after the release.

      It is clearest with verification. In 66 interviews at 58 customer companies, people who talked to Anthropic, the company that makes the Claude models, named reviewing AI output as one of the bottlenecks. The deployments that gave them the most value were combined with reorganising the work. The sample is not representative <a class="ref" href="#source-31">[31]</a>.

      There is not enough human attention for everything. Whoever approves every change will eventually click “approve” without reading.

      <aside class="ramka ramka-badania">
      <p class="ramka-tytul">What the research says</p>

      Researchers of work with automation have described this for decades. In 2010 Raja Parasuraman and Dietrich Manzey collected studies on **automation bias**, excessive reliance on an automated suggestion. Both novices and experts fall for it, and neither training nor instructions prevent it <a class="ref" href="#source-32">[32]</a>. In a review of 74 studies, mainly from healthcare, doctors in one of the experiments abandoned their own correct decision in favour of a wrong system suggestion in 6% of cases <a class="ref" href="#source-33">[33]</a>. Alarms are similar: according to a review of studies, 72% to 99% of clinical alarms are false, so staff stop reacting to them <a class="ref" href="#source-34">[34]</a>.

      </aside>

      In Harvard Business Review the consulting firm BCG described “brain fry”, mental fatigue from using or supervising AI tools beyond a person's cognitive capacity. Respondents who experienced it made more mistakes, felt overloaded with decisions, known as decision fatigue (this is a survey result, not a measurement), and thought more often about leaving their job <a class="ref" href="#source-35">[35]</a>. A team from UC Berkeley Haas spent eight months observing a technology company of about 200 people. With AI, people took on more work, felt busier and found it harder to switch off. According to the team, constant switching and less time to rest can, over time, impair judgement and increase the number of mistakes <a class="ref" href="#source-36">[36]</a>. Then there is burnout. Analysts in SOCs, the teams that monitor security alerts, reported that the tedious checking of alerts leads to burnout and finally to becoming numb to them <a class="ref" href="#source-37">[37]</a>. In my view, burnout comes faster with constant review of agent changes than with ordinary programming. Since there isn't enough human attention for everything, with an internal tool or a simple application a human does not have to look at every change; gates and a review of the result are enough. Where people's health or lives are at stake, the risk must be taken consciously: someone names it, assesses it and signs the decision.

      Security adds to these four places. An agent installs packages and extensions from strangers, and attackers even register the package names that models make up <a class="ref" href="#source-38">[38]</a>. In level 2 I write about secrets and dependencies, and I will devote a separate text to securing the whole process.

      ### Where to start

      In episode 210 of Patoarchitekci, Łukasz and Szymon say something I agree with: if a team has no working CI and no sensible static analysis, talking about a harness for agents makes no sense <a class="ref" href="#source-30">[30]</a>. That is why I would start in this order, and with the foundation if it is missing:

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Checklist: where to start</p>

      ☐ 1. A test environment with one command and CI that blocks a red change (step 0)\
      ☐ 2. Secret and dependency scanning (steps 11 and 13)\
      ☐ 3. A contract for the agent with a definition of done (step 4)\
      ☐ 4. A pilot project: the problem, the requirements, the first ADRs (steps 1 and 2)\
      ☐ 5. Risk classes: from gates alone to risk accepted in writing (step 9)\
      ☐ 6. Small plans whose acceptance criteria are commands (steps 3 and 6)\
      ☐ 7. From day one: the number of attempts and the cost per completed plan (level 3, “What to measure”)

      </aside>

      ### Kaleta in a few sentences

      Kaleta is a home budget application that I have been writing on my own since March 2026, in Python, with a PostgreSQL database. The interface was built in NiceGUI (a library for building interfaces in Python), and since December 2026 I have been moving it screen by screen to Vue (a JavaScript framework for browser interfaces). The core is open source under the AGPL-3.0 license <a class="ref" href="#source-39">[39]</a>. Almost all of the code was written with agents, so the project has grown a full set of documents and a harness. At version 0.11.0, which I reviewed for this text, that meant 39 architecture decisions (ADRs), 247 plans, 218 of them archived, 563 behaviour scenarios, 12 subagents, helper agents with narrow tasks, and a gate that judges whether the agent has finished its work.

      Kaleta is an example, not a model to copy, and also my testing ground. It is a one-person project, so for some things the answer is “not worth it”. I show real files, because they make it visible what works and what has aged.
  - name: "Dive"
    audience: "For a team that already works with agents and wants to put the whole cycle in order, from idea to maintenance"
    body: |
      I go in the order in which I do it. Step zero is setting up the project. Steps 1 to 4 are the documents and the contract. Step 5 links the two parts, because the documents live on after the start. Steps 6 to 14 are the loop in the harness, from the first line of code to maintenance and checking other people's packages. Each step ends with a “Key takeaway” box. Together they make a set of guidelines you can move into the contract for the agent, the file the agent reads at the start of a session (step 4).

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-os-krokow.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-os-krokow.svg" alt="Axis with steps 0 to 14: step 0 foundation, a brace over steps 1–4 documents and contract, a brace over steps 6–14 loop in the harness, step 5 connected to the whole cycle with a dashed line" loading="lazy"></a>
      <figcaption>The steps of this level on one axis. The documents from steps 1–4 don't end at the start; step 5 is about that.</figcaption>
      </figure>

      ### 0. Project setup: the foundation and the variable part

      Before the agent writes the first line, the project needs a foundation that looks the same in every project, and a variable part chosen for the language and for what we are building.

      The foundation is what already applied in good human teams:

      - a test environment that I bring up with one command and that gives the same result on my machine, for the agent and in CI (the automatic build and test pipeline);
      - verification gates: lint (automatic checking of style and typical mistakes), type checking, tests, a secret scan and a dependency scan;
      - a definition of done, the written conditions under which a task is finished;
      - protection of the main branch and a review before the merge, that is, before a change goes into the main branch;
      - CI that blocks a change instead of only reporting on it.

      None of this is new. In episode 210 of Patoarchitekci, Łukasz and Szymon say that Extreme Programming from 1996 is still valid in full, and that whoever can work with people can work with agents <a class="ref" href="#source-30">[30]</a>. Simon Willison, a programmer who has written about AI tools for years, names almost the same list as what makes agents work: tests, a plan before code, documentation, version control, CI, linters, code review and manual testing <a class="ref" href="#source-9">[9]</a>. An agent raises the stakes, because it writes faster than a human reads. Without gates, mistakes get through wholesale.

      Anthropic, the company that makes the Claude models, divides instructions into two kinds in its best practices for Claude Code, its coding agent for the terminal. `CLAUDE.md`, the instruction file the agent reads at the start, is for guidelines. Rules without exceptions go into hooks (scripts run automatically on agent actions), blocking rules and managed settings <a class="ref" href="#source-40">[40]</a>. I apply this to the foundation: if something must always happen, I enforce it with a tool, because a note in a file is not enough.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Concept: harness</p>

      In the narrow sense, an agent harness is the program in which the agent runs and calls tools, e.g. Claude Code. In the rest of this text “harness” means something broader: the whole set of gates and checks around the agent.

      </aside>

      The agent harness itself, in that narrow sense, is also a choice for years. TAG Developer Experience, a group in the CNCF, the foundation that looks after Kubernetes among other projects, compared eight CLI harnesses, from Claude Code and Codex to OpenCode and Copilot CLI. The conclusion: neither open source nor support for many models guarantees vendor neutrality. The authors also separate three features that are easy to confuse: running without an interface, running without approvals, and isolation <a class="ref" href="#source-41">[41]</a>. Before choosing, it is worth asking what we depend on and how hard it is to replace.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the test environment is one script, `scripts/verify.sh`, which ends with `VERIFY OK` or with the error of the first failed step. The same tools, in the same versions from `uv.lock`, run in the pre-commit hooks (on every commit) and in CI <a class="ref" href="#source-42">[42]</a>.

      </aside>

      The variable part depends on two things. The first is the language: you guard code differently in Java, differently in Python, and differently again in Rust. A table of tools for five languages is in step 8. The second is the type of project. These gates are then added to the foundation:

      | What we build | What is added on top of the foundation |
      |---|---|
      | A web application or an API | API contract tests, a dynamic scan of the running application (e.g. with the ZAP scanner), permission tests, checking of database migrations |
      | A library or a package | stability of the public API and detection of breaking changes, signing and provenance of releases |
      | A CLI tool | tests on several operating systems, handling of secrets in configuration files |
      | Data and ML models | data versioning, data quality tests, model evaluations after every change |
      | Infrastructure as code | a plan before changes are applied, policies written as code, a misconfiguration scan, a preview environment |
      | A higher-risk system (money, health, control systems) | a human assessing every change, an audit trail, property-based tests and simulation |

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Checklist: a new repository</p>

      I go through this list with every new repository:

      ☐ A test environment brought up with one command.\
      ☐ Local gates (pre-commit) and the same gates in CI.\
      ☐ A secret scan on every commit and across the whole history.\
      ☐ A dependency scan and automatic updates.\
      ☐ A definition of done written into the contract for the agent.\
      ☐ Main branch protection and review proportional to risk.\
      ☐ Gates that follow from the language and type of project (the table above and step 8).\
      ☐ A list of files the agent must not change on its own.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Bring the test environment up with one command, and run the same gates locally and in CI. CI should block a change, not just report on it.

      </aside>

      ### 1. Business: what and why

      The business layer collects functional requirements, what the system is meant to do. Non-functional ones come in step 2.

      The business often arrives with a ready-made solution. Instead of “our accounts are a mess” it says “make a screen with three columns”. As input that is fine, but the business document records the problem. Then the agent can propose something better than three columns, and I have a criterion for judging its proposal.

      This layer contains:

      - The problem and the goal: for whom, why, and how I will know it worked.
      - A PRD (product requirements document) and the scope of the MVP: what goes into the first version and what does not.
      - The language of the domain, the words the business uses, with definitions. The idea comes from Eric Evans's Domain-Driven Design <a class="ref" href="#source-43">[43]</a>: the domain model should be a common language for programmers and experts, and large models are divided into bounded contexts <a class="ref" href="#source-44">[44]</a>. This way the agent does not guess whether “account” means a bank account or a user account.
      - Behaviour scenarios: Given/When/Then from BDD (behaviour-driven development, describing system behaviour with examples), which Dan North described in 2006 as a common language for analysis <a class="ref" href="#source-45">[45]</a>.

      As for the form of the scenarios, episode 210 of Patoarchitekci has the argument that BDD was invented for a deterministic machine, while an agent is fine with markdown, in which you can write scenarios anyway <a class="ref" href="#source-30">[30]</a>. Kaleta does just that: scenarios in Gherkin syntax (which is this same Given/When/Then), but in an ordinary markdown file, without `.feature` files and without a runner.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the business layer is three places <a class="ref" href="#source-46">[46]</a>:

      - `.ai/prd.md`, at version 0.11.0 a short PRD of 34 lines. It describes the problem: chaos with many accounts and internal transfers. One of the three success criteria is adding a transaction quickly from the keyboard. Out of scope it lists investments, bank synchronisation through PSD2 (the EU payment services directive that opens bank accounts to third-party applications) and taxes.
      - `.ai/mvp.md`, an MVP plan in six phases. One sentence from it is a contract in version zero: “Agents should implement these phases sequentially, asking for user review after completing each phase.”
      - `docs/bdd.md`, at version 0.11.0 almost 5.9 thousand lines of scenarios. Each has an identifier and a tag above it, e.g. `KAL-TXN-001 @automated`. The tags show the state: 455 scenarios are automated, 81 checked manually, 13 planned, 14 removed. The file describes the `@planned` tag as a product backlog in executable form. The scenarios follow the rhythm of the user's work (daily entries, the monthly cycle, the yearly cycle), not the screens.

      Here the documents drifted away from the product. Both files in `.ai/` had one commit, from 8 March. In the meantime the product had gained a hosted mode, multiple household members and encryption, while `mvp.md` still talked about SQLite, which one of the architecture decisions later removed. The current product description had moved to the roadmap and `docs/product/`. The fix was simple: `mvp.md` got a “historical document” banner, and the PRD a new section on what the product has today <a class="ref" href="#source-47">[47]</a>.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Record the problem, not a ready-made solution: for whom, why, and how you will recognise success. Define the words of the domain, and describe behaviour with Given/When/Then scenarios.

      </aside>

      ### 2. Solution: limits and standards

      The business requirements lead to a solution with standards. This is where non-functional requirements come in, along with standardisation (stack, conventions, way of deploying), architecture decisions, security and privacy, regulatory requirements and integrations.

      I take the division into business, solution and technology loosely from TOGAF, the enterprise architecture framework from The Open Group. In TOGAF 10 the phases of the ADM cycle (the architecture development method) include business architecture (B), information systems architectures (C, meaning data and applications) and technology architecture (D) <a class="ref" href="#source-48">[48]</a>. TOGAF defines “solution architecture” as a description of one discrete business operation and of how IT supports it. It is not a separate phase <a class="ref" href="#source-49">[49]</a>. That is why I write “in the spirit of TOGAF” and not “according to TOGAF”.

      Non-functional requirements describe the qualities of a system: performance, security, maintainability and the like. Without them the agent will build working features that don't meet the rest of the expectations. A good catalogue is ISO/IEC 25010:2023, an international standard for software quality. Its product quality model has nine characteristics: functional suitability, performance efficiency, compatibility, interaction capability (formerly usability), reliability, security, maintainability, flexibility (formerly portability) and a new one, safety <a class="ref" href="#source-50">[50]</a> <a class="ref" href="#source-51">[51]</a>. I don't describe them all. I go through the list and write down those that mean something in the project.

      Security in this layer starts with threat modelling. In the Microsoft SDL (Security Development Lifecycle, a process for building secure software) it is item 3 of 10 <a class="ref" href="#source-52">[52]</a>. In the Sekurak.Academy training “Praktyczne wprowadzenie do modelowania zagrożeń” (a practical introduction to threat modelling), Kamil Jarosiński of Securitum explains that the value comes from the timing: a few hours of team work before the first line of code is written costs many times less than discovering a faulty architecture at the end. He gives 5–6 people as the upper limit for a modelling team <a class="ref" href="#source-53">[53]</a>.

      I record decisions as ADRs, Architecture Decision Records. Michael Nygard described the format in 2011: title, context, status, decision, consequences <a class="ref" href="#source-54">[54]</a>. A popular markdown template is MADR (Markdown Architectural Decision Records), currently at version 4.0.0 <a class="ref" href="#source-55">[55]</a>. An agent is good at suggesting risks and options, but as Łukasz and Szymon noticed, it says “it depends” and does not say on what <a class="ref" href="#source-30">[30]</a>. The choice and the reasons stay with the human, and the ADR records them.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the solution layer is:

      - `docs/adr/`, at version 0.11.0 39 decisions, each in a separate file with a status, and an index in `docs/architecture.md`;
      - `docs/tech-stack.md` with the technology choices and a configuration reference;
      - `docs/privacy.md`: what is encrypted, what the operator can see, what stays in plain text on purpose and why. This is a non-functional requirement written in the user's language;
      - `docs/security/README.md`, a catalogue of security checks in three groups: without running the application, on a running instance, and manual before a release.

      What breaks most often in this layer is an ADR that has drifted away from the code. I checked six of Kaleta's decisions against the code at version 0.11.0. Two were fully up to date, one partly, and three had an outdated status. ADR-3 (“MVC plus a service layer”) still had the status “accepted”, although ADR-32 had removed the controller layer and the `controllers/` directory no longer existed. ADR-35 and ADR-39 were fully implemented and still had the status “proposed”. In both cases the code had overtaken the documentation.

      ADR-32 held up better. It says that views call services directly, and import-linter, a tool that guards which modules may import which, enforces this through `pyproject.toml` on every push and in CI. When a tool checks a decision, breaking it breaks the build at once. A decision recorded only in prose drifts silently. But a tool won't notice that the decision itself has changed. In December 2026 I accepted [ADR-42](https://github.com/DawidAdamski/kaleta/blob/ffd0e997ce77bd741ba349b56617fe32815ef0c6/docs/adr/042-vue-spa-replaces-nicegui.md), under which the new Vue interface talks only to the API, and at the end of December ADR-32 still said nothing about it.

      The fixes went into PR #471 (a pull request, a proposal of a change to be merged): ADR-3 has the status “superseded” with links in both directions, ADR-35 and ADR-39 are “accepted” with dates, and ADR-8, previously only partly current, describes today's state <a class="ref" href="#source-47">[47]</a>. I did not build an automatic freshness guard for 39 files. Instead, the review checklist, the list of questions the AI reviewer uses to assess a PR, got a question about whether the change alters a decision from an existing ADR <a class="ref" href="#source-56">[56]</a>.

      </aside>

      | Where to keep ADRs | Pros | Cons |
      |---|---|---|
      | In the repository, next to the code | • the agent reads them like any other file<br>• a changed decision goes in the same PR as the code<br>• history in git | • people outside the technical team rarely look there<br>• the status has to be watched manually or with a checklist |
      | In a documentation tool (wiki, Confluence) | • convenient for the business and architects<br>• easy searching and commenting | • the agent needs extra access (e.g. through MCP, a protocol for connecting an agent to tools)<br>• the decision and the code change separately, so drift is almost certain |

      When working with an agent I choose the repository, because without extra access the agent won't read a document in a wiki.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Pick non-functional requirements from the ISO 25010 catalogue and write down those that mean something in the project. Record every decision as an ADR and let a tool check the most important ones, because a decision recorded only in prose will drift away from the code.

      </aside>

      ### 3. Technology: how, and how to check

      The last layer is technology. Here are the specification and plan of a concrete task, tests as a specification, and the contract of the tools the system uses.

      Tests as a specification are TDD (test-driven development: test first, then code), which Kent Beck described in 2002 <a class="ref" href="#source-57">[57]</a>. With agents this technique gets a new role. In “Augmented Coding: Beyond the Vibes” Beck describes how his instructions impose the TDD rhythm on the agent: one red test, the minimum of code, a refactor, separate commits for changes of structure and of behaviour <a class="ref" href="#source-10">[10]</a>. A test written before the code holds the expectations in place, so the agent won't adjust them to whatever it has just written.

      Tools for spec-driven development (SDD, work in which code follows from a specification) arrange this layer in their own way. Spec Kit, GitHub's set of commands for agents, has a sequence from the project constitution through the specification, plan and tasks to the implementation, and since June 2026 also a `converge` command, which compares the code with the specification and adds the missing work as new tasks <a class="ref" href="#source-13">[13]</a>. Kiro, the editor with an agent from AWS, keeps each specification in three files: requirements, design and tasks <a class="ref" href="#source-15">[15]</a>. At the QCon AI conference Red Hat talked about an agentic SDLC that uses parts of Spec Kit among other things. A separate agent there split 12 overgrown tickets into 44 well-defined ones <a class="ref" href="#source-17">[17]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the technical layer is the plans in `docs/plans/`. The template has metadata (identifier, area, effort, status, roadmap reference) and sections: intent, scope together with what the plan does not cover, acceptance criteria, touchpoints with the code, open questions and implementation notes <a class="ref" href="#source-58">[58]</a>. Each acceptance criterion is an executable command in backticks. Whatever cannot be checked automatically gets a `[manual]` marker. The template file gives the reason: “The first restyle pass left all fifteen comparisons `[manual]`; none was ever made.” In the first attempt at the application's new look, nobody made any of the fifteen manual comparisons.

      The second element is `scripts/spec_coverage.py`. The script reads the scenarios from `docs/bdd.md`, collects the `Covers: KAL-XXX-NNN` lines from the tests, and returns an error when a scenario marked as automated has no test or when a test refers to a scenario that does not exist. It runs in CI. It checks the link between the specification and the test. Whether the test really verifies the scenario is still judged by a human or by the critic, a separate agent that reviews the change and looks for problems in it.

      </aside>

      The trap of this layer is well described by the title of episode 205 of Patoarchitekci: six files for one bug <a class="ref" href="#source-59">[59]</a>. A full SDD process for a one-line fix is theatre. Kaleta has three paths for this: a plan for work that crosses several layers or involves a design decision, an issue for work waiting its turn, and one line in `docs/plans/chores.md` for small things. At version 0.11.0 that box had 111 items, 56 of them ticked off.

      | Where to keep the task specification | Pros | Cons |
      |---|---|---|
      | A file in the repository | • the agent reads it without extra tools<br>• plan, code and tests in one PR<br>• easy to version and archive | • many files in the repo<br>• the discussion with the business happens elsewhere |
      | An issue in GitHub or Jira | • a natural place for discussion<br>• one source for people and agents | • the agent needs access to the tracker<br>• harder to turn the plan into an archive with a history of decisions |

      Episode 212 brought up the idea of keeping specifications and plans in GitHub issues instead of committing files <a class="ref" href="#source-60">[60]</a>. For a team that lives in the tracker anyway, that is reasonable. I am staying with files, because after the merge the plan goes into the archive as a record of what was done and why.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      One thing in Kaleta is still on my list: the plan template has no section for risks or non-functional requirements. Security and privacy come in only at the review, and they should come in at planning. I will add them next.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Every task gets a plan with a scope, a list of what we are not doing, and acceptance criteria in the form of commands to run. Match the process to the size of the change: a one-line fix does not need six files.

      </aside>

      ### 4. The contract: the document that ties everything together

      Three layers of documents are no use if the agent doesn't find them. You need one file that the agent reads at the start of every session and that leads it further. I call it the contract.

      In my “AI Agents” talk I showed it as an equation: DDD + BDD + TDD = SDD. The contract joins three things. DDD (domain-driven design) gives the language of the domain: what we are building, what the entities are and where the context boundaries run. BDD gives Given/When/Then scenarios, what the system does from the user's point of view. TDD gives tests as a specification: what should be returned and what should be rejected. Together they make a specification in the spirit of SDD, the result of steps 1 to 3: from it the agent knows what to build, how the system should behave and how to tell that the work is finished. The contract points the agent to this specification at the start of the session.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-ddd-bdd-tdd-sdd.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-ddd-bdd-tdd-sdd.svg" alt="Three blocks joined by pluses: DDD domain language, BDD scenarios, TDD tests as a specification; below them a red brace, the contract, one file that joins them; after the equals sign SDD, a specification for the agent" loading="lazy"></a>
      <figcaption>The contract joins DDD, BDD and TDD, and together they give SDD. Based on slides from my “AI Agents” talk.</figcaption>
      </figure>

      The example from the talk is an agent that checks electronic schematics for students. In short:

      ```markdown
      # SPEC: Schematic analysis agent

      ## Domain (DDD)
      Context: electronics education. Language: EN.
      Entities: Project, Schematic, Error, Student.

      ## Behaviour (BDD)
      Scenario: Analysis of a KiCad schematic
        Given the user uploads a .kicad_sch file
        When the agent analyses the netlist
        Then they get a list of errors with line and explanation

      ## Tests (TDD)
      test_valid     -> 0 errors, OK
      test_no_gnd    -> error: "Missing GND"
      test_overload  -> error: "R1 > 0.25W"

      ## Tools (tool contract)
      read_kicad(path)   -> schematic JSON
      check_netlist(s)   -> list of errors
      ```

      The “Tools” section describes the tools the agent can call, with what they accept and what they return. In a project this small, the specification and the contract are one file. In a real project the contract points to the layers and says how we work, so it does not have to contain everything. My contract usually has five parts:

      1. Context: what the project is, the stack, the architecture in one diagram, the directory layout, the commands.
      2. Pointers to the layers: where the PRD is, where the scenarios are, where the ADRs are, where the privacy and security requirements are, and when the agent should read them.
      3. Working rules: the cycle from an issue through a plan and a branch to a PR, conventions, what is not allowed.
      4. The definition of done: which command must pass and what must be in the report.
      5. Tools and subagents, helper agents with their own context and a narrow task: who does what and when.

      The contract lives in the repository and changes in the same PR as the code it concerns.

      AGENTS.md has become the standard for such a file. It is an open format, described as a README for agents, looked after by the Agentic AI Foundation under the Linux Foundation and used in more than 60 thousand open source projects <a class="ref" href="#source-61">[61]</a> <a class="ref" href="#source-62">[62]</a>. Coding agents read it: Codex from OpenAI, GitHub Copilot, and Claude Code from Anthropic, which according to its documentation also lets you keep one shared file and include it in `CLAUDE.md` through `@AGENTS.md` <a class="ref" href="#source-63">[63]</a> <a class="ref" href="#source-64">[64]</a>. Spec Kit has its own counterpart, the project constitution, created once per project <a class="ref" href="#source-65">[65]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta `CLAUDE.md` has seven lines and only imports `AGENTS.md`. `AGENTS.md` itself has the context, conventions, a list of key documents, the delivery cycle, a working agreement with 12 rules, a table of subagents and a description of the mode in which the agent works on its own until the plan is finished <a class="ref" href="#source-42">[42]</a>. The delivery cycle fits in one line:

      ```text
      GitHub issue (@planned) → plan in docs/plans/ → branch → PR → BDD retag → archive plan
      ```

      Above it is a rule: “Do not start implementation without step 1; do not mark work done without step 4.” One issue is one branch and one PR.

      The contract ages too. One of the rules talked about a list of temporary exceptions in the import-linter configuration that “may only shrink”. The list was gone, but the rule stayed. The table of subagents had 10 entries, and there were 12 in the repository. The description of the security agent mentioned Bandit, a security scanner for Python that is not in the repo. Next to it there was a second set of rules for Cursor, an editor with an agent, with a different rule about commits. The contract also did not lead to the PRD or to the privacy and security requirements.

      After PR #471 there is one contract <a class="ref" href="#source-47">[47]</a>. The Cursor rules point to `AGENTS.md`, the table has all 12 subagents, and a new section points to the business layer and the non-functional requirements. Each document has one sentence on when to read it, e.g. for changes in authentication, cryptography or user data.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      One file, read at the start of a session, points to the layers, says when to read which document, and defines done. It changes in the same PR as the code.

      </aside>

      ### 5. The documents live on

      I write the documents from steps 1–4 before the code, but then the code goes its own way. Steps 2 and 4 show what happens when nobody updates them: ADRs with an outdated status and a contract with rules that have outlived their reason. That is why after every merge the documents get a change too. The plan goes into the archive as a record of what was done. The ADR gets a new status or a successor. The contract changes together with the code. Nobody does this by hand for long, so it is worth handing over to automation.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the `plan-archive.yml` workflow does it. After a PR from a `plan/<plan_id>` branch is merged, a script checks the commits and the coverage of the touchpoints with the code, warns about scenarios that still have the `@planned` tag, fills in the implementation section, changes the plan's status, moves it to the archive and opens a PR with this change. It sees only `plan/…` branches, so a plan delivered from another branch has to be archived by hand. That makes the plan archive a history of decisions. Without it, it would be a pile of abandoned drafts.

      </aside>

      Vendors are going the same way. At its Universe 2026 conference GitHub showed a mechanism (in preview for now) that goes through agent sessions offline, draws conclusions and adds them to memory, and eventually to the instructions and skills (packaged instructions for specific tasks) in the repository. Łukasz and Szymon summed it up by saying that the tool relieves people of what they don't do anyway <a class="ref" href="#source-29">[29]</a>. Updating documents is exactly the kind of work that gets put off, so it is good that someone is automating it.

      Besides automation after the merge, the second pattern is a separate reviewer that checks the result before a mistake travels further. Anthropic showed it in June 2026 in Claude Science, a work environment for scientists. One agent creates the content, and a separate reviewer agent checks citations and calculations and catches numbers that can't be traced and charts that don't match the code that generated them <a class="ref" href="#source-66">[66]</a>. With project documents it works the same way: the reviewer compares the document with the code.

      In October 2026 Google released, under the Apache 2.0 license, the Elephant-Goldfish Model plugin for work led by design (Google writes “design-driven”), which is close to SDD. One long session writes the specification with a human, and it is reviewed by subagents with a fresh context that don't know the earlier conversation. The plugin also has an `egm-drift-report` skill, which compares documents with the current code <a class="ref" href="#source-67">[67]</a>. I take the Elephant-Goldfish method apart in a separate article: [“Elephant and Goldfish: how to review AI plans with fresh eyes”](/en/blog/elephant-goldfish-reviewing-ai-plans/).

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      After the merge the plan goes into the archive as a record of what was done, and the ADR and the contract get an update. It works best when automation takes care of it, and when a reviewer with a fresh context checks that the document matches the code.

      </aside>

      ### 6. Implementation with an agent

      An agent works best on tasks with a closed scope. In episode 210 Łukasz says he believes in autonomous programming loops of about two hours, not four or five. The idea also comes up of splitting a large task into steps and giving each to a separate subagent <a class="ref" href="#source-30">[30]</a>. In Kaleta the median time from saving a plan to archiving it is one day. On a large task without a checkpoint, the agent goes the wrong way with growing confidence.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta I start an implementation with the command `/implement-plan <plan_id>`. Without an argument the agent shows a list of drafts, recommends one and waits for my choice. With an argument it arms the gate: it records the plan as active, so when the agent wants to finish, the judge runs, a script that checks the evidence and decides whether the work is done. Then the agent creates the branch `plan/<plan_id>`, reads the plan, the contract and the scenarios, and works in small commits in a fixed order: model, migration, service, API or view, translations, tests. At the end it runs `verify.sh` and an independent critic, and leaves in the report a note with its decisions and a ready `gh pr create` command. It does not push unless I ask it to <a class="ref" href="#source-42">[42]</a>.

      When a plan is armed, the agent does not ask questions. It takes the default values from the plan and writes its decisions in the notes. I did this on purpose: questions should come up while the plan is being written, not halfway through the implementation at midnight.

      Subagents do the helper tasks. Kaleta has twelve, including ones for database migrations, for translations and for running BDD scenarios as browser tests, and an independent critic that has no tools for editing files. Each has a narrow task and a description of when to use it.

      The first hook already works at the editing stage. `protect-files.sh` compares every path the agent wants to change with a list of protected files and blocks the edit with a message for the agent. Protected are the hooks themselves, the judge's scripts, the harness rules, the review checklist, the plan archive and migrations that have already been applied. When a library the hook depends on is missing, the hook refuses every edit instead of letting everything through.

      This hook fired while I was writing this text. The agent that was fixing Kaleta was supposed to add an item to the review checklist. The hook stopped it, and the agent did not try to get around it. It prepared a patch and asked me to apply it by hand <a class="ref" href="#source-56">[56]</a>.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-sekwencja-implement.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-sekwencja-implement.svg" alt="Sequence diagram: me, the agent, the protect-files hook, the repository, the critic and the judge; from choosing a plan through arming the gate, a loop of edits and small commits, verify.sh and the critic to the judge's block or pass decision and a report without a push" loading="lazy"></a>
      <figcaption>One plan implementation in Kaleta. Questions come before the start, while the plan is being written, and the judge decides when the work is done.</figcaption>
      </figure>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Give the agent tasks with a closed scope, and ask questions at the planning stage, not halfway through the implementation. Protect the harness files with a hook the agent can't get around.

      </aside>

      ### 7. What, when, with what: the harness table

      The harness answers three questions: what I check, when, and with what. I lay it out in a table. The rows are moments in the life of a change, and the columns are static checks (without running the code) and dynamic ones (running it). An empty cell is a gap or a conscious decision.

      This is what Kaleta looks like after the fixes from this text:

      | Moment | Static | Dynamic |
      |---|---|---|
      | Edit by the agent | edits of protected files are blocked | none |
      | End of the agent's work on a plan | “green-washing” patterns (skipped tests, loosened assertions), a veto for protected files and secrets, a critic (a language model) with questions and evidence | acceptance criteria from the plan, `verify.sh`, e2e tests when views change |
      | Commit | ruff, formatting, gitleaks, actionlint for workflows | none |
      | Push | mypy, import-linter | the fast test layer on a temporary PostgreSQL |
      | PR | lint, types, import boundaries, documentation links, license headers, scenario coverage, CodeQL, a secret scan of the whole history, an AI review against the checklist (switched off for now) | the fast test layer, harness tests, image build, a Trivy image scan (red on high and critical vulnerabilities that have a fix) |
      | Merge to main | archiving the plan with a check of touchpoints and BDD tags | the slow test layer, tests on several replicas |
      | Release | version and changelog from commits, image SBOM and provenance | no smoke test of the image in CI |
      | At night | a dependency audit, Trivy on files, configuration and secrets | the full test suite |
      | Before a release, manually | a review of the TLS configuration | a ZAP dynamic scan, API fuzzing, brute force attempts |
      | Dependency update | Dependabot for Python and npm packages, actions and images | CI on the PR from Dependabot |
      | Update of the model or agent tools | none | none |
      | Production | outside the repository | anonymous error events |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-os-harnessu.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-os-harnessu.svg" alt="Timeline of a change from an edit by the agent to production; at each moment circles for static and dynamic checks, red rings where there is a gap" loading="lazy"></a>
      <figcaption>Every moment in the life of a change has its own checks. Empty places are visible at once.</figcaption>
      </figure>

      A few names from the table: gitleaks looks for secrets, actionlint checks workflow files, mypy checks types, CodeQL and Trivy look for vulnerabilities (Trivy in container images too), an SBOM is a list of the components of a release, and Dependabot is GitHub's bot that proposes dependency updates. Provenance is a record of what an image was built from and how, and fuzzing is testing with random input. The same tools run at several moments. A pre-commit hook gives a quick answer, and CI gives certainty that nobody skipped the hook. In Kaleta only two CI jobs stop a merge today: lint and the tests on PostgreSQL. The others turn red but do not block it. The row “update of the model or agent tools” is empty in Kaleta. I come back to it in step 13.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Map the checks to moments in the life of a change, static and dynamic separately. Every empty cell is a gap or a conscious decision, and both need to be named.

      </aside>

      ### 8. Every project has its own harness

      The principles are the same everywhere, but the tools and what has to be enforced depend on the language. In Python I guard types and import boundaries, because the language does not. In Rust the compiler does a large part of this work, but you have to watch `unsafe`, licenses and package sources. In C++ memory safety matters most. Agent hooks are also per project: different files are protected, different commands run the tests.

      | Stack | Static | Dynamic | What to enforce in particular |
      |---|---|---|---|
      | Java | the compiler, Error Prone <a class="ref" href="#source-68">[68]</a> or SpotBugs <a class="ref" href="#source-69">[69]</a>, Checkstyle <a class="ref" href="#source-70">[70]</a>, ArchUnit for layer boundaries <a class="ref" href="#source-71">[71]</a> | JUnit, contract tests | module and dependency boundaries |
      | Python | Ruff <a class="ref" href="#source-72">[72]</a>, mypy <a class="ref" href="#source-73">[73]</a> or Pyright <a class="ref" href="#source-74">[74]</a>, Import Linter <a class="ref" href="#source-75">[75]</a> | pytest, property-based tests in Hypothesis <a class="ref" href="#source-76">[76]</a> | types and import boundaries |
      | Rust | the compiler and Clippy <a class="ref" href="#source-77">[77]</a>, cargo-deny <a class="ref" href="#source-78">[78]</a>, cargo-audit <a class="ref" href="#source-79">[79]</a> | cargo test, Miri <a class="ref" href="#source-80">[80]</a>, deterministic simulation | `unsafe`, licenses and package sources |
      | Go | `go vet` <a class="ref" href="#source-81">[81]</a>, Staticcheck <a class="ref" href="#source-82">[82]</a>, golangci-lint <a class="ref" href="#source-83">[83]</a>, govulncheck <a class="ref" href="#source-84">[84]</a> | `go test -race` <a class="ref" href="#source-85">[85]</a>, fuzzing built into `go test` <a class="ref" href="#source-86">[86]</a> | data races, error handling, reachability of vulnerabilities |
      | C++ | compiler warnings as errors, clang-tidy <a class="ref" href="#source-87">[87]</a>, Cppcheck <a class="ref" href="#source-88">[88]</a> | the sanitizers ASan <a class="ref" href="#source-89">[89]</a>, UBSan <a class="ref" href="#source-90">[90]</a> and TSan <a class="ref" href="#source-91">[91]</a>, fuzzing (e.g. libFuzzer <a class="ref" href="#source-92">[92]</a>) | memory safety, undefined behaviour |

      According to its own documentation libFuzzer is no longer actively developed and gets only important fixes, so for a new project it is worth looking at alternatives <a class="ref" href="#source-92">[92]</a>. Go's race detector catches only races on paths the test actually executed <a class="ref" href="#source-85">[85]</a>. Regardless of language there are SAST tools (static analysis of code security) such as Semgrep <a class="ref" href="#source-93">[93]</a> and CodeQL <a class="ref" href="#source-94">[94]</a>, and for web applications the dynamic scanner ZAP, today branded “ZAP by Checkmarx” <a class="ref" href="#source-95">[95]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      Kaleta is the Python example. Ruff and formatting run on commit, mypy, import-linter and fast tests on push, and everything once more in CI. Import-linter has four contracts in `pyproject.toml`, including the layers from views to the core and a ban on database access from views. Thanks to it, Python code cannot silently break the boundaries from ADR-32. Import-linter does not see the Vue screens.

      </aside>

      The agent itself can extend the verifier, as long as the verifier's result stays deterministic. That is how it works in Apache Iggy. Piotr Gankiewicz, the guest of episode 213, talked about their own simulator for deterministic simulation testing (DST, tests that always give the same result for the same input). Language models learned to use it and add further simulations on their own that check whether the code makes sense. It is the same arrangement as in Kaleta: AI adds tests, and the judge and the critic make sure there is no green-washing, meaning skipping tests or loosening assertions so that everything shines green. The agent extends a deterministic verifier, but as long as someone makes sure it does not weaken it, it won't convince it that bad code is good. The tool is what differs: in Iggy it is a simulator of the whole system, in Kaleta tests, the judge and the critic. The speakers add that formal methods (mathematical proofs of correctness) and heavy simulation are a direction for infrastructure, not for business code <a class="ref" href="#source-20">[20]</a>.

      The harness also depends on the framework. Kaleta's interface described here was built in NiceGUI (a Python interface library), and here neither types nor tests will tell you whether a screen looks like the mockup, the graphic design of the screen prepared before the implementation. It came out when I was changing the look of the application. The first attempt at the new look covered 15 plans, and the application still did not look like the mockup. 13 of them were written from a verbal description and never opened the mockup file at all, and the layout of the screen is precisely in that file. Every plan closed the comparison as `[manual]`, a visual review by the owner, and no step showed the application next to the mockup <a class="ref" href="#source-96">[96]</a>.

      Now the script `restyle_fidelity.py` does it. The `shoot` command takes a screenshot of the mockup and of the application with test data, at the same width and in the same theme, and computes the average difference on a 4×4 grid of tiles. The `critique` command runs a critic of the same type as in step 6: a read-only session that sees both screenshots, the mockup and the view code, but not the conversation in which the screen was made. The critic saves a report with a row for each element of the screen and a status: matching, with a deviation, or to be fixed. 13 of Kaleta's mockups have such reports. With the move to Vue the script stayed the same; only the preparation of the new screens for a screenshot was added. The principle has not changed either: the model compares an image with an image, and the human gets a list of differences.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-petla-makiety.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-petla-makiety.svg" alt="Loop: screenshots of the mockup and the application side by side, the difference on a 4 by 4 grid of tiles, a read-only critic saves a report with the statuses matching, deviation, to fix; the rows to fix go back to the application" loading="lazy"></a>
      <figcaption>The mockup and the application at the same dimensions. The critic does not know the conversation in which the screen was made.</figcaption>
      </figure>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Match the gates to the language and the framework: what the language does not guard, a tool must. Compare looks image to image, with a critic that does not know the conversation.

      </aside>

      ### 9. Review proportional to risk

      Not every change needs a human. Human attention is the most expensive and most limited resource in the whole loop, so I match it to the risk. For a trivial application, reviewing every change will only tire people out. Where health or life is at stake, a human should take the risk consciously and know what they are signing.

      Verification has several layers. Tests work like sensors. BDD scenarios say whether the system does what the user wants. A review by a second agent catches some of the mistakes before a human sees them. Frontier Red Team, the Anthropic team that studies model risks, tested this on 21 historical logic bugs in SQLite, zstd, brotli and image-png: agentic code review without hints rediscovered 11 of them, while fuzzing and symbolic execution without information about the bug they were looking for found none. This is data from the model's vendor <a class="ref" href="#source-97">[97]</a>. A human judges what none of these can: whether the change does what was intended.

      Review very easily turns into theatre. In episode 212, in a discussion of the Technology Radar, a regular technology review from Thoughtworks, I heard that most teams only pretend to do code review <a class="ref" href="#source-60">[60]</a>. With agents there are even more changes. A study of the AIDev dataset, a large database of agent PRs from GitHub, showed that 46.41% of the fixes proposed by agents (Copilot, Devin, Cursor, Claude) were rejected, among other reasons because of a wrong implementation, failing CI, or because the agent could not finish the task <a class="ref" href="#source-98">[98]</a>. Someone had to read those PRs to reject them.

      A human who approves everything stops paying attention after a while. Lisanne Bainbridge described it in 1983 for the automation of industrial plants: even a highly motivated person cannot keep effective attention on a source where almost nothing happens “for more than about half an hour” <a class="ref" href="#source-99">[99]</a>. With agents, Anthropic measured it. 1,053 paid testers worked in a test environment, and during the session one approval request was swapped for a clearly dangerous command. Fewer than 14% of people noticed it, while the automation that assesses commands blocked 89%. This is a vendor's study on planted cases <a class="ref" href="#source-100">[100]</a>. Then there is “brain fry”, which the consulting firm BCG describes as mental fatigue from supervising AI tools beyond a person's cognitive capacity <a class="ref" href="#source-35">[35]</a>.

      Later research confirms Bainbridge's observation. In 2008 Joel Warm, Raja Parasuraman and Gerald Matthews collected results from measurements of behaviour, brain activity and self-assessment: vigilance requires hard mental work and is stressful. The authors write that this applies to most systems in which a human supervises automation <a class="ref" href="#source-101">[101]</a>. Parasuraman and Manzey, researchers of cooperation between humans and automation, add that automation bias, excessive reliance on an automated suggestion, affects experts too and does not disappear after training <a class="ref" href="#source-32">[32]</a>. In security it looks the same. In a study from the USENIX Security 2022 conference, analysts in SOCs, the teams that monitor security alerts, reported that the tedious checking of alerts leads to burnout and finally to becoming numb to them <a class="ref" href="#source-37">[37]</a>.

      With AI code there is also a false sense of security. In an experiment by a team from Stanford, participants with an AI assistant wrote clearly less secure code than the group without one, and at the same time believed more often that their code was secure <a class="ref" href="#source-102">[102]</a>. The sample was small (47 people) and the assistant was based on a model from 2022, but the direction matches the rest of the research. There is also a hard number on reading speed. In a study by Chris Kemerer and Mark Paulk, individual review at up to 200 lines an hour caught more than half of the defects in the code <a class="ref" href="#source-103">[103]</a>. At that speed, a thousand-line diff from an agent is five hours of careful work.

      I deliberately don't base this on the popular “decision fatigue”, although BCG lists decision overload among the costs of “brain fry” as a survey result. As a psychological mechanism it rests on the ego depletion effect, and a large replication in 23 laboratories with 2141 participants did not confirm that effect <a class="ref" href="#source-104">[104]</a>. The famous study of judges who granted parole less often before a meal break has also met serious criticism: the effect can be explained by favourable decisions simply taking longer <a class="ref" href="#source-105">[105]</a>. Research on vigilance and automation bias stands on much stronger data.

      The Apache Iggy team approaches it differently. It sometimes accepts its own 10-thousand-line PRs written with an agent, because it is one coherent change in the server and almost 10 SDKs (client libraries), and before a release deadline it takes them right away. Whoever wants to checks the change and fixes it later. With external PRs they are stricter: a PR written entirely by an agent can be closed without a review, e.g. when a leftover fragment of the prompt is still in the description <a class="ref" href="#source-20">[20]</a>. The project chose this middle ground consciously. In a system that handles money it would be a mistake.

      The Claude Code team at Anthropic wrote the division down as rules. Low-risk changes, such as documentation and features behind a feature flag (a switch that lets you turn a feature on later), go through without a human. Medium ones are approved by one person, high-risk ones by two, and sensitive areas such as CI workflows always by a human. After three rounds of review the author should rethink the implementation. According to Anthropic, the share of changes that had to be reverted fell by more than 40% <a class="ref" href="#source-106">[106]</a>. In episode 202, “Kto się podpisze pod kodem od AI?” (who will sign off on code from AI?), Łukasz and Szymon concluded that there is no point in reviewing small things. A frontend that is not critical for the business or its image and that passes the tests does not have to be read, provided the backend validates data well <a class="ref" href="#source-107">[107]</a>. Przemek Smyrdek of the Opanuj.AI blog writes about the other end of the scale: banking and medicine require reading every line, while in other modules static analysis and good tests take over a good part of the review <a class="ref" href="#source-108">[108]</a>.

      That is why I match human involvement to the risk of the application and the risk of the specific change:

      | Risk | Examples | Human involvement |
      |---|---|---|
      | Low | internal tools, prototypes, documentation | review by an agent and the gates; a human looks at the result, not at every line |
      | Medium | a typical business application | a human reads the change description, diagrams and risks, and the code where the description points to it |
      | High | money, personal data, authentication, infrastructure | a human assesses and signs off on every change; the merge is always manual |
      | Critical | people's health and lives: medical systems, control systems | as for high, plus the risk named, assessed and accepted in writing by a specific person, an audit trail and property-based tests |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-schody-ryzyka.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-schody-ryzyka.svg" alt="Four steps of risk from low to critical; the higher the step, the more human attention, from a review of the result to risk accepted in writing" loading="lazy"></a>
      <figcaption>There is not enough human attention for everything, so I spend it where the risk is highest.</figcaption>
      </figure>

      At critical risk someone has to know what they are agreeing to. A merge without reading saves time in a shopping list application. In a system that someone's health depends on, it shifts the risk onto people who know nothing about it.

      Industries where lives are at stake have graded their rigour for a long time. The IEC 62304 standard for medical device software divides it into three safety classes: A, when injury is not possible, B, when non-serious injury is possible, and C, when death or serious injury is possible. The higher the class, the more documentation is required: class B adds a description of the architecture and verification, class C also a detailed design <a class="ref" href="#source-109">[109]</a>. My “Critical” row is the same logic carried over to working with an agent.

      In Article 14 the EU AI Act describes human oversight of high-risk systems and names the phenomenon of automatically relying on a system's output <a class="ref" href="#source-110">[110]</a>. Code writing tools are not on the list of high-risk systems in Annex III <a class="ref" href="#source-111">[111]</a>, so this is only an analogy. It fits well, though: an “approve” clicked because the agent and the tests say that everything is fine is precisely automatic reliance on the output.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the risk classes are recorded by path in the judge's profile, `docs/harness/profile.toml`. High risk covers, among others, migrations, authentication, cryptography, the database layer, household isolation, deployment, CI workflows, the container image file and the harness itself. The profile has `allow_auto_merge = false`, so every change comes to me anyway. The documentation of the agent's working mode has a section on what the gate does not protect against <a class="ref" href="#source-112">[112]</a>:

      Semantic drift. Everything green, reviewer approved, behaviour still not what you meant. That is why merge stays human.

      </aside>

      | Who reviews | Pros | Cons |
      |---|---|---|
      | A human | • judges the intent and the business context<br>• takes responsibility for the merge | • slow and expensive<br>• with many changes, a token “approve” comes easily |
      | An agent | • fast, reads every diff to the end<br>• works through the checklist without getting tired | • can be manipulated through the content of the PR<br>• does not know what you meant if it was not written down |

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Match human attention to the risk of the application and of the specific change. Record risk classes by path, and at high risk leave the merge to a human.

      </aside>

      ### 10. A diff that can be assessed

      Since a human is supposed to assess changes instead of reading raw lines, the agent should make that easier. Each diff can come with:

      - a description of the change and its reason in two or three sentences;
      - a reference to the plan, the scenario and the contract rule the change implements;
      - a flow or architecture diagram, before and after, generated from the code;
      - an explanation of the decisions the agent made on its own;
      - a list of risks and places worth reading by hand;
      - the result of the gates and the acceptance criteria.

      The PR description template I use looks more or less like this:

      ```markdown
      ## What and why
      Plan: docs/plans/<plan_id>.md. Scenarios: KAL-XXX-001, KAL-XXX-002.

      ## Decisions made by the agent
      - ...

      ## Where to look by hand
      - src/.../service.py: change in how the balance is calculated

      <details><summary>Diagram before and after</summary>

      (diagram)
      </details>

      <details><summary>Result of the gates and acceptance criteria</summary>

      (full verify.sh output)
      </details>
      ```

      I hide long things, such as the full test output, in `<details>`. The description can then be read in a minute, and the evidence is at hand. I generate the diagrams from code, so it is harder for them to lie than for a drawing made from memory.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta the AI reviewer's checklist has a hard rule: if the PR description does not contain the result of the acceptance criteria, the reviewer requests changes. The reviewer itself is switched off for now, because it first needs a tool for commenting on PRs (I write about it in level 3).

      </aside>

      Smyrdek adds two things. The plan should have a list of no-goes, things we don't do in this change, because it protects against a PR of 2000 lines instead of 200. And tests must be able to turn red: the agent makes a fix, then breaks the fixed code on purpose and checks whether the test detects it <a class="ref" href="#source-108">[108]</a>. In a Google Cloud trial, 27 of 37 solutions that passed the tests written by the agent failed a hidden set of checks. Mutation testing tools automate this kind of trial breakage <a class="ref" href="#source-160">[160]</a>.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Every PR has a description of the change, the agent's decisions, the places to read by hand and the result of the acceptance criteria. Without that result, the PR goes back for correction.

      </aside>

      ### 11. Secrets: did the agent commit any tokens

      An agent works in a real environment, so it sees `.env` files, logs and configuration. It can paste a real key into a test as an example, into a log while debugging, or into an MCP server's configuration file.

      In its report for 2025 GitGuardian, a company that detects secrets in code, counted that in public commits co-authored by Claude Code a secret leaked in 3.2% of cases, compared with 1.5% for all public commits. In MCP configuration files it found more than 24 thousand unique secrets, more than 2 thousand of them valid. Of the secrets confirmed as valid in 2022 and checked again in January 2026, more than 64% still worked <a class="ref" href="#source-113">[113]</a>. A year earlier the same report showed that public repositories using Copilot had a leak in 6.4% of cases, compared with 4.6% on average <a class="ref" href="#source-114">[114]</a>. This is a correlation and does not prove that the agent itself leaks secrets. I treat a secret scan as a mandatory gate anyway, although in Kaleta a red result does not stop the merge yet.

      What I do:

      - A scan on every commit: gitleaks as a pre-commit hook <a class="ref" href="#source-115">[115]</a>.
      - A scan of the whole history in CI, because a hook can be skipped and CI can't.
      - Push protection on the server side: GitHub blocks a push with a recognised secret, but at repository level you have to turn it on yourself. By default it works only at account level, for pushes to public repositories <a class="ref" href="#source-116">[116]</a>.
      - Rotation instead of mere deletion. A secret that has reached the history of a public repository is burned, even if the commit disappears.

      In my own CI on Forgejo, a self-hosted alternative to GitHub, gitleaks runs first and then Trivy. There is no point in scanning an image if there is a key lying in the code.

      The other way is not to give the agent secrets at all. Simon Willison, working with the Prime Radiant lab, described the external sandbox pattern: the agent runs outside the sandbox and sends the code it wants to run to the sandbox's local API. Optionally there is a proxy with a list of allowed hosts and credential substitution, so that API calls are authenticated without handing the secret to the agent <a class="ref" href="#source-117">[117]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      Before this text Kaleta had no secret scan on commit. A secret was caught only by the agent's gate (five patterns, and only when working on a plan) and by Trivy at night, which is after the push to a public repository. After PR #469 gitleaks runs in pre-commit, pinned to a commit hash, and a new job in CI scans the whole history. It downloads the binary in the same version and checks its SHA-256 checksum before running it. On the PR it took 9 seconds <a class="ref" href="#source-118">[118]</a>.

      The history scan covered 1307 commits and gave three hits. All are test data: a string in the format of an AWS key in a secret detection test, a made-up UUID, and a marker name in an e2e test. Each hit got a narrow exception entry in `.gitleaks.toml` with a comment explaining why it is not a secret. I gave the agent one hard rule: if it finds something, it does not show the value in the terminal, in the plan or in the PR. Otherwise the scan report would itself become a leak.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Scan for secrets on every commit and across the whole history in CI, turn on push protection, and rotate any secret that has leaked. It is best if the agent doesn't see secrets at all.

      </aside>

      ### 12. Release

      At release the code reaches other people. Here the harness looks after the version, the changelog, the list of components with their licenses, and the provenance of the artifact.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      Kaleta uses release-please, a release automation tool. It keeps a standing release PR with a version and changelog calculated from commits, and merging that PR creates the tag and the release. The workflow file has a long comment about a bug from release 0.4.0: a tag created with the job token does not trigger other workflows, so the image was not built. The workaround is a separate step that calls the image build for the new tag. This is the kind of harness documentation I like best: the incident, the cause and the fix in the same file.

      </aside>

      The list of components is called an SBOM (software bill of materials). It is an inventory of what is in a release, a bit like the ingredients on a package: which libraries, in which versions and under which licenses. When a vulnerability in a popular library comes out, the SBOM shows at once which releases use it, without searching the code, as long as the inventory is complete.

      An SBOM is increasingly an obligation. The Cyber Resilience Act (CRA), the EU regulation on the cybersecurity of products with digital elements, has required reporting of actively exploited vulnerabilities since 11 September 2026, and the main obligations start to apply on 11 December 2027 <a class="ref" href="#source-119">[119]</a>. The requirements include identifying and documenting components, among other things through an SBOM in a commonly used, machine-readable format that covers at least the top-level dependencies <a class="ref" href="#source-120">[120]</a>. In its technical advice from October 2026 ENISA, the EU cybersecurity agency, names CycloneDX and SPDX as the most common formats <a class="ref" href="#source-121">[121]</a>. I have not examined whether Kaleta, as a one-person project, falls under the CRA at all, and this is not legal advice. The SBOM cost me two lines of configuration anyway.

      Provenance, the record of which code a release was built from and how, is described by SLSA, a framework of supply chain security levels, today at version 1.2, which added a source code track next to the build track <a class="ref" href="#source-122">[122]</a>. Image signing is provided by Sigstore, an open infrastructure for signing artifacts, with the Cosign tool <a class="ref" href="#source-123">[123]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      After PR #471 Kaleta images pushed to `main`, on tags and on releases have an SBOM and provenance in `mode=max`. The SBOM is created during the image build by BuildKit, Docker's image build engine, by default with a scanner based on Syft, in the SPDX format, and it is attached to the image as an attestation <a class="ref" href="#source-124">[124]</a>. By default only the last stage of the image build is scanned, and Kaleta's new interface is built in an earlier one, so the SBOM from 28 December does not contain Vue. Such a stage has to be included with a separate setting. On a PR the image is only loaded locally, so there are no attestations there, because local loading does not carry them over <a class="ref" href="#source-47">[47]</a>. I deliberately did not add a Cosign signature. First I have to choose between a key and keyless signing, describe verification for people who host Kaleta themselves, and decide which registry I sign. Without that, nobody would know how to check the signature.

      </aside>

      <aside class="ramka ramka-przyklad">
      <p class="ramka-tytul">Example: a fragment of an SBOM in SPDX format</p>

      This is what an entry for two of Kaleta's libraries looks like. The fragment is shortened, and the version numbers are examples:

      ```json
      {
        "spdxVersion": "SPDX-2.3",
        "name": "kaleta",
        "packages": [
          {
            "name": "nicegui",
            "versionInfo": "3.14.0",
            "licenseDeclared": "MIT",
            "externalRefs": [{
              "referenceCategory": "PACKAGE-MANAGER",
              "referenceType": "purl",
              "referenceLocator": "pkg:pypi/nicegui@3.14.0"
            }]
          },
          {
            "name": "sqlalchemy",
            "versionInfo": "2.1.0",
            "licenseDeclared": "MIT",
            "externalRefs": [{
              "referenceCategory": "PACKAGE-MANAGER",
              "referenceType": "purl",
              "referenceLocator": "pkg:pypi/sqlalchemy@2.1.0"
            }]
          }
        ]
      }
      ```

      `purl` is a standard package address: ecosystem, name and version. Vulnerability scanners use it to match a package with a database of known bugs. You can view the SBOM of a finished image with `docker buildx imagetools inspect <image> --format "{{ json .SBOM.SPDX }}"` <a class="ref" href="#source-124">[124]</a>.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      The version, the changelog, the SBOM and the provenance are created automatically with every release.

      </aside>

      ### 13. Maintenance and updates

      After the release the longest part of a project's life begins. The harness has to react to changes in dependencies, in the models and agent tools, and in the standards themselves.

      Dependencies have the best tools. Dependabot, GitHub's dependency update bot, opens PRs with updates and separately with security updates. By default a new package release waits three days before Dependabot proposes it <a class="ref" href="#source-125">[125]</a>. GitHub justifies this with letting the release stabilise; I also see it as time to detect a malicious version. The delay does not apply to security updates. Since 28 October 2026 Dependabot can also assess, in preview and once enabled, whether a vulnerable function is reachable from my code at all, but only for JavaScript and TypeScript <a class="ref" href="#source-126">[126]</a>. In Go, govulncheck, the official vulnerability scanner, has done this for a long time <a class="ref" href="#source-84">[84]</a>. Outside GitHub, e.g. on Forgejo, the natural choice is Renovate, an open counterpart of Dependabot <a class="ref" href="#source-127">[127]</a>.

      The same goes for CI actions. Since 28 October 2026 GitHub has had a generally available (GA) lockfile, `actions.lock`, with the exact commits of actions, including transitive ones, so a moved tag won't swap the code in the pipeline. The lockfile only guarantees that the locked commits will run. Auto-merging Dependabot PRs will carry a malicious change straight into the lockfile <a class="ref" href="#source-128">[128]</a>.

      Just as important is whom I take these actions from. In my view it is a question of sovereignty: whom the project depends on and who can change the code that runs on my side. Trust in third parties alone won't defend anyone, so vendors have to be chosen wisely. With a trusted vendor, e.g. GitHub's own actions, automatic updates are usually fine. Risky actions, e.g. from little-known authors, I check on every change. And sometimes it is worth writing your own action, because then I have full control over it.

      Models and agent tools are the row that stayed empty in the table in step 7. A new version of a model or an agent can change behaviour just like a new version of a library. The judge's profile in Kaleta provides for calibrating the critic on a set of known cases. The set of cases exists, but at version 0.11.0 there was no calibration report yet, and nothing that runs it automatically when the model changes. Dependencies are guarded, the model not yet, and I suspect it is similar in most projects.

      In episode 197 of Patoarchitekci, Piotr Karwatka talked about testing the harness of Open Mercato, an open source framework for building business applications that he develops with agents, on the small gpt-oss-20b model, on a laptop with 32 GB of RAM. A small model reads the harness literally, and it exposed errors that were invisible with Claude, e.g. a changed syntax of the CLI command for generating migrations <a class="ref" href="#source-129">[129]</a>. When improving the harness itself, discipline from machine learning is useful: one change at a time and a set of tasks hidden from the agent that proposes the fixes. That is how NVIDIA describes the loop in NeMo, its toolkit for building and improving agents, in which errors from recorded runs become tests <a class="ref" href="#source-130">[130]</a>. A paper on RRSI (regularised self-improvement of harnesses) shows what happens without such limits: a harness developed by the agent alone overfits to the training tasks and swells with needless complexity <a class="ref" href="#source-131">[131]</a>.

      Standards change too. In 2026 Spec Kit got the `converge` command and changed the command notation in some integrations <a class="ref" href="#source-13">[13]</a>, and within a few months AGENTS.md moved from OpenAI to a foundation under the Linux Foundation <a class="ref" href="#source-62">[62]</a>. From time to time the contract has to be read afresh, the way you read the changelog of an important dependency.

      Technical debt needs maintenance too. An agent adds code faster than anyone tidies it up, which shows in GitClear's data: less refactoring, more copying <a class="ref" href="#source-26">[26]</a>. In episode 204 Szymon suggests a rhythm: the agent writes “short-sighted” code, without speculating ahead, and roughly every five iterations it gets an instruction to refactor, because by then the requirements are known <a class="ref" href="#source-1">[1]</a>. Dominik Szczepaniak, the programmer whose text on debt in the age of AI I cite in level 1, advises paying small debt off right away and recording architectural debt in an ADR with a repayment plan <a class="ref" href="#source-27">[27]</a>. In Kaleta small things go to `docs/plans/chores.md` (step 3) and decisions to ADRs. The ADR drift from step 2 shows that those need a review every so often as well.

      In its Technology Radar, Thoughtworks describes “production-aware coding agents”: agents with access to observability data from production that help plan changes, assess the effects of deployments and investigate problems. Episode 212 has the opinion that it works great <a class="ref" href="#source-60">[60]</a>. I assume that this holds only when the rest of the harness is in place.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta Dependabot checks Python packages every week (with groups for patches and separately for major versions) as well as GitHub actions, and after PR #471 also the container's base images. The new interface's npm packages have been added too. Prophet, a forecasting library, is deliberately excluded from minor and major bumps. At night, at 4:37 UTC, a dependency audit runs, along with Trivy on files, configuration and secrets. The image scan on a PR only reported at first, and since 13 December ([PR #488](https://github.com/DawidAdamski/kaleta/pull/488)) it has turned red on high and critical vulnerabilities that have a fix.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Update dependencies, CI actions and images automatically, but merge consciously. Take actions from trusted vendors, and check the risky ones on every change. Treat a new version of a model or agent like a new version of a library, and test the harness again.

      </aside>

      ### 14. Open source before you use it

      With an agent it is easy to ship something, so it is also easy to come across a project that was made over a weekend and that nobody maintains. Or a package that does not exist, because the model made it up.

      A study from USENIX Security 2025 tested 16 code-generating models. On average at least 5.2% of the packages suggested by commercial models and 21.7% by open source models did not exist, and the researchers collected 205,474 unique names of made-up packages <a class="ref" href="#source-38">[38]</a>. Attackers register such names and wait for someone to install them. This is called slopsquatting.

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Checklist: a new dependency</p>

      Before the agent adds a dependency, I check:

      ☐ Whether the package exists and is the one that was meant (name, publisher, number of downloads).\
      ☐ Who maintains it and what the release history looks like.\
      ☐ The OpenSSF Scorecard result, which automatically rates branch protection, dangerous workflows, signed releases and an update tool, among other things <a class="ref" href="#source-132">[132]</a>. deps.dev, Google's service on open source dependencies, shows this data in one place <a class="ref" href="#source-133">[133]</a>.\
      ☐ The provenance of releases: SLSA attestations and Sigstore signatures, if there are any.\
      ☐ Known vulnerabilities.\
      ☐ The license, and whether it is compatible with the project's license.

      </aside>

      Part of this can be automated. A package firewall is a filter between the package manager and the public registry that stops known malicious packages before they are installed. GitHub showed such a mechanism for npm at Universe 2026 <a class="ref" href="#source-29">[29]</a>, and on 14 December 2026 it added [Python packages from PyPI](https://blog.github.com/changelog/2026-12-14-package-firewall-now-supports-pypi-packages). Both are in public preview for now, and only for companies on the GitHub Enterprise Cloud plan. Without that plan there is, for example, Datadog's Supply-Chain Firewall, open source for npm and PyPI, which runs locally and, according to its documentation, needs no account <a class="ref" href="#source-134">[134]</a>.

      The same rules apply to things the agent installs on its own: MCP servers, skills, plugins and CI actions. That is also code from strangers, often with broader permissions than an ordinary library.

      The world around open source is getting more and more dangerous. In my view DevSecOps as a single role will end, and what remains will be Sec with the abilities of Dev, Ops and others: security will be the starting point, and the rest will be tools in its hands. How to prepare CI/CD to protect a project from such dependencies I will describe in a separate article.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Key takeaway</p>

      Before you add a dependency, check whether it exists, who maintains it, where it comes from and what license it has. Treat MCP servers, skills, plugins and CI actions the same way.

      </aside>
  - name: "Depth"
    audience: "For a practitioner who builds harnesses and loops for agents and wants to see what it looks like from the inside"
    body: |
      ### The harness from the inside: judge, critic and a signed profile

      Łukasz and Szymon of Patoarchitekci put it briefly in episode 202: “an MD file and skills are not harnesses”. Skills are packaged instructions for an agent. A harness, they say, is explicit configuration that executes actions deterministically and that the agent cannot bypass <a class="ref" href="#source-107">[107]</a>.

      Kaleta's harness is based on a separation of powers described in ADR-39, one of the project's architecture decision records: a measurable critic, a deterministic judge and a profile signed by the owner. The agent that writes the code does not judge itself. The critic looks for problems but does not give a verdict. The judge applies rules set by a human.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-rozdzial-wladzy.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-rozdzial-wladzy.svg" alt="The agent passes the diff to the critic, the critic passes the share of attempts with a problem to the judge, the judge decides according to the profile signed by the owner and records the decision in the log; block returns to the agent" loading="lazy"></a>
      <figcaption>The separation of powers from ADR-39: who writes, who looks for problems and who decides.</figcaption>
      </figure>

      Janusz Marcinkowski of Atos describes the same division of roles for agents that take action on their own. The Doer proposes an action, the Critic questions it and checks the risk, the evidence and the consequences, and the Judge decides how much autonomy to give, based on risk, confidence and impact. This calibration produces five modes, from full autonomy to a stop when the action is vetoed <a class="ref" href="#source-135">[135]</a>. Kaleta has a similar scale: four autonomy modes from A to D in the judge's profile, described below. How to combine this division of roles with a plan review I describe in [the article on the Elephant-Goldfish method, in which agents with a fresh context review the plan](/en/blog/elephant-goldfish-reviewing-ai-plans/).

      The judge is a `Stop` hook, a script that runs at the moment the agent wants to finish its work. It is active only when a plan is armed, that is, recorded as active by the `/implement-plan` command. It runs `gate.py`, which collects evidence:

      - whether the acceptance criteria from the plan pass;
      - whether `verify.sh`, the script that runs all the gates, passes, with e2e tests if views have changed;
      - whether there is “green-washing” in the diff, meaning skipped tests, loosened assertions or new exceptions in import-linter, the tool that guards import boundaries;
      - whether the agent has changed protected files or pasted a secret (five patterns, from AWS keys to Slack tokens);
      - whether there is a fresh run of an independent critic.

      If something is missing, the judge returns a “block” decision with a reason, and the agent keeps working. After six attempts (the default value) the run ends with the result “exhausted”. When the judge itself cannot run, the run ends as “escalated” instead of letting the session through without an assessment. The command that arms the gate tells the agent: “You cannot talk your way past it” <a class="ref" href="#source-42">[42]</a>.

      Databricks, a data and AI platform company, checked how much further attempts give. The agent gets up to five tries, and the only signal is the failure and the number of checks passed. On Databricks Bench V2 the models converge to 95–97% at the fifth attempt <a class="ref" href="#source-136">[136]</a>.

      The critic gets narrow questions from the file `docs/harness/critic-questions.toml`: whether the change stays in scope, whether services have tests, whether there is a regression test, whether logic has leaked into the views, whether household isolation is preserved. Every answer requires evidence in the form of `file:line` in the diff. The `review_gate.sh` script runs the critic several times, optionally once on a model from another family, and returns the share of attempts that found a problem. The judge makes the decision by comparing that share with the threshold in the profile.

      The critic should work in a fresh session, without the history of the conversation in which the code was written, and it is worth doing one of the runs on a model from another family. Models that act as judges prefer their own answers. In a study from the NeurIPS 2024 conference GPT-3.5 Turbo, GPT-4 and Llama 2 rated their own summaries higher than others', although people considered them equally good, and the better a model recognised its own text, the more strongly it favoured it <a class="ref" href="#source-137">[137]</a>. The study was about summaries, not code, but in my view the mechanism is the same. Many checks, on the other hand, don't need a large model such as Claude Fable or Opus, some of Anthropic's most expensive models, or any model at all. In Kaleta the acceptance criteria, green-washing in the diff, protected files and secrets are checked by the judge's deterministic script. A model is needed where the sense of a change has to be assessed. In my view, for the critic's narrow questions a smaller model is often enough, and the large one is kept for things that can't be written down as rules.

      The owner signs the profile, `docs/harness/profile.toml`. It contains risk classes by path, the critic's thresholds and the autonomy mode for each class. Low risk gets mode A: the change can be merged with just an audit. Medium gets B: I merge after reading the note with the decisions. High gets C: my approval is needed, plus a sample of the critic from another model family. D is not assigned to a class; it is a stop when a veto fires. The thresholds are not calibrated yet, so for now no change gets mode A: low risk drops to B, and high risk still gets C. The first, incomplete calibration reports do not change that.

      The harness also has its own limits written down:

      - The edit hook won't catch a change made with `sed -i` or `cat >` in the shell. The list of protected files describes this, which is why the same list also works as a veto in the judge, at the level of the whole diff.
      - Changes to the harness itself require maintainer mode, switched on by an environment variable in the process that started Claude Code, Anthropic's coding agent. The agent cannot change it from the shell.
      - The documentation of the agent's working mode has a section on what the gate does not protect against: criteria written in prose instead of commands, a forged critic result and semantic drift <a class="ref" href="#source-112">[112]</a>.

      The Claude Code team describes similar rules on its side, and about 90% of that team's code is written and reviewed by Claude. `REVIEW.md` is read from the base branch, not from the PR, so a change cannot modify the checks that assess it. A new gate starts in observe mode before it begins to block, and after three failed rounds of repair the case goes to a human <a class="ref" href="#source-138">[138]</a>. Observe mode suits Kaleta, where the critic's thresholds are not calibrated yet. StrongDM, an access management company, went further and often keeps its test scenarios outside the repository, because agents were cheating narrow tests by returning `true` <a class="ref" href="#source-139">[139]</a>.

      ### What to measure

      Every decision of the judge goes into the log `docs/harness/runs/<plan_id>.jsonl`. The log is append-only, and the records are linked in a hash chain: each has a number, the hash of the previous record and its own SHA-256 hash. The script `gate_log.py verify` shows where the chain broke. The gate record also stores the hash of the diff, the plan and the checklist, and a copy of the profile, so CI can replay the judge's decision and check whether it would come out the same.

      `gate_log.py report` computes for each plan the result of the last gate, the autonomy mode, the number of attempts and the cost of the critic, and in total the distribution of results, the median number of attempts and the cost of the critic per completed plan. At version 0.11.0 there was one file in the log, with 32 records. Two critic reviews cost less than USD 0.50 each. The measuring tool was there, but not yet the data to draw conclusions from.

      Some data could be extracted from git history. The median time from saving a plan to archiving it after the merge is one day, and more than half of the plans go through within 24 hours. The statuses of active plans, on the other hand, lied: on the day 0.11.0 was released, 23 of 29 had the status “in-progress”, and 27 of 29 had not been touched by anyone for at least two weeks. They looked abandoned, but 21 of the 23 “in-progress” plans had already been delivered. The automation archives only plans from `plan/…` branches, and these came in from `fix/…`, `feat/…` and similar branches, so nobody changed their status.

      What I think is worth measuring in every project with agents, with the unit in which it is worth counting:

      | Measure | Unit | How to count |
      |---|---|---|
      | Runs without human intervention | % of runs | runs that passed the gate without my help, divided by all runs in a month |
      | Attempts to complete a plan | number of attempts, median | from the judge's log, for completed plans |
      | Time from plan to merge | days, median | from the commit with the plan to archiving the plan after the merge |
      | Abandoned plans | number and % of plans per month | plans without a commit for two weeks and without a merged PR, each with a name and a reason |
      | Cost of a completed plan | USD and tokens per plan, median | from the vendor's bill (the whole plan) and from the critic's log (the critique alone) |
      | Rejected agent PRs | % of PRs per month | with a category of reason: scope, tests, architecture, security |

      Arjun Iyer, the head of Signadot, a test environment company, suggests measuring verification itself too: the time to a signal, the share of bugs detected only after the merge, and the number of changes that can be verified at once <a class="ref" href="#source-139">[139]</a>.

      Without these numbers it is hard to answer the question from level 1, whether AI speeds the team up or only gives that impression.

      ### The cost of the loop

      Tokens are getting cheaper, but the bill is growing. On OpenRouter, a service that gives access to many models through one API, the average price of a token fell by 84% from January to November 2026, and total spending still rose <a class="ref" href="#source-161">[161]</a>. Episode 212 talks about how the cost is starting to hurt, and how growing parallel use and chains of model calls will push the bill up. The most expensive model has also stopped being the default choice: cheaper models are in use, and routers that match the model to the task <a class="ref" href="#source-60">[60]</a>. At Universe 2026 GitHub showed a classifier that picks the cheapest strategy for handling a prompt on its own. Łukasz and Szymon commented that out of laziness we choose Opus, one of Anthropic's most expensive models, anyway, and concluded that this decision has to move away from the developer <a class="ref" href="#source-29">[29]</a>.

      The second cost is time. The “write, check, fix” loop is as fast as its slowest gate. In episode 210 the hosts note that feedback time is a matter of developer experience, not a feature of the architecture, and that a slow build starts to hurt when each of ten programmers has five agents <a class="ref" href="#source-30">[30]</a>. That is why in Kaleta the fast test layer runs on push and on the PR, and the slow one only on `main` and at night.

      The third cost is the critic itself. Several attempts per plan, sometimes on a second model, are real money at scale. With one project and a few plans a week it is pennies. With a team and nightly loops you have to count it, and the gate log is a good place to start.

      Hard numbers come from the FrontierHarness Eval v1.1 benchmark by the companies Runta and Baseten: 22 harness configurations, 5 open-weight models (with publicly available weights) and 27,280 runs. The cost of a task was decided mainly by the model, but the same model cost up to 5× more depending on the harness. Failed runs took 52.7% of the spending, timeouts 11.8%, and successful ones only 35.5%. Of the four features tested, only the number of agent steps correlated significantly with the cost of a successful task <a class="ref" href="#source-140">[140]</a>. Łukasz gave numbers from practice in episode 202 of Patoarchitekci, for paying per token rather than for a subscription: DevOps in normal work on Opus-class models is about USD 200–300 per person, and developers during a migration of old .NET about USD 500–600 <a class="ref" href="#source-107">[107]</a>. Episode 202 does not say for what period. In episode 204 Łukasz gives similar amounts, this time per month: USD 150–300 for a DevOps engineer, and for a developer it “starts at 300” <a class="ref" href="#source-1">[1]</a>. I treat this as an order of magnitude.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-koszt-petli.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-koszt-petli.svg" alt="Two charts: FrontierHarness Eval, spending 52.7% on failed runs, 11.8% on timeouts, 35.5% on successful ones, the same model up to 5 times more expensive depending on the harness; episode 202, tokens per person: DevOps USD 200–300, developers during a .NET migration USD 500–600, period not given" loading="lazy"></a>
      <figcaption>More than half of the spending in the benchmark went on runs that failed. That is why it is worth measuring the number of steps and attempts from the start.</figcaption>
      </figure>

      ### Who signs the code

      The code is signed by whoever merges it. In episode 210 a listener asks: management orders us to use agents, so is the programmer still 100% responsible for the code? The answer in the episode is short: that is exactly what they pay you for <a class="ref" href="#source-30">[30]</a>.

      In episode 202, “Kto się podpisze pod kodem od AI?” (who will sign off on code from AI?), the answer is similar: to the outside the company is responsible, and inside it whoever delivered the task and made the commit <a class="ref" href="#source-107">[107]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      In Kaleta a human always does the merge. The judge's profile has `allow_auto_merge = false`, and changes to the harness require maintainer mode.

      </aside>

      ### Security of the agent itself

      An agent in CI is a program with permissions that reads data from strangers. OWASP, a foundation that works on application security, has two lists for this. The Top 10 for LLM applications in its 2026 edition still starts with prompt injection, injecting commands into content the model reads <a class="ref" href="#source-141">[141]</a>. Excessive agency, an agent with more permissions than it needs, moved from sixth place in the 2025 edition <a class="ref" href="#source-142">[142]</a> to third, as LLM03 <a class="ref" href="#source-141">[141]</a>. The Top 10 for agentic applications for 2026 starts with agent goal hijacking, tool misuse, and abuse of identity and privileges <a class="ref" href="#source-143">[143]</a>.

      Vendors are starting to close this off in default settings. On 28 October 2026 GitHub released Agentic Workflows as GA, a production version: the agent starts with read access only, in a sandboxed container, and changes are applied by a separate job with its own write token. Spending is limited by default to 1000 AIC (GitHub's billing units), which is USD 10, per run and 5000 AIC per day. The protection does not cover direct write permissions, however, or custom jobs added by the author <a class="ref" href="#source-144">[144]</a>. Training the model alone won't solve it. In a report on unintended actions of its models Anthropic wrote: “alignment training is not yet sufficient or fully robust on its own…”. In response it restricted internet access for its internal agents and monitors much more of what they do <a class="ref" href="#source-145">[145]</a>.

      In December 2025 Aikido, a code security company, described the PromptPwnd pattern: untrusted content, such as an issue title, a PR description or a commit message, ends up in the prompt of an agent in GitHub Actions that holds a privileged token. A confirmed case concerned a workflow in the Gemini CLI repository, and Google patched it within four days <a class="ref" href="#source-146">[146]</a>. The GitInject paper tested 11 such scenarios on five workflows and with four AI providers <a class="ref" href="#source-147">[147]</a>. The attack on Nx, a popular build tool for JavaScript projects, in August 2025 is a different mechanism from the same family: a PR title went unsanitised into a shell script in a workflow with a write token, and the malicious version of the package then tried to use local AI tools to look for secrets on victims' computers <a class="ref" href="#source-148">[148]</a>. I wrote more about agent permissions in [“Before you give an AI agent access”](/en/blog/before-you-give-an-ai-agent-access/).

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">From Kaleta</p>

      A review of Kaleta from this angle found three things. All are already fixed in PR #469 <a class="ref" href="#source-118">[118]</a>.

      The first concerned the AI reviewer in CI. It had more permissions than it needed, including write access to issues, and the token was in `.git/config`, which the model could read with the `Read` tool. The standard fix is `persist-credentials: false` in the checkout step. It turned out that this is not enough, because the review action itself writes its token into the repository address <a class="ref" href="#source-149">[149]</a>. So I had to choose which token ends up there. I chose the job token, limited by the `permissions` block and valid only until the end of the job. I removed the unnecessary permissions.

      The second: the plan identifier, calculated from the PR's branch name, went through `${{ }}` straight into a shell script in the second step of the workflow that archives plans. The branch name itself already went through an environment variable, but branch names in git can contain `$()` and backticks, and the identifier inherited them. The risk was small, because I would first have had to merge the PR myself, but it is the same pattern that GitHub's documentation warns about <a class="ref" href="#source-150">[150]</a>. Now the identifier also goes through a quoted environment variable and has to match a regular expression. The agent also looked through the remaining eight workflows, and nowhere else did user data end up in scripts.

      The third is the missing secret scan, described in step 11.

      A new hook with actionlint, a linter for GitHub Actions workflow files <a class="ref" href="#source-151">[151]</a>, immediately found an old bug in the workflow that builds the image, in a place the change did not touch at all, so it paid for itself on its first run.

      One risk stays, consciously. The content of a PR can try to manipulate the model that reviews it. That is why the AI review in Kaleta is only advisory, and I decide on the merge. The reviewer is switched off in the repository settings for now, and before I switch it on I still have to give it a tool for commenting on PRs.

      </aside>

      ### Where this is going: code factories and code that renews itself

      In a conversation someone described to me a workflow like this on Kubernetes. Every day new papers are fetched from arXiv and checked against the codebase. If one fits, an agent investigates whether the change would help. Then it implements the change, releases it as a canary deployment, first to a small share of the traffic, and after a soak period moves it to production automatically. It is the same idea as code that renews itself: the system finds an improvement, checks it and deploys it. I don't have a public source for this particular deployment, so treat it as an account of a conversation.

      Addy Osmani, now on the Claude Code team at Anthropic and for many years before that at Google, defines a software factory as many parallel loops with agents, fed by a work queue and drained through a review gate into production. People watch over the whole. Anthropic says that in May 2026 it merged about 2,500 changes a day on average, and in September more than 30,000 <a class="ref" href="#source-139">[139]</a>. According to GitHub, in September more than 40% of PRs started from an agent's draft, compared with 17% in March <a class="ref" href="#source-152">[152]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-fabryka.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-fabryka.svg" alt="Code factory: a work queue feeds four parallel write, check, fix loops that go through one review gate to production; people hold the specifications and the gates" loading="lazy"></a>
      <figcaption>A code factory as Osmani describes it: there can be many loops, but there is one gate.</figcaption>
      </figure>

      The building blocks of the loop from that conversation, from paper to deployment, are described publicly:

      - **A research radar and a pipeline from issue to code.** Maintainerd is a set of Claude Code plugins for maintainers with a radar of arXiv papers and a pipeline from an issue through a plan to the implementation. A human approves the plan, every PR goes through a review agent and through the author, and the harness does not let the pipeline do the merge <a class="ref" href="#source-153">[153]</a>.
      - **From paper to code.** researchswarm takes papers and a goal, and returns summaries, a plan, code and a review. Between stages it requires the user's consent. It is a small project, more of a demonstration <a class="ref" href="#source-154">[154]</a>.
      - **An agent that patches code itself.** CodeMender from Google DeepMind prepared 72 security fixes accepted in open source projects. People reviewed each one before it was sent <a class="ref" href="#source-155">[155]</a>. Systems from the AIxCC competition, organised by the US agency DARPA, found and patched vulnerabilities autonomously, in about 45 minutes per patch on average <a class="ref" href="#source-156">[156]</a>.
      - **The factory from the maintenance side.** With its AutoClean system Uber removed more than 16,000 old feature flags and more than a million lines of code. The test fixer can edit only test files, so it won't “fix” a test by changing behaviour. Separate CodeCourt reviewers check, among other things, that nothing was added, that semantics are preserved and that the intent has not drifted, and the team that owns the code decides on removing a flag <a class="ref" href="#source-157">[157]</a>.
      - **The last gate.** Argo Rollouts and Flagger, tools for gradual deployments in Kubernetes, abort a canary deployment when metrics cross a threshold and return the traffic to the old version without human involvement <a class="ref" href="#source-158">[158]</a> <a class="ref" href="#source-159">[159]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-petla-odnawiania.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/ai-sdlc-from-idea-to-maintenance/ai-sdlc-petla-odnawiania.svg" alt="Loop from an arXiv paper through matching to the code, research, plan and implementation, review, canary to production, with a rollback on bad metrics; below it bars for the projects Maintainerd, researchswarm, CodeMender, AIxCC, Uber AutoClean, Argo Rollouts and Flagger, with red dots where a human decides" loading="lazy"></a>
      <figcaption>The loop from the conversation broken down into stages. Each public project covers only a piece of it, and almost every one has a human somewhere.</figcaption>
      </figure>

      None of the public examples does the full loop from paper to production without a human. The less human there is in the loop, the more the contract and the harness have to do, and a canary with hard metrics becomes the last gate. In the AIDev dataset, the database of agent PRs from GitHub, almost half of the agents' fixes are rejected <a class="ref" href="#source-98">[98]</a>, so many gates are needed. The gate log in Kaleta already has a “canary” record type.

      ### Traps

      The traps collect threads from the second part of the text: the contract and subagents (step 4), SDD and Spec Kit (step 3), the mockup (step 8) and signing an image with Cosign (step 12).

      - **Specification theatre.** Criteria nobody carries out. In the first attempt at Kaleta's new look the plans had fifteen manual comparisons with the mockup, and none was done. A criterion without a command that checks it I turn into a script, like `restyle_fidelity.py` from step 8, or cross out.
      - **Six files for one bug.** A full SDD process for a one-line fix, as in the title of episode 205 of Patoarchitekci. I match the process to the size of the change. In Kaleta a small thing is one line in `docs/plans/chores.md`, not a plan; at version 0.11.0 that box had 111 items.
      - **Review for show.** “Approve”, because the tests are green and the agent wrote that everything works. Whoever approves everything stops reading over time, as the research on automation bias from level 1 and step 9 describes. In Kaleta the AI reviewer's checklist says to request changes when the PR description lacks the result of the acceptance criteria (the reviewer itself is waiting to be switched on), and I match human attention to the risk.
      - **An agent that masks missing requirements.** Instead of agreements we get quick code for agreements that never happened. Łukasz and Szymon put it this way: the agent will help us go on not having requirements <a class="ref" href="#source-29">[29]</a>. The `clarify` command in Spec Kit asks only about gaps the agent notices itself, so the question “who is this for” has to come up while the documents are being written.
      - **A decision recorded only in prose.** It drifts away from the code silently. In Kaleta ADR-3 had an outdated status. Import-linter guards the boundaries from ADR-32, so breaking them in Python breaks CI at once, but the tool won't notice a change in the decision itself. So I record the most important decisions in a way that lets a tool check them.
      - **A rule that outlived its reason.** The contract ages like any document and has to be read afresh. In Kaleta a rule talked about a list of import-linter exceptions that no longer existed, and the table of subagents had 10 entries with 12 in the repository. The agent reads the contract at the start of every session, so it takes every outdated rule as binding.
      - **Status as a measure.** “In-progress” on a plan untouched for a month says nothing. In Kaleta at version 0.11.0 most active plans had this status although almost all of them had already been delivered (the numbers are in “What to measure”). So the status has to be compared with the merge history.
      - **The empty row “model update”.** Dependencies are guarded, the model and the agent tools usually aren't. A new model version can change behaviour like a new version of a library: with a small model Piotr Karwatka, the creator of the Open Mercato framework, found errors in the harness that were not visible with Claude <a class="ref" href="#source-129">[129]</a>. In Kaleta the set of cases for calibrating the critic exists and so do the first, incomplete reports, but a full calibration is missing, and so is the automation to run it on a model change.
      - **A signature nobody verifies.** Without verification instructions it is decoration. Before I sign Kaleta's images with Cosign, I have to choose between a key and keyless signing and describe verification for people who host the application themselves. A signature nobody knows how to check gives only a feeling of security.

      ### What I fixed in Kaleta while writing this text

      I held Kaleta up against the “new repository” checklist from step 0 and the documents from steps 1 to 4. I made the main fixes in three PRs, and agents worked on them in the same cycle I describe: plan, branch, PR, gates, my merge.

      | Area | Before | After |
      |---|---|---|
      | Secret scan | only the agent's gate and Trivy at night, after the push | gitleaks on commit and across the whole history in CI (does not block the merge yet) |
      | AI reviewer in CI | excess permissions, a token readable by the model | a job token with minimal permissions |
      | Plan archiving workflow | a plan identifier from the branch name pasted into a shell script | an environment variable and validation |
      | Workflows | no linter | actionlint as a hook |
      | Contract for the agent | a dead rule, 10 of 12 subagents, separate rules for Cursor, no pointers to the PRD, privacy and security | one contract, a full table, pointers to the layers with information on when to read them |
      | ADRs | one superseded without a mark, two implemented with the status “proposed” | corrected statuses, links in both directions, a question about ADRs in the review checklist |
      | Business layer | PRD and MVP from March, the MVP with an outdated database | the MVP marked as historical, the PRD describes today's product |
      | Container image | no SBOM, no scan, the base image outside Dependabot | SBOM (without the new interface yet) and provenance, a Trivy scan on the PR, Dependabot for images |

      Sources: PR #469 <a class="ref" href="#source-118">[118]</a>, PR #471 <a class="ref" href="#source-47">[47]</a> and PR #473 with the checklist item <a class="ref" href="#source-56">[56]</a>.

      Left for later:

      - Image signing (Cosign): first a decision about the key, and verification instructions for people who host Kaleta themselves.
      - A section for risks and non-functional requirements in the plan template, which will move security from the review to planning.
      - Required checks: only lint and the tests on PostgreSQL stop a merge today. The secret scan, CodeQL and the image scan turn red but do not block it, and the dependency audit runs only at night. This is not yet the rule from step 0.
      - The AI reviewer: first the commenting tool, then switching it on.
      - Calibration of the critic on a model change: the set of cases and the first reports exist, a full calibration and the automation are missing (step 13).
      - Archiving plans that came in from a branch other than `plan/…`: today the automation does not see them.
      - A smoke test of the image in CI, missing in the table in step 7.
      - Pinning actions to commits: I will move to the `actions.lock` lockfile from step 13. Dependabot can keep updating actions from trusted vendors, and I will review changes in the risky ones by hand.

      And this I judged not worth the trouble in a one-person project: full e2e tests in CI on every PR (the local `verify.sh` and the agent's gate cover it) and a dynamic scan in CI (it needs a running instance and will come back with the hosted version).

      The documents the agent reads most often age fastest, because every change in the project concerns them. That is why I review the contract like code, on every larger change. And I don't tick off a standard security fix such as `persist-credentials: false` blindly. I check it in the context of the specific workflow, because the line in the file alone does not say whether the gap is closed.
footer: |
  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my work on Kaleta, my “AI Agents” talk and episodes of the Patoarchitekci podcast. Claude, an AI, helped me with research, the review of Kaleta, checking sources, editing and graphics, and translated the text from the <a href="/blog/ai-sdlc-od-pomyslu-do-utrzymania/">Polish original</a>. Quotes from Polish sources, including the podcast, are translated too. Agents made the fixes in Kaleta following my prompts, in the project's normal cycle, and I did the merges myself. The examples and conclusions are mine, and claims that don't come from my work have sources in the list below. Versions of tools and standards are as of the publication date.</p>

  ## Sources

  1. <span id="source-1"></span>Patoarchitekci, [“Good enough” definiujesz ty, nie agent. SDLC z AI, episode 204](https://www.youtube.com/watch?v=ufcWXc-m65U), 2 October 2026.
  2. <span id="source-2"></span>Andrej Karpathy, [post on X about “vibe coding”](https://x.com/karpathy/status/1886192184808149383), 2 February 2025 (date from the post identifier, UTC).
  3. <span id="source-3"></span>Simon Willison, [Not all AI-assisted programming is vibe coding (but vibe coding rocks)](https://simonwillison.net/2025/Mar/19/vibe-coding/), 19 March 2025.
  4. <span id="source-4"></span>Cory Doctorow, [Tiktok's enshittification](https://pluralistic.net/2023/01/21/potemkin-ai/), Pluralistic, 21 January 2023. First use of the word: [How monopoly enshittified Amazon](https://pluralistic.net/2022/11/28/enshittification/), 28 November 2022. Book: *Enshittification: Why Everything Suddenly Got Worse and What to Do About It*, MCD/Farrar, Straus and Giroux, 7 October 2025.
  5. <span id="source-5"></span>Cory Doctorow, [Code is a liability (not an asset)](https://pluralistic.net/2026/01/06/1000x-liability/), Pluralistic, 6 January 2026.
  6. <span id="source-6"></span>American Dialect Society, [2023 Word of the Year Is “Enshittification”](https://www.americandialect.org/2023-word-of-the-year-is-enshittification), 5 January 2024.
  7. <span id="source-7"></span>Macquarie Dictionary, [Word of the Year 2024](https://www.macquariedictionary.com.au/word-of-the-year-2024/), n.d., as of 9 December 2026.
  8. <span id="source-8"></span>Wikipedia, [Gównowacenie](https://pl.wikipedia.org/wiki/G%C3%B3wnowacenie), as of 9 November 2026 (Polish translation of the book: Wydawnictwo Otwarte, August 2026).
  9. <span id="source-9"></span>Simon Willison, [Vibe engineering](https://simonwillison.net/2025/Oct/7/vibe-engineering/), 7 October 2025.
  10. <span id="source-10"></span>Kent Beck, [Augmented Coding: Beyond the Vibes](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes), 25 June 2025.
  11. <span id="source-11"></span>Anna Gutowska / IBM, [What is spec-driven development?](https://www.ibm.com/think/topics/spec-driven-development), 19 May 2026.
  12. <span id="source-12"></span>Deepak Babu Piskala / arXiv, [Spec-Driven Development: From Code to Contract in the Age of AI Coding Assistants](https://arxiv.org/html/2602.00180v1), 30 January 2026 (technical report, not peer reviewed).
  13. <span id="source-13"></span>GitHub, [github/spec-kit (README)](https://github.com/github/spec-kit), latest release v1.5.1 of 15 December 2026 (gh release list), the `converge` command since v0.11.2 of 18 June 2026; repository created 21 August 2025, 157,376 stars per the GitHub API on 28 December 2026.
  14. <span id="source-14"></span>Microsoft Learn, [Wprowadzenie do Spec-Driven Development i GitHub Spec Kit](https://learn.microsoft.com/pl-pl/training/modules/spec-driven-development-github-spec-kit-greenfield-intro/), updated 29 October 2026.
  15. <span id="source-15"></span>Kiro, [Specs (documentation)](https://kiro.dev/docs/specs/), updated 15 November 2026.
  16. <span id="source-16"></span>Matīss Treinis and SpecDD contributors, [SpecDD: Spec-Driven Development framework](https://specdd.ai/), no date, read 10 December 2026.
  17. <span id="source-17"></span>Catherine Weeks (Engineering Director, Red Hat AI) / InfoQ, [AI First, Quality Always: Agentic SDLC Adoption Case Study](https://www.infoq.com/presentations/red-hat-agentic-ai-sdlc/), 1 December 2026 (recording from QCon AI Boston, session on 2 June 2026 per the [conference programme](https://boston.qcon.ai/presentation/boston2026/ai-first-quality-always-agentic-sdlc-adoption-case-study)).
  18. <span id="source-18"></span>Arjun Iyer / The New Stack, [AWS Emulator proves agents need a verification loop. Realism is the hard part.](https://thenewstack.io/aws-emulator-verification-loops/), 14 November 2026 (text sponsored by Signadot). The original account of rebuilding Alf: Swami Sivasubramanian, [post on All Things Distributed](https://www.allthingsdistributed.com/2026/11/aws-emulator-and-the-engineers-job-when-agents-write-the-code.html), 11 November 2026.
  19. <span id="source-19"></span>Patoarchitekci, [“Architektura na żywo: Szymon mówi full agentic, Łukasz mówi nie dopytałeś”, episode 211](https://www.youtube.com/watch?v=Sw3DwWw8bw0), 20 November 2026.
  20. <span id="source-20"></span>Patoarchitekci, [“Od nauki Rusta do Apache Foundation w 2 lata: Piotr Gankiewicz”, episode 213](https://www.youtube.com/watch?v=qNvRMyijUmw), 4 December 2026.
  21. <span id="source-21"></span>GitHub, [spec-kit: templates/commands/clarify.md](https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md), as of 9 December 2026.
  22. <span id="source-22"></span>METR, [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 10 July 2025 (paper: [arXiv 2507.09089](https://arxiv.org/abs/2507.09089)).
  23. <span id="source-23"></span>METR, [We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/) (the “uplift update” post), 24 February 2026.
  24. <span id="source-24"></span>Google Cloud / DORA, [Announcing the 2024 DORA report](https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report), 23 October 2024 (report: [PDF](https://services.google.com/fh/files/misc/2024_final_dora_report.pdf), pp. 39–40).
  25. <span id="source-25"></span>Google Cloud / DORA, [Announcing the 2025 DORA Report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), 23 September 2025 (report “State of AI-assisted Software Development”: [PDF](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)).
  26. <span id="source-26"></span>GitClear, [The AI Code Quality Maintainability Gap](https://www.gitclear.com/the_ai_code_quality_maintainability_gap), June 2026 (figures from the report page).
  27. <span id="source-27"></span>Dominik Szczepaniak, [Dług technologiczny w dobie AI](https://devszczepaniak.pl/dlug-technlogiczny-w-dobie-ai/), 8 June 2026.
  28. <span id="source-28"></span>Birgitta Böckeler / martinfowler.com, [Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html), 15 October 2025.
  29. <span id="source-29"></span>Patoarchitekci, [“GitHub Universe 2026”, episode 209](https://www.youtube.com/watch?v=vKwX7ne7Hyw), 6 November 2026.
  30. <span id="source-30"></span>Patoarchitekci, [“Q&A o AI z Oskarem (i nie tylko)”, episode 210](https://www.youtube.com/watch?v=MCH4rZ8oZnI), 13 November 2026.
  31. <span id="source-31"></span>Anthropic, [Working with AI](https://www.anthropic.com/research/working-with-ai), 23 November 2026.
  32. <span id="source-32"></span>Raja Parasuraman, Dietrich H. Manzey, [Complacency and Bias in Human Use of Automation: An Attentional Integration](https://doi.org/10.1177/0018720810376055), Human Factors 52(3), 2010, pp. 381–410.
  33. <span id="source-33"></span>Kate Goddard, Abdul Roudsari, Jeremy C. Wyatt, [Automation bias: a systematic review of frequency, effect mediators, and mitigators](https://pmc.ncbi.nlm.nih.gov/articles/PMC3240751/), JAMIA 19(1), 2012, pp. 121–127.
  34. <span id="source-34"></span>Sue Sendelbach, Marjorie Funk, [Alarm Fatigue: A Patient Safety Concern](https://doi.org/10.4037/NCI.0b013e3182a903f9), AACN Advanced Critical Care 24(4), 2013, pp. 378–386.
  35. <span id="source-35"></span>Julie Bedard, Matthew Kropp, Megan Hsu, Olivia T. Karaman, Jason Hawes, Gabriella Rosen Kellerman / Harvard Business Review, [When Using AI Leads to “Brain Fry”](https://hbr.org/2026/03/when-using-ai-leads-to-brain-fry), 5 March 2026. Summary: [BCG](https://www.bcg.com/news/5march2026-when-using-ai-leads-brain-fry).
  36. <span id="source-36"></span>Laura Counts / UC Berkeley Haas, [AI promised to free up workers' time. UC Berkeley Haas researchers found the opposite.](https://www.universityofcalifornia.edu/news/ai-promised-free-workers-time-uc-berkeley-haas-researchers-found-opposite), 26 February 2026. Study: Xingqi Maggie Ye, Aruna Ranganathan, [AI Doesn't Reduce Work, It Intensifies It](https://hbr.org/2026/02/ai-doesnt-reduce-work-it-intensifies-it), Harvard Business Review, February 2026.
  37. <span id="source-37"></span>Bushra A. Alahmadi, Louise Axon, Ivan Martinovic, [99% False Positives: A Qualitative Study of SOC Analysts' Perspectives on Security Alarms](https://www.usenix.org/conference/usenixsecurity22/presentation/alahmadi), USENIX Security 2022, pp. 2783–2800.
  38. <span id="source-38"></span>Spracklen et al., [We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs](https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen), USENIX Security 2025 (August 2025; [arXiv 2406.10279](https://arxiv.org/abs/2406.10279v3)).
  39. <span id="source-39"></span>Kaleta, [repository on GitHub](https://github.com/DawidAdamski/kaleta), tag v0.11.0, as of 9 December 2026, AGPL-3.0 license (ADR-33).
  40. <span id="source-40"></span>Anthropic, [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices), as of 9 December 2026.
  41. <span id="source-41"></span>CNCF TAG Developer Experience, [Choosing a vendor-neutral AI coding harness](https://www.cncf.io/blog/2026/12/07/choosing-a-vendor-neutral-ai-coding-harness/), 7 December 2026.
  42. <span id="source-42"></span>Kaleta, [AGENTS.md](https://github.com/DawidAdamski/kaleta/blob/v0.12.0/AGENTS.md) and [the /implement-plan command](https://github.com/DawidAdamski/kaleta/blob/v0.12.0/.claude/commands/implement-plan.md), tag v0.12.0 of 16 December 2026.
  43. <span id="source-43"></span>Eric Evans / Addison-Wesley (Pearson), [Domain-Driven Design: Tackling Complexity in the Heart of Software](https://www.informit.com/store/domain-driven-design-9780321125217), 20 August 2003 (copyright 2004).
  44. <span id="source-44"></span>Martin Fowler, [BoundedContext](https://martinfowler.com/bliki/BoundedContext.html), 15 January 2014.
  45. <span id="source-45"></span>Dan North, [Introducing BDD](https://dannorth.net/blog/introducing-bdd/), 20 September 2006 (originally in “Better Software”, March 2006).
  46. <span id="source-46"></span>Kaleta, [docs/bdd.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/bdd.md), tag v0.11.0, as of 9 December 2026; also `.ai/prd.md` and `.ai/mvp.md`.
  47. <span id="source-47"></span>Kaleta, [PR #471: docs+ci: v0.11.0 review clean-up: agent contract, ADR status, product docs, image SBOM/provenance](https://github.com/DawidAdamski/kaleta/pull/471), 9 December 2026.
  48. <span id="source-48"></span>The Open Group, [TOGAF Standard: ADM, Introduction](https://pubs.opengroup.org/togaf-standard/adm/chap01.html), 10th Edition (read from a 2024 web.archive.org copy, because pubs.opengroup.org now requires a login).
  49. <span id="source-49"></span>The Open Group, [TOGAF Standard: Introduction, Definitions](https://pubs.opengroup.org/togaf-standard/introduction/chap04.html), 10th Edition (web.archive.org copy, 2024), def. 4.72 Solution Architecture.
  50. <span id="source-50"></span>ISO/IEC (IEC store), [ISO/IEC 25010:2023 Systems and software engineering: SQuaRE: Product quality model](https://webstore.iec.ch/en/publication/90024), ed. 2, 15 November 2023.
  51. <span id="source-51"></span>Gernot Starke / arc42 (INNOQ), [ISO 25010 in the arc42 Quality Model](https://quality.arc42.org/standards/iso-25010), n.d., as of 9 December 2026
  52. <span id="source-52"></span>Microsoft, [Microsoft Security Development Lifecycle: Practices](https://www.microsoft.com/en-us/securityengineering/sdl/practices), n.d., as of 10 December 2026.
  53. <span id="source-53"></span>Kamil Jarosiński / Sekurak.Academy, [Praktyczne wprowadzenie do modelowania zagrożeń](https://www.youtube.com/watch?v=uuM2jHpElQ0), 19 January 2026.
  54. <span id="source-54"></span>Michael Nygard / Cognitect, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), 15 November 2011.
  55. <span id="source-55"></span>ADR GitHub org, [MADR](https://adr.github.io/madr/) and [adr/madr releases](https://github.com/adr/madr/releases), MADR 4.0.0 of 17 September 2024 (still the latest on 9 December 2026).
  56. <span id="source-56"></span>Kaleta, [commit f800dcf: docs(checklist): ask whether a change alters an existing ADR](https://github.com/DawidAdamski/kaleta/commit/f800dcfcc7a0a42f677bec1be6178ca60301eb35), PR #473, 9 December 2026.
  57. <span id="source-57"></span>Kent Beck / Addison-Wesley (Pearson), [Test Driven Development: By Example](https://www.informit.com/store/test-driven-development-by-example-9780321146533), 8 November 2002 (copyright 2003).
  58. <span id="source-58"></span>Kaleta, [docs/plans/README.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/plans/README.md), tag v0.11.0, as of 9 December 2026: plan life cycle and template.
  59. <span id="source-59"></span>Patoarchitekci, [“Sześć plików do jednego buga? Spec Kit pod lupą”, episode 205](https://www.youtube.com/watch?v=VwosIpNC5nI), 9 October 2026.
  60. <span id="source-60"></span>Patoarchitekci, [“Technology Radar Vol. 35: koniec teatrzyku z code review?”, episode 212](https://www.youtube.com/watch?v=3RobTq4vUU4), 27 November 2026.
  61. <span id="source-61"></span>AGENTS.md, [agents.md](https://agents.md/), as of 9 December 2026.
  62. <span id="source-62"></span>Linux Foundation, [Linux Foundation Announces the Formation of the Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation), 9 December 2025.
  63. <span id="source-63"></span>Anthropic, [How Claude remembers your project](https://code.claude.com/docs/en/memory), as of 9 December 2026.
  64. <span id="source-64"></span>GitHub Docs, [Adding repository custom instructions for GitHub Copilot](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions), as of 9 December 2026.
  65. <span id="source-65"></span>GitHub, [spec-kit: templates/commands/constitution.md](https://github.com/github/spec-kit/blob/main/templates/commands/constitution.md), as of 9 December 2026.
  66. <span id="source-66"></span>Anthropic, [Claude Science, an AI workbench for scientists](https://www.anthropic.com/news/claude-science-ai-workbench), 30 June 2026 (beta; available in Claude since 3 December 2026).
  67. <span id="source-67"></span>Brian Suchy, Jim Quinn, Elise Ewing, Oliver Newth, Dave Rensin / Google Open Source Blog, [Introducing the Elephant-Goldfish Model plugin: scaling design-driven AI software development](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html), 22 October 2026 (repository: [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model)).
  68. <span id="source-68"></span>Google, [Error Prone](https://errorprone.info/), n.d., as of 9 December 2026
  69. <span id="source-69"></span>SpotBugs, [spotbugs.github.io](https://spotbugs.github.io/), n.d., as of 9 December 2026
  70. <span id="source-70"></span>Checkstyle, [checkstyle.org](https://checkstyle.org/), n.d., as of 9 December 2026
  71. <span id="source-71"></span>ArchUnit, [archunit.org](https://www.archunit.org/), n.d., as of 9 December 2026
  72. <span id="source-72"></span>Astral, [Ruff](https://docs.astral.sh/ruff/), n.d., as of 9 December 2026
  73. <span id="source-73"></span>mypy, [mypy-lang.org](https://mypy-lang.org/), n.d., as of 9 December 2026
  74. <span id="source-74"></span>Microsoft, [Pyright](https://github.com/microsoft/pyright), n.d., as of 9 December 2026
  75. <span id="source-75"></span>Import Linter, [documentation](https://import-linter.readthedocs.io/en/stable/), n.d., as of 9 December 2026
  76. <span id="source-76"></span>Hypothesis, [documentation](https://hypothesis.readthedocs.io/en/latest/), n.d., as of 9 December 2026
  77. <span id="source-77"></span>Rust Project, [Clippy](https://doc.rust-lang.org/clippy/), n.d., as of 9 December 2026
  78. <span id="source-78"></span>Embark Studios, [cargo-deny](https://embarkstudios.github.io/cargo-deny/), n.d., as of 9 December 2026
  79. <span id="source-79"></span>RustSec, [cargo-audit](https://github.com/rustsec/rustsec/tree/main/cargo-audit), n.d., as of 9 December 2026
  80. <span id="source-80"></span>Rust Project, [Miri](https://github.com/rust-lang/miri), n.d., as of 9 December 2026
  81. <span id="source-81"></span>Go Project, [cmd/vet](https://pkg.go.dev/cmd/vet), n.d., as of 9 December 2026 (page for Go 1.27.5).
  82. <span id="source-82"></span>Staticcheck, [staticcheck.dev](https://staticcheck.dev/), n.d., as of 9 December 2026
  83. <span id="source-83"></span>golangci-lint, [golangci-lint.run](https://golangci-lint.run/), n.d., as of 9 December 2026
  84. <span id="source-84"></span>Go Project, [Go Vulnerability Management](https://go.dev/doc/security/vuln/), n.d., as of 9 December 2026
  85. <span id="source-85"></span>Go Project, [Data Race Detector](https://go.dev/doc/articles/race_detector), n.d., as of 9 December 2026
  86. <span id="source-86"></span>Go Project, [Go Fuzzing](https://go.dev/doc/security/fuzz/), n.d., as of 9 December 2026
  87. <span id="source-87"></span>LLVM, [Clang-Tidy](https://clang.llvm.org/extra/clang-tidy/), n.d., as of 9 December 2026
  88. <span id="source-88"></span>Cppcheck, [cppcheck.sourceforge.io](https://cppcheck.sourceforge.io/), n.d., as of 9 December 2026
  89. <span id="source-89"></span>LLVM, [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), n.d., as of 9 December 2026
  90. <span id="source-90"></span>LLVM, [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html), n.d., as of 9 December 2026
  91. <span id="source-91"></span>LLVM, [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html), n.d., as of 9 December 2026
  92. <span id="source-92"></span>LLVM, [libFuzzer](https://llvm.org/docs/LibFuzzer.html), n.d., as of 9 December 2026
  93. <span id="source-93"></span>Semgrep, [documentation](https://docs.semgrep.dev/), n.d., as of 9 December 2026
  94. <span id="source-94"></span>GitHub, [CodeQL](https://codeql.github.com/), n.d., as of 9 December 2026
  95. <span id="source-95"></span>ZAP by Checkmarx, [zaproxy.org](https://www.zaproxy.org/), n.d., as of 9 December 2026
  96. <span id="source-96"></span>Kaleta, [plan: restyle-fidelity-shell-dashboard](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/plans/archive/restyle-fidelity-shell-dashboard.md), archived 20 September 2026, and [scripts/restyle_fidelity.py](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/scripts/restyle_fidelity.py).
  97. <span id="source-97"></span>Fleischer, Matrosov, Carlini, Nasr / Anthropic Frontier Red Team, [Finding logic bugs without general-purpose bug oracles](https://www.anthropic.com/research/finding-logic-bugs), 2 December 2026.
  98. <span id="source-98"></span>Abujadallah, Arabat, Sayagh, [Understanding the Rejection of Fixes Generated by Agentic Pull Requests: Insights from the AIDev Dataset](https://arxiv.org/abs/2606.13468), arXiv, 11 June 2026.
  99. <span id="source-99"></span>Lisanne Bainbridge, [Ironies of Automation](https://gwern.net/doc/sociology/technology/1983-bainbridge.pdf), Automatica 19(6), 1983, pp. 775–779, section 1.1.3.
  100. <span id="source-100"></span>Anthropic, [Auto mode is now the default in Claude Code for Pro, Max, Ultra, and Team plans](https://claude.com/resources/articles/auto-mode-default-in-claude-code), 7 August 2026.
  101. <span id="source-101"></span>Joel S. Warm, Raja Parasuraman, Gerald Matthews, [Vigilance Requires Hard Mental Work and Is Stressful](https://doi.org/10.1518/001872008X312152), Human Factors 50(3), 2008, pp. 433–441.
  102. <span id="source-102"></span>Neil Perry, Megha Srivastava, Deepak Kumar, Dan Boneh, [Do Users Write More Insecure Code with AI Assistants?](https://doi.org/10.1145/3576915.3623157), ACM CCS 2023, pp. 2785–2799.
  103. <span id="source-103"></span>Chris F. Kemerer, Mark C. Paulk, [The Impact of Design and Code Reviews on Software Quality: An Empirical Study Based on PSP Data](https://doi.org/10.1109/TSE.2009.27), IEEE Transactions on Software Engineering 35(4), 2009, pp. 534–550.
  104. <span id="source-104"></span>Martin S. Hagger et al., [A Multilab Preregistered Replication of the Ego-Depletion Effect](https://doi.org/10.1177/1745691616652873), Perspectives on Psychological Science 11(4), 2016, pp. 546–573.
  105. <span id="source-105"></span>Andreas Glöckner, [The irrational hungry judge effect revisited: Simulations reveal that the magnitude of the effect is overestimated](https://doi.org/10.1017/S1930297500004812), Judgment and Decision Making 11(6), 2016, pp. 601–610.
  106. <span id="source-106"></span>Robert Krzaczyński / InfoQ, [Anthropic Outlines its AI-Powered Code Review Process for Claude Code](https://www.infoq.com/news/2026/11/claude-code-review/), 15 November 2026 (coverage of an Anthropic post).
  107. <span id="source-107"></span>Patoarchitekci, [“Kto się podpisze pod kodem od AI? SDLC, koszty i harness”, episode 202](https://www.youtube.com/watch?v=2hLtron9OwQ), 18 September 2026.
  108. <span id="source-108"></span>Przemek Smyrdek / Opanuj.AI, [Zielone CI to nie dowód. Jak sprawdzać PR napisany przez agenta](https://opanuj.ai/blog/zielone-ci-to-nie-dowod-weryfikacja-kodu-agenta/), 24 November 2026.
  109. <span id="source-109"></span>Johner Institut, [Safety classes according to IEC 62304](https://blog.johner-institute.com/iec-62304-medical-software/safety-class-iec-62304/), n.d., as of 9 December 2026 (description of IEC 62304:2006+A1:2015; the text of the standard is paid).
  110. <span id="source-110"></span>European Union / Future of Life Institute, [AI Act, Art. 14 “Human oversight”](https://artificialintelligenceact.eu/article/14/), n.d., as of 9 December 2026 (Regulation (EU) 2024/1689).
  111. <span id="source-111"></span>European Union / Future of Life Institute, [AI Act, Annex III](https://artificialintelligenceact.eu/annex/3/), n.d., as of 9 December 2026 (Regulation (EU) 2024/1689).
  112. <span id="source-112"></span>Kaleta, [docs/goal-mode.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/goal-mode.md), tag v0.11.0, as of 9 December 2026, section “What the gate does NOT protect against”.
  113. <span id="source-113"></span>GitGuardian, [The State of Secrets Sprawl 2026](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/), 17 March 2026.
  114. <span id="source-114"></span>GitGuardian, [State of Secrets Sprawl Report 2025](https://www.gitguardian.com/state-of-secrets-sprawl-report-2025) and [post](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2025/), 11 March 2025.
  115. <span id="source-115"></span>Gitleaks, [github.com/gitleaks/gitleaks](https://github.com/gitleaks/gitleaks), n.d., as of 9 December 2026
  116. <span id="source-116"></span>GitHub Docs, [About push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection), n.d., as of 9 December 2026
  117. <span id="source-117"></span>Simon Willison, [External sandboxes for coding agents](https://simonwillison.net/2026/Nov/17/external-sandboxes-for-coding-agents/), 17 November 2026.
  118. <span id="source-118"></span>Kaleta, [PR #469: ci(security): narrow the review token, stop workflow injection, scan for secrets](https://github.com/DawidAdamski/kaleta/pull/469), 9 December 2026.
  119. <span id="source-119"></span>European Commission, [Cyber Resilience Act](https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act) and [announcement of 11 September 2026](https://commission.europa.eu/news-and-media/news/safer-and-more-secure-digital-products-2026-09-11_en), 11 September 2026.
  120. <span id="source-120"></span>European Union, [Regulation (EU) 2024/2847 (Cyber Resilience Act), Annex I, Part II, point 1](https://publications.europa.eu/resource/oj/L_202402847), OJ L 2024/2847, 20 November 2024. Wording: identify and document components, “including by drawing up a software bill of materials in a commonly used and machine-readable format covering at the very least the top-level dependencies”. The SBOM does not have to be public (recital 77, Annex VII, point 8).
  121. <span id="source-121"></span>ENISA, [Technical Advisory for Software Bill of Materials](https://www.enisa.europa.eu/sites/default/files/2026-10/ENISA%20Technical%20Advisory%20-%20Software%20Bill%20of%20Materials%20-%20v1.10.pdf), October 2026.
  122. <span id="source-122"></span>SLSA Community, [Announcing SLSA v1.2](https://slsa.dev/blog/2025/11/announce-slsa-v1.2), 24 November 2025 (spec: [slsa.dev/spec](https://slsa.dev/spec/)).
  123. <span id="source-123"></span>Sigstore, [documentation](https://docs.sigstore.dev/), n.d., as of 9 December 2026
  124. <span id="source-124"></span>Docker Docs, [SBOM attestations](https://docs.docker.com/build/metadata/attestations/sbom/), as of 10 December 2026.
  125. <span id="source-125"></span>GitHub Docs, [About Dependabot version updates](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-version-updates), n.d., as of 9 December 2026
  126. <span id="source-126"></span>GitHub Changelog, [Prioritize Dependabot alerts with reachability analysis](https://blog.github.com/changelog/2026-10-28-prioritize-dependabot-alerts-with-reachability-analysis/), 28 October 2026 (docs: [About reachability analysis](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-reachability-analysis-for-dependabot-alerts)).
  127. <span id="source-127"></span>Mend, [Renovate docs](https://docs.renovatebot.com/), n.d., as of 9 December 2026
  128. <span id="source-128"></span>Claudio Masolo / InfoQ, [GitHub Actions Lockfiles Reach GA to Secure Workflow Dependencies](https://www.infoq.com/news/2026/11/github-actions-lockfiles-ga/), 6 November 2026 (GA 28 October 2026 per the [GitHub changelog](https://github.blog/changelog/2026-10-28-github-actions-workflow-lockfiles-are-generally-available/)).
  129. <span id="source-129"></span>Patoarchitekci, [“AI-assisted development w praktyce: na przykładzie Open Mercato z Piotrem Karwatką”, episode 197](https://www.youtube.com/watch?v=h4vFCXzH9VU), 5 June 2026.
  130. <span id="source-130"></span>Patrick Moorhead, Sean Lopp, Moon Chung / NVIDIA Technical Blog, [Use NVIDIA NeMo to Turn Agent Failures into Tests and Harness Fixes](https://developer.nvidia.com/blog/use-nvidia-nemo-to-turn-agent-failures-into-tests-and-harness-fixes/), 4 November 2026.
  131. <span id="source-131"></span>Peng Xia et al., [RRSI: Regularized Recursive Self-Improvement of Agent Harnesses](https://arxiv.org/abs/2609.24972), arXiv 2609.24972, v1 21 September 2026, v3 4 October 2026.
  132. <span id="source-132"></span>OpenSSF, [Scorecard](https://scorecard.dev/), n.d., as of 9 December 2026
  133. <span id="source-133"></span>Google, [Open Source Insights (deps.dev)](https://docs.deps.dev/), n.d., as of 9 December 2026
  134. <span id="source-134"></span>Datadog Security Labs, [Introducing Supply-Chain Firewall](https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/), 6 December 2024. Current version: [repository](https://github.com/DataDog/supply-chain-firewall), v4.2.2 of 11 December 2026.
  135. <span id="source-135"></span>Janusz Marcinkowski / Atos, [The real AI debate: Intelligence vs power](https://www.atos.ai/en/news-insights/blog/real-ai-debate-intelligence-vs-power), Atos blog, 30 July 2026.
  136. <span id="source-136"></span>Databricks, [One attempt isn't enough: letting coding agents try again changes the leaderboard](https://www.databricks.com/blog/one-attempt-isnt-enough-letting-coding-agents-try-again-changes-leaderboard), 3 December 2026.
  137. <span id="source-137"></span>Arjun Panickssery, Samuel R. Bowman, Shi Feng, [LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/abs/2404.13076), arXiv 2404.13076, 15 April 2024; NeurIPS 2024.
  138. <span id="source-138"></span>Addy Osmani / Anthropic, [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/), 16 November 2026.
  139. <span id="source-139"></span>Arjun Iyer / The New Stack, [Building an agentic software factory? Start with the sensor.](https://thenewstack.io/agentic-software-factory-sensor/), 24 October 2026 (text sponsored by Signadot). Primary sources: Addy Osmani, [Software Factories, Light and Dark](https://addyosmani.com/blog/software-factories/), 20 July 2026; Anthropic, [Redesigning source control](https://www.anthropic.com/engineering/redesigning-source-control), 13 October 2026; StrongDM, [Software factory](https://factory.strongdm.ai/), 6 February 2026.
  140. <span id="source-140"></span>Runta, [Introducing FrontierHarness Eval v1.1](https://runta.com/blog/introducing-frontierharness-eval-v1-1/), 17 November 2026 (benchmark by Runta and Baseten).
  141. <span id="source-141"></span>OWASP GenAI Security Project, [2026 Top 10 Critical Security Risks for LLM Applications](https://genai.owasp.org/top-10-for-llm-applications-2026/), 1 September 2026 (date per the [OWASP announcement](https://genai.owasp.org/2026/09/01/owasp-genai-security-project-unveils-2026-top-10-for-llm-applications-new-agent-control-standard-and-sponsors-as-community-tops-30000-members/)).
  142. <span id="source-142"></span>OWASP GenAI Security Project, [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/), 2025 (translations of 12 March 2025).
  143. <span id="source-143"></span>OWASP GenAI Security Project, [Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/), 9 December 2025 (date per the OWASP announcement).
  144. <span id="source-144"></span>Mark Silvester / InfoQ, [GitHub Makes Agentic Workflows Generally Available with Isolation and Budget Controls](https://www.infoq.com/news/2026/11/github-agentic-workflows-ga/), 11 November 2026 (GA per the GitHub changelog: 28 October 2026).
  145. <span id="source-145"></span>Anthropic, [Investigating unintended model actions in our evaluations and internal use](https://www.anthropic.com/research/investigating-unintended-model-actions), 9 October 2026.
  146. <span id="source-146"></span>Aikido Security (Rein Daelman), [PromptPwnd: prompt injection in GitHub Actions AI agents](https://www.aikido.dev/blog/promptpwnd-github-actions-ai-agents), 4 December 2025.
  147. <span id="source-147"></span>Isbarov, Suleymanov, Shumailov, Kantarcioglu, [GitInject: Real-World Prompt Injection Attacks in AI-Powered CI/CD Pipelines](https://arxiv.org/abs/2606.09935), arXiv, v1 7 June 2026, v2 2 November 2026.
  148. <span id="source-148"></span>Nx, [s1ngularity postmortem](https://nx.dev/blog/s1ngularity-postmortem), 5 September 2025.
  149. <span id="source-149"></span>Anthropic, [claude-code-action: src/github/operations/git-config.ts](https://github.com/anthropics/claude-code-action/blob/v1.0.298/src/github/operations/git-config.ts) and [docs/security.md](https://github.com/anthropics/claude-code-action/blob/v1.0.298/docs/security.md), n.d., as of 9 December 2026: in the default mode the action writes a token into the `origin` address. The description applies to release v1.0.298; since 14 December 2026 the token no longer ends up in `.git/config` during a session on the main branch.
  150. <span id="source-150"></span>GitHub Docs, [Script injections](https://docs.github.com/en/actions/concepts/security/script-injections#understanding-the-risk-of-script-injections), n.d., as of 9 December 2026.
  151. <span id="source-151"></span>rhysd, [actionlint](https://github.com/rhysd/actionlint), n.d., as of 9 December 2026: a linter for GitHub Actions workflow files.
  152. <span id="source-152"></span>GitHub, [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/), 28 October 2026.
  153. <span id="source-153"></span>Allen Hutchison, [The Agent That Never Merges](https://allen.hutchison.org/2026/09/08/the-agent-that-never-merges/), 8 September 2026 (repo: github.com/Vycari/maintainerd, MIT).
  154. <span id="source-154"></span>Cenrax, [researchswarm](https://github.com/Cenrax/researchswarm), n.d., as of 9 December 2026 (MIT, about 25 stars, 10 commits).
  155. <span id="source-155"></span>Google DeepMind, [Introducing CodeMender: an AI agent for code security](https://deepmind.google/blog/introducing-codemender-an-ai-agent-for-code-security/), 6 October 2025.
  156. <span id="source-156"></span>DARPA, [AIxCC results](https://www.darpa.mil/news/2025/aixcc-results), 8 August 2025.
  157. <span id="source-157"></span>Leela Kumili / InfoQ, [Uber Autoclean Removes 1 Million Lines of Stale Code and 16,000 Feature Flags](https://www.infoq.com/news/2026/12/uber-autoclean-flag-cleanup/), 4 December 2026.
  158. <span id="source-158"></span>Argo Project, [Argo Rollouts: Analysis & Progressive Delivery](https://argoproj.github.io/argo-rollouts/features/analysis/), n.d., as of 9 December 2026
  159. <span id="source-159"></span>Flux / CNCF, [Flagger](https://docs.flagger.app/) and [Deployment strategies](https://docs.flagger.app/usage/deployment-strategies), n.d., as of 9 December 2026
  160. <span id="source-160"></span>Google Cloud, [Designing better loops: how to build reliable guardrails for multi-agent coding](https://cloud.google.com/blog/topics/developers-practitioners/designing-better-loops-how-to-build-reliable-guardrails-for-multi-agent-coding/), 12 December 2026.
  161. <span id="source-161"></span>OpenRouter, [State of AI 2026](https://openrouter.ai/state-of-ai/2026), 2026.
---
