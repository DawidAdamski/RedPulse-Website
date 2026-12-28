---
title: "Elephant and Goldfish: how to review AI plans with fresh eyes"
description: "Authors can't review their own plans, because they know what they meant. A model deep in a long conversation has the same problem. I take apart the method Google released as open source."
pubDate: 2026-12-28
tags: [ai, agents, planning, review]
draft: false
translationOf: elephant-goldfish-recenzja-planow
levels:
  - name: "Surface"
    audience: "For anyone who plans projects with the help of AI"
    body: |
      The hardest place to find a mistake is your own plan. You read it and see what you meant, not what you wrote. A language model that has spent an hour talking to you about a project has exactly the same problem. The Elephant-Goldfish Model, EGM for short, is a method and an open source plugin from a team at Google that splits writing a plan and reviewing it between agents with memory and agents without it.

      The text has four levels. The first explains the idea. The second shows how to use it day to day. The third takes apart the mechanism and its limits. The fourth collects the research that explains why it works, and the research that cools the enthusiasm.

      <figure>
      <img src="/media/blog/elephant-goldfish-recenzja-planow/egm-naglowek.jpg" alt="Illustration: a large navy elephant sits at a desk reading a sheet of paper, with a red goldfish swimming in a round bowl beside it" loading="lazy">
      <figcaption>The elephant remembers everything and writes the plan. The goldfish sees only the document.</figcaption>
      </figure>

      The curse of knowledge was described in economics back in 1989: people who know more cannot “forget” what they know when they judge what someone less informed will understand <a class="ref" href="#source-1">[1]</a>. That is why authors miss the gaps in their own text. They fill them in in their heads.

      A language model in a long conversation falls into the same trap and adds one of its own. It treats everything said in the conversation as obvious, so it won't notice that the plan leaves it out. The authors of EGM write that reviewers who never saw the conversation don't share the plan author's blind spots <a class="ref" href="#source-2">[2]</a>. On top of that, when an instruction arrives over several turns of a conversation instead of in one message, the model holds on to its early assumptions and premature answers <a class="ref" href="#source-3">[3]</a>.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Concept: context, agent and subagent</p>

      **Context** is everything the model sees at a given moment: the instructions, the whole conversation so far, the files it has loaded. It is made of tokens, the pieces of text a model splits words into <a class="ref" href="#source-4">[4]</a>.

      **An agent** is a model that doesn't only answer but uses tools on its own: it reads files, runs commands, saves results.

      **A subagent** is a separate agent that the main one starts for a single task, with a clean context. It doesn't see the main agent's conversation, and at the end it hands back a short summary <a class="ref" href="#source-4">[4]</a>. In EGM it often hands back a report file instead of a summary <a class="ref" href="#source-5">[5]</a>. All of EGM rests on this.

      </aside>

      EGM solves the problem by dividing the roles <a class="ref" href="#source-6">[6]</a>:

      - **The elephant** talks to you, knows the project context and writes the plan.
      - **The goldfish** are reviewers who get only the finished document and the materials it refers to. They don't see the conversation, so they don't know “what the author meant”. If something isn't in the plan, it doesn't exist for them.
      - **You** make the decisions and approve the plan before anyone starts building.

      People have long done the same without AI: you give the plan to someone who wasn't at the meeting and ask what they understood. As early as 1976 Michael Fagan of IBM recommended that code inspections be led by a moderator from an unrelated project <a class="ref" href="#source-7">[7]</a>. EGM turns that practice into a repeatable process for agents.

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-reviewing-ai-plans/egm-roles.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/elephant-goldfish-reviewing-ai-plans/egm-roles.svg" alt="Three roles in EGM: the elephant knows the conversation and writes the plan, the goldfish see only the document and look for gaps, the human decides and approves" loading="lazy"></a>
      <figcaption>Fig. 1. Who sees what in EGM.</figcaption>
      </figure>

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Did you know</p>

      Goldfish really do remember for longer than three seconds. The authors of EGM say so themselves in a footnote and add that the truth would spoil the metaphor <a class="ref" href="#source-8">[8]</a>.

      </aside>
  - name: "Dive"
    audience: "For anyone who plans deployments, features or processes with AI"
    body: |
      **Where it came from.** Dave Rensin described the idea in the essay “Elephants, Goldfish, and the New Golden Age of Software Engineering” <a class="ref" href="#source-9">[9]</a>. The plugin was first built for engineers at Google, and on 22 October 2026 Google announced it as open source under the Apache 2.0 licence <a class="ref" href="#source-2">[2]</a>. The authors of the announcement write that with AI we are often “auto-scaling our mistakes rather than simply writing code faster”. They also quote a line from the essay by Rensin, who co-wrote the post: “Design is the new code” <a class="ref" href="#source-2">[2]</a>. The repository sits in Google's organisation, but carries a note that this is not an officially supported Google product <a class="ref" href="#source-6">[6]</a>.

      **What the work looks like.** The documentation describes five steps <a class="ref" href="#source-10">[10]</a>:

      1. **Brainstorming.** You talk to the elephant about the requirements, and the goldfish test the idea itself before any document exists.
      2. **Draft.** The elephant writes the plan section by section and waits for your opinion after each one.
      3. **Review.** The goldfish read the finished plan in several stages. In interactive mode you get a report file after each stage and decide: continue, fix or pause <a class="ref" href="#source-11">[11]</a>. You can also have the elephant resolve the findings. It classifies each one: it proposes a fix, contests it, escalates it to you or declines it. A contested finding needs grounds that can be checked. “It was meant to be like that” is not evidence <a class="ref" href="#source-12">[12]</a>.
      4. **Human review.** The plan goes to a colleague like any other design document.
      5. **Build.** Only an approved plan goes into implementation.

      **Who reviews.** Each goldfish has one role and its own list of questions <a class="ref" href="#source-13">[13]</a>:

      | Reviewer | Asks about |
      |---|---|
      | Zoom Out | whether it can be simpler, whether you are building something just in case |
      | Design Critic | risks, bottlenecks, claims without evidence |
      | Comprehension | whether a new person on the team will understand every section |
      | Implementation Readiness | whether a developer knows what to write, where and how, without guessing |
      | Codebase Details | whether the plan matches the existing code |
      | Inventive Catalyst | whether the plan accepts a false compromise |
      | Structural | whether the document is in order and follows the template |
      | Style | whether the text is concise and its claims are backed up |

      The Comprehension reviewer is an interesting one. It first has to summarise in its own words what the document proposes and how it understands the existing system to work. A section it cannot summarise gets the highest severity <a class="ref" href="#source-13">[13]</a>. It is a simple test for the curse of knowledge.

      **Try it yourself.** The easiest start is a plan you already have: a design document, a deployment plan or a feature specification. The source code, documentation and installation instructions are on GitHub, in the [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) repository <a class="ref" href="#source-6">[6]</a>, and there is a guide to the method at [egm.dev](https://egm.dev/guide/) <a class="ref" href="#source-14">[14]</a>. In Claude Code, installation takes two commands <a class="ref" href="#source-15">[15]</a>:

      ```
      claude plugin marketplace add google/elephant-goldfish-model
      claude plugin install egm@egm
      ```

      Then, in a Claude Code session, you type `/egm:egm-review` with the path to the file and choose interactive mode, so that you see a report after each stage and decide what happens next <a class="ref" href="#source-11">[11]</a>. The equivalents in Codex CLI are `codex plugin marketplace add google/elephant-goldfish-model` and `codex plugin add egm@egm`, and in Antigravity `agy plugin install https://github.com/google/elephant-goldfish-model` <a class="ref" href="#source-15">[15]</a>. The guide points out that you have to install the whole plugin and not just the skills, because the review needs separate reviewers with a fresh context <a class="ref" href="#source-15">[15]</a>. The built-in drafting and review process is written for software. Other documents, such as a proposal or a procedure, are reviewed with `/egm:egm-review-loop`, where you choose the reviewers and standards yourself <a class="ref" href="#source-14">[14]</a>. For small changes, specification fixes and minor bugs there is a lighter version, `egm-lite` <a class="ref" href="#source-6">[6]</a>.

      I recommend doing your first review on a plan you have already implemented, where you know what went wrong. You will see straight away how many of those problems the goldfish would have caught before the start, and how many findings are noise.

      **What it costs.** A full review takes at least 10 subagents. The authors give two measurements <a class="ref" href="#source-16">[16]</a>. In Claude Code, reviewing a 169-line plan without the implementation part, meaning four stages out of five and six reviewers, used about 176,000 tokens in total, not counting the main session. In Antigravity, a complete run including brainstorming and drafting used about 310,000 tokens. This is not a tool for fixing a typo.

      <aside class="ramka ramka-praktyka">
      <p class="ramka-tytul">From my work: reviews of RedPulse plans</p>

      Every implementation plan my agent prepares goes through an EGM review before I see it. On 17 November a summary note and four plans for RedPulse (analytics, SEO, a newsletter and a blog-to-LinkedIn automation) received 55 findings after deduplication: 6 critical, 27 major and 22 minor. The critical ones included an order of steps that could not be carried out, an error in the privacy policy, and the fact that no plan was responsible for writing articles, even though the blog had none at the time. On the same day, one finding on a plan to change the price list was wrong: the implementation readiness reviewer wrote that the brand book did not contain the price of 300 zł. The agent compiling the report checked the file and found it on line 195 (the plan later raised it to 350 zł). Goldfish make mistakes too. That is why I check every finding before I change anything.

      </aside>
  - name: "Depth"
    audience: "For engineers who want to understand the mechanism or build something similar"
    body: |
      **Review in stages.** The `egm-review` command runs five stages, each with a different set of reviewers and a different slice of the document <a class="ref" href="#source-11">[11]</a>:

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-reviewing-ai-plans/egm-stages.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/elephant-goldfish-reviewing-ai-plans/egm-stages.svg" alt="Five stages of an EGM review: zoom out with TRIZ, comprehension test without context, design and structure critique, second zoom out, implementation readiness" loading="lazy"></a>
      <figcaption>Fig. 2. The review stages. Each ends with a report file, and in interactive mode also with a human decision.</figcaption>
      </figure>

      1. **Zoom out** together with the Inventive Catalyst reviewer (TRIZ, more on that below), on the whole document.
      2. **Comprehension test.** The Comprehension reviewer gets the document alone, with no additional materials. This checks whether the plan stands on its own.
      3. **Critique:** design, structure and style.
      4. **A second zoom out,** which checks whether the fixes from stages 2 and 3 have bloated the plan.
      5. **Implementation readiness:** details, consistency with the code, and style.

      **The synthesizer.** Between the elephant and the reviewers stands an agent that collects the results, removes duplicates, assigns severities (Blocker, Major, Nit) and saves one report to a file. The elephant gets the path to the file, the reviewers' statuses and the number of findings at each severity, so its context doesn't swell with raw findings (Fig. 3). That is how it works where the tool lets a subagent start further subagents. The comprehension test always runs without the synthesizer, because the synthesizer would lose the reviewer's summary <a class="ref" href="#source-11">[11]</a>. In Antigravity the main agent starts the reviewers itself <a class="ref" href="#source-17">[17]</a>. The synthesizer can run two independent copies of each reviewer to catch more, because model results are not repeatable. It restarts a reviewer that crashed once, and if that fails again, it marks it as “not run” and not as a reviewer with no findings <a class="ref" href="#source-5">[5]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-reviewing-ai-plans/interactive/round.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/elephant-goldfish-reviewing-ai-plans/egm-round.svg" alt="Sequence diagram of one round of an EGM review. You ask the elephant to review the plan. The elephant passes the plan path, materials and reviewer list to the synthesizer. The synthesizer gives each goldfish the plan and its role, separately and in parallel. The goldfish return raw findings, the synthesizer removes duplicates, assigns severities and saves a report to a file, and returns only the path to the elephant. The elephant asks you: continue, resolve, fix it myself or pause. After you choose resolve, the elephant judges each finding and proposes fixes and escalations, and you approve them" loading="lazy"></a>
      <figcaption>Fig. 3. One review round with the synthesizer. The goldfish don't see the conversation, and the elephant doesn't see their raw findings, only the report.</figcaption>
      </figure>

      **TRIZ, or looking for false compromises.** TRIZ is Genrich Altshuller's method of invention, based on removing technical contradictions <a class="ref" href="#source-18">[18]</a>. An example from the reviewer's prompt: “higher throughput requires sacrificing durability” <a class="ref" href="#source-13">[13]</a>. The Inventive Catalyst reviewer has a catalogue of 10 TRIZ patterns and looks for places where the plan agreed to such a compromise too early. Every proposal has to list its side costs. If there is no contradiction, the reviewer is supposed to answer “No false compromise detected” instead of making one up <a class="ref" href="#source-13">[13]</a>.

      **Drift between document and code.** The `egm-drift-report` command compares the documentation with the code and lists the differences. The authors advise running it once a week. Whether the document or the code is right is for a human to decide <a class="ref" href="#source-10">[10]</a>.

      **Limits of the isolation.** A fresh context requires subagents. When a tool doesn't have them, EGM is supposed to stop and tell the user that a review in the same context is not a goldfish review <a class="ref" href="#source-11">[11]</a>. The isolation isn't complete either: a fresh conversation doesn't mean the tool won't attach its own instruction files for the reviewer. In Codex and Antigravity it has been reported that `AGENTS.md` and `GEMINI.md` files reach the reviewers. In Claude Code, from version 2.1.271, the plugin turns off attaching `CLAUDE.md` <a class="ref" href="#source-17">[17]</a> <a class="ref" href="#source-19">[19]</a>.

      **How it relates to other approaches.** Anthropic describes subagents with a clean context window that return only a condensed summary of their work <a class="ref" href="#source-4">[4]</a>. EGM is the same idea applied to review, with the synthesizer acting as that summary. The difference from a classic LLM-as-a-judge, a model that scores another model's answers on a scale <a class="ref" href="#source-20">[20]</a>, is that a goldfish doesn't give a score. It looks for gaps according to its role, and the verdict belongs to a human.

      **A similar division of roles for agent actions.** Janusz Marcinkowski of Atos describes an architecture with three roles for agents that take actions on their own <a class="ref" href="#source-21">[21]</a>. The Doer proposes an action. The Critic challenges it and checks the risk, evidence and consequences. The Judge decides how much autonomy to grant, based on risk, confidence and impact. The author stresses that this is a system of mutual control and not a step-by-step flow. The calibration yields five modes: full autonomy, audit after the fact, live monitoring, human approval before execution, and escalation or a stop when the action is vetoed. An example from a contact center: critical cases go straight to a human, uncertain ones wait for human approval, and the agent handles repetitive ones itself <a class="ref" href="#source-21">[21]</a>. In a working paper the judge is not a language model but PROMETHEE II, a deterministic multi-criteria method with veto thresholds: a critical risk to safety, reversibility or regulatory compliance blocks autonomy <a class="ref" href="#source-22">[22]</a>. That is the most interesting difference from EGM, where a human settles things.

      **How I would combine the two methods.** EGM ends with an approved plan, and Marcinkowski's division of roles begins where the agent starts to act. I see it as one sequence:

      1. **A plan through EGM.** Besides the steps, the plan records rules for the judge for each of them: what counts as a critical risk, what must be reversible and which autonomy mode is allowed. The goldfish check these rules just like the rest of the plan, so a gap in them comes out before the rollout and not during it.
      2. **A rollout with separated powers.** The executing agent proposes the next actions from the plan, the critic checks their risk and evidence, and the judge assigns a mode: alone, with an audit, under observation, with human approval, or stop.
      3. **Measuring the execution.** For each step of the plan I count how many actions went through on their own, how many waited for approval, how many were stopped by a veto, and whether the result meets the success criteria written in the plan. A step where the agent keeps escalating was described less well in the plan than it seemed.
      4. **Back to the plan.** After the rollout, the EGM drift report compares the document with what was built <a class="ref" href="#source-10">[10]</a>. The numbers from step 3 show which sections to improve before the next plan.

      Neither method makes this connection by itself. This is my idea for closing the loop: EGM answers whether the plan is good, while the judge with autonomy modes and the measurements answer whether the execution is following the plan.

      **What the project doesn't promise.** The guide at egm.dev says that a review is a source of feedback and not proof that the plan is correct <a class="ref" href="#source-14">[14]</a>. The authors also caution that going through the process does not prove a gain in productivity, and that for a small, well-understood change EGM may not pay off <a class="ref" href="#source-16">[16]</a>. The documentation warns as well that the reviewers will give a lot of feedback by design, from which you have to pick what matters <a class="ref" href="#source-10">[10]</a>. A review on andrew.ooo points out that the project has no published benchmark <a class="ref" href="#source-23">[23]</a>, and Wavect that declared popularity is not the same as a measured drop in the number of defects <a class="ref" href="#source-24">[24]</a>.
  - name: "Abyss"
    audience: "For researchers and anyone who wants to check every claim"
    body: |
      Each of EGM's five elements has separate support in research: a reviewer without the conversation, a fresh context, several independent reviewers, looking for gaps instead of scoring, and a comprehension test. Some of these studies also have results that cool the enthusiasm. Nobody has tested the whole pattern yet, so the table collects the evidence element by element, and the paragraphs below expand on each row.

      | EGM element | What the research says | Caveat |
      |---|---|---|
      | a reviewer without the conversation | self-correction without outside information can make the result worse <a class="ref" href="#source-25">[25]</a> | an outside voice helps when it is reliable <a class="ref" href="#source-26">[26]</a> |
      | a fresh context | a multi-turn conversation anchors early assumptions <a class="ref" href="#source-3">[3]</a> | a fresh context doesn't remove a model's preference for its own style <a class="ref" href="#source-27">[27]</a> |
      | several independent reviewers | independent answers combined give most of the gain <a class="ref" href="#source-28">[28]</a> | a long debate often doesn't beat simpler methods <a class="ref" href="#source-29">[29]</a> |
      | looking for gaps instead of scoring | a model as a judge agrees with humans more than 80% of the time <a class="ref" href="#source-20">[20]</a> | it has biases: position, length and its own texts <a class="ref" href="#source-20">[20]</a> |
      | comprehension test | an author cannot “forget” what they know <a class="ref" href="#source-1">[1]</a> | code review at Google has the same goal: comprehensibility <a class="ref" href="#source-30">[30]</a> |

      **A model won't correct itself without outside information.** Huang and co-authors showed that after one round of self-correction GPT-3.5 fell from 75.8% to 38.1% on the CommonSenseQA dataset, because it broke good answers more often than it repaired bad ones <a class="ref" href="#source-25">[25]</a>. A survey by Kamoi and co-authors concludes that self-correction works mainly when the model receives reliable information from outside, or after large-scale fine-tuning for the purpose <a class="ref" href="#source-26">[26]</a>. The goldfish is just such an outside voice, because it doesn't share the author's reasoning.

      **A model favours its own texts.** Panickssery and co-authors measured that GPT-4 recognises its own text in 73.5% of cases, and that the tendency to rate its own texts higher grows linearly with that ability <a class="ref" href="#source-27">[27]</a>. A newer paper from ICML 2026 tempers the result: after statistical controls, 51% of the previously reported cases remained significant, although they account for 89.6% of the whole effect <a class="ref" href="#source-31">[31]</a>. An important caveat for EGM: the goldfish is often the same model as the elephant. In Claude Code the reviewers inherit the session's model by default <a class="ref" href="#source-19">[19]</a>. So a fresh context doesn't remove the preference for its own style. It removes the knowledge of what the author meant.

      **A long conversation anchors assumptions.** In a study of 15 models, an instruction split over several turns gave results 39% worse on average than one given in a single message. The models made assumptions at the start, got lost and did not recover <a class="ref" href="#source-3">[3]</a>. Models also tend to agree with what the other person said earlier <a class="ref" href="#source-32">[32]</a> and are anchored by the first value they are given <a class="ref" href="#source-33">[33]</a>.

      **Several independent reviewers instead of one.** Debate between multiple agents improves factuality and reasoning <a class="ref" href="#source-34">[34]</a>, and Liang and co-authors described a “degeneration of thought”: a model that has become confident no longer generates new ideas, even when it is wrong <a class="ref" href="#source-35">[35]</a>. This is the strongest argument for an outside reviewer. Newer papers show, however, that debate often doesn't beat simpler methods <a class="ref" href="#source-29">[29]</a>, and that simple voting over independent answers gives most of the gain <a class="ref" href="#source-28">[28]</a>. That speaks for independent reviewers whose results are collected by a synthesizer, and against a long discussion between them. EGM takes exactly this route: the reviewers don't talk to each other, and the synthesizer can run two independent copies of the same reviewer <a class="ref" href="#source-5">[5]</a>.

      **The LLM as a judge.** GPT-4 as a judge agrees with humans more than 80% of the time, as often as humans agree with each other, but it has known biases: position, answer length and favouring itself <a class="ref" href="#source-20">[20]</a>. EGM avoids part of this problem, because a goldfish doesn't choose the better of two answers and doesn't give points. It points to a place in the document and describes the gap, and a human or the elephant can check that in the text.

      **Humans.** Camerer, Loewenstein and Weber described the curse of knowledge in 1989 <a class="ref" href="#source-1">[1]</a>. Fagan reported in 1976 that formal inspections gave 23% higher coding productivity than working without inspections, and 38% fewer errors per thousand lines of code than informal walk-throughs with the author taking part <a class="ref" href="#source-7">[7]</a>. In a study of code review at Google the median is one reviewer, and the whole review is done in under four hours. Reviews were introduced there primarily so that code would be understandable to others <a class="ref" href="#source-30">[30]</a>. That is the same goal the Comprehension reviewer has in EGM.

      **What the research doesn't say.** None of these papers measures how many errors in an implementation plan a reviewer without context catches compared with a reviewer who knows the conversation. Nor is there data on how many goldfish findings are noise and what it costs to check them. The authors of EGM say so themselves in the FAQ <a class="ref" href="#source-16">[16]</a>, and my box in level 2 shows that false alarms happen. The studies were also run mostly on tasks with one correct answer, and an implementation plan has no such thing.

      **How to measure it yourself.** Since there is no benchmark, you can make a small one of your own, the way Fagan counted errors per thousand lines before and after inspections <a class="ref" href="#source-7">[7]</a>:

      1. Take a plan whose errors you know because they came out during the rollout. You can also deliberately put a few errors of different kinds into a good plan: a missing step, a contradictory requirement, an assumption that cannot be checked, a file that doesn't exist.
      2. Have the plan reviewed twice: by the model in the same conversation in which it was written, and through EGM.
      3. Count the hits, the false alarms, the tokens used and the time you spent checking the findings.
      4. Repeat it two or three times, because model results are not repeatable <a class="ref" href="#source-5">[5]</a>.

      If EGM finds more errors, and checking the findings takes you less time than later fixes would, you have an answer for your team. If not, at least you know at what size of plan it stops paying off.
footer: |
  <aside class="ramka ramka-oferta">
  <p class="ramka-tytul">From the author: a review of your company's plan</p>

  If you would like me to go through an implementation plan or a design document in your company, I do that as a diagnosis. I run the document through an EGM review, check every finding and hand you a list of what really needs fixing, without the noise. An hour costs {{oferta:diagnoza-cena-en}}, and if we go on to a project, I deduct it from the quote. Write to [{{oferta:email}}](mailto:{{oferta:email}}) or use the [form on the site]({{oferta:formularz-en}}).

  </aside>

  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my work with EGM on implementation plans for RedPulse. Claude, an AI, helped me with research, checking sources, editing and graphics, and translated the text from the <a href="/blog/elephant-goldfish-recenzja-planow/">Polish original</a>. The illustration at the top was generated locally by the Z-Image-Turbo model. The examples and conclusions are mine, and claims that don't come from my work have sources in the list below.</p>

  ## Sources

  1. <span id="source-1"></span>Camerer, Loewenstein, Weber, [“The Curse of Knowledge in Economic Settings: An Experimental Analysis”](https://ideas.repec.org/a/ucp/jpolec/v97y1989i5p1232-54.html), Journal of Political Economy 97(5), 1989, pp. 1232–1254.
  2. <span id="source-2"></span>Google Open Source Blog, [“Introducing the Elephant-Goldfish Model plugin: scaling design-driven AI software development”](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html), 22 October 2026.
  3. <span id="source-3"></span>Laban, Hayashi, Zhou, Neville, [“LLMs Get Lost In Multi-Turn Conversation”](https://arxiv.org/abs/2505.06120), ICLR 2026.
  4. <span id="source-4"></span>Anthropic, [“Effective context engineering for AI agents”](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), 29 September 2025.
  5. <span id="source-5"></span>EGM, [synthesizer](https://github.com/google/elephant-goldfish-model/blob/main/agents/synthesizer.md): deduplication, severities, double instances, “not run”.
  6. <span id="source-6"></span>EGM, [README of the google/elephant-goldfish-model repository](https://github.com/google/elephant-goldfish-model): as of 6 December 2026 (commit e295575, version 0.2.0); the roles of the elephant, goldfish and human, installation, “not an officially supported Google product”.
  7. <span id="source-7"></span>Fagan, [“Design and code inspections to reduce errors in program development”](https://ieeexplore.ieee.org/document/5388086), IBM Systems Journal 15(3), 1976, pp. 182–211.
  8. <span id="source-8"></span>EGM, [documentation, home page](https://github.com/google/elephant-goldfish-model/blob/main/docs/index.md): the problem, humans are accountable for the result, the footnote on goldfish memory.
  9. <span id="source-9"></span>Dave Rensin, [“Elephants, Goldfish, and the New Golden Age of Software Engineering”](https://medium.com/@drensin/elephants-goldfish-and-the-new-golden-age-of-software-engineering-c33641a48874), Medium.
  10. <span id="source-10"></span>EGM, [Getting started](https://github.com/google/elephant-goldfish-model/blob/main/docs/getting_started.md): workflow, drift report, “a lot of feedback by design”.
  11. <span id="source-11"></span>EGM, [skill egm-review](https://github.com/google/elephant-goldfish-model/blob/main/skills/egm-review/SKILL.md): stages 5–9, the subagent requirement.
  12. <span id="source-12"></span>EGM, [skill egm-resolve](https://github.com/google/elephant-goldfish-model/blob/main/skills/egm-resolve/SKILL.md): PROPOSE FIX, CONTEST, ESCALATE, DECLINE.
  13. <span id="source-13"></span>EGM, [reviewer prompts](https://github.com/google/elephant-goldfish-model/tree/main/agents): roles, paraphrase test, TRIZ catalogue.
  14. <span id="source-14"></span>EGM, [Guide: Overview](https://egm.dev/guide/) and [Drafting and review](https://egm.dev/workflow) at egm.dev: a review as a source of feedback, not proof; a process built for software; `egm-review-loop` for other documents.
  15. <span id="source-15"></span>EGM, [Install](https://egm.dev/install) at egm.dev: commands for Claude Code, Codex CLI and Antigravity, installing the whole plugin.
  16. <span id="source-16"></span>EGM, [FAQ](https://github.com/google/elephant-goldfish-model/blob/main/docs/faq.md): cost in subagents and tokens, no proof of productivity.
  17. <span id="source-17"></span>EGM, [supported harnesses](https://github.com/google/elephant-goldfish-model/blob/main/docs/harnesses.md): isolation and instruction files, issue #237.
  18. <span id="source-18"></span>WIPO, [TISC Toolkit, Tool 13: TRIZ](https://www.wipo.int/export/sites/www/tisc/en/docs/tisc-toolkit-triz-description.pdf).
  19. <span id="source-19"></span>EGM, [Claude Code](https://github.com/google/elephant-goldfish-model/blob/main/docs/claude.md): reviewer adapters, `model: inherit`, `omitClaudeMd`.
  20. <span id="source-20"></span>Zheng et al., [“Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena”](https://arxiv.org/abs/2306.05685), NeurIPS 2023.
  21. <span id="source-21"></span>Janusz Marcinkowski (Atos), [“The real AI debate: Intelligence vs power”](https://www.atos.ai/en/news-insights/blog/real-ai-debate-intelligence-vs-power), Atos blog, 30 July 2026: the Doer, Critic and Judge roles, five autonomy modes, contact center.
  22. <span id="source-22"></span>Janusz Marcinkowski, “Safe Autonomous AI for Contact Centers: architektura Doer–Critic–Judge z zarządzaniem autonomią PROMETHEE II” (in Polish), working paper, 2026.
  23. <span id="source-23"></span>andrew.ooo, [“Elephant-Goldfish Model Review: Google's Spec Review Plugin”](https://andrew.ooo/posts/elephant-goldfish-model-review-google-agent-design-review/), 15 November 2026.
  24. <span id="source-24"></span>Kevin Riedl (Wavect), [“Elephant-Goldfish Model: Google's Design Review”](https://wavect.io/blog/elephant-goldfish-model-design-review/), 2 November 2026, updated 4 December 2026.
  25. <span id="source-25"></span>Huang et al., [“Large Language Models Cannot Self-Correct Reasoning Yet”](https://arxiv.org/abs/2310.01798), ICLR 2024.
  26. <span id="source-26"></span>Kamoi et al., [“When Can LLMs Actually Correct Their Own Mistakes? A Critical Survey of Self-Correction of LLMs”](https://arxiv.org/abs/2406.01297), TACL 2024.
  27. <span id="source-27"></span>Panickssery, Bowman, Feng, [“LLM Evaluators Recognize and Favor Their Own Generations”](https://arxiv.org/abs/2404.13076), NeurIPS 2024.
  28. <span id="source-28"></span>Choi, Zhu, Li, [“Debate or Vote: Which Yields Better Decisions in Multi-Agent Large Language Models?”](https://arxiv.org/abs/2508.17536), NeurIPS 2025.
  29. <span id="source-29"></span>Zhang et al., [“Stop Overvaluing Multi-Agent Debate -- We Must Rethink Evaluation and Embrace Model Heterogeneity”](https://arxiv.org/abs/2502.08788), arXiv 2025.
  30. <span id="source-30"></span>Sadowski et al., [“Modern Code Review: A Case Study at Google”](https://research.google/pubs/modern-code-review-a-case-study-at-google/), ICSE-SEIP 2018.
  31. <span id="source-31"></span>Roytburg et al., [“Are LLM Evaluators Really Narcissists? Sanity Checking Self-Preference Evaluations”](https://arxiv.org/abs/2601.22548), ICML 2026.
  32. <span id="source-32"></span>Sharma et al., [“Towards Understanding Sycophancy in Language Models”](https://arxiv.org/abs/2310.13548), ICLR 2024.
  33. <span id="source-33"></span>Lou, Sun, [“Anchoring Bias in Large Language Models: An Experimental Study”](https://arxiv.org/abs/2412.06593), arXiv 2024.
  34. <span id="source-34"></span>Du et al., [“Improving Factuality and Reasoning in Language Models through Multiagent Debate”](https://arxiv.org/abs/2305.14325), ICML 2024.
  35. <span id="source-35"></span>Liang et al., [“Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate”](https://arxiv.org/abs/2305.19118), EMNLP 2024.
---
