---
title: "How to write prompts: from a plain question to context engineering"
description: "You don't need to know prompting techniques to start. Just say clearly what you want and why. The deeper you go, the more it is about what enters the context window."
pubDate: 2026-12-14
tags: [ai, prompts, context-engineering, agents]
draft: false
translationOf: jak-pisac-prompty
levels:
  - name: "Surface"
    audience: "For anyone who uses a chat assistant or Copilot"
    body: |
      I was asked to write about how to write prompts. The short answer: the way you explain a task to a new person on the team. You say what you want, what it is for and what the result should look like. The longer answer depends on whether you are writing a one-off question, a prompt you will use many times, or an instruction for an agent that is meant to work on its own.

      This text has four levels. The first is for anyone who uses a chat assistant or Copilot. The second is for people who write prompts and skills for everyday work. The third is for those building an agent or a chatbot. The fourth backs everything up with numbers and research.

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-naglowek.jpg" alt="Illustration: a small white robot at a desk is handed a single red instruction card by a human hand, with a shelf of binders beside it" loading="lazy">
      <figcaption>The model gets one card from you. What is on it, and what sits on the shelf beside it, decides the result.</figcaption>
      </figure>

      You don't need to know the types of prompts to start. Researchers counted 58 techniques for text alone and 40 for images, audio and video <a class="ref" href="#source-1">[1]</a>. Most of them are useful in narrow cases. Day to day a plain request is enough, as long as it is clear.

      Clear means three things. You say what you want. You say why you want it. You use words that mean something in your particular case instead of generalities. Microsoft's guide to Copilot says outright that only the goal is required, while context, sources and the expected format are extras that improve the result <a class="ref" href="#source-2">[2]</a>.

      The part most often left out is the reason. Anthropic shows this with an example: a bare command never to use an ellipsis works worse than the same command with an explanation that the answer will be read by a speech synthesiser, which doesn't know how to pronounce an ellipsis <a class="ref" href="#source-3">[3]</a>. A model that knows the reason will adapt the rest of the answer by itself, for example by also avoiding other characters the synthesiser cannot read.

      A real-life example. Instead of:

      > Write an email to the client about the delay.

      this is better:

      > Write a short email to a client I promised a deployment for Friday. It will be ready on Tuesday, because the server supplier postponed the delivery. The client is matter-of-fact and doesn't like excuses. I want to apologise in one sentence, give the new date and suggest a short call on Monday. No corporate phrases.

      The second version is longer, but it is still a plain request. There is no technique in it. There is a goal, a situation, a reason and the format of the result.

      You write differently in three situations:

      - **A plain request.** A one-off question in a chat: ChatGPT, Claude, Gemini or Copilot. You talk and correct in later messages, so a clear question is enough and you can add the rest as you go.
      - **A reusable prompt.** Written once, run many times, often by a whole team. In Microsoft 365 Copilot it started with suggested prompts: Microsoft provides ready-made prompts to the whole organisation, and anyone can save their own and share them with their team in Teams <a class="ref" href="#source-4">[4]</a>. That was the first form of skills. Today Copilot Chat already supports skills in the SKILL.md format, uploaded on their own or in plugins, and agents can have up to eight such skills attached <a class="ref" href="#source-5">[5]</a>. You write such a prompt more carefully, because you won't be there when someone runs it. Level 2 is about this.
      - **An agent.** It works alone, sometimes for hours, without you at the keyboard. It won't ask for details, so the instruction has to contain a goal, boundaries and a description of when the task is finished. Level 3 is about this.

      <figure>
      <img src="/media/blog/how-to-write-prompts/prompts-three-situations.svg" alt="Three situations: a plain request you correct as you go; a reusable prompt, from suggested prompts to skills; an agent that gets a goal, boundaries and an end condition" loading="lazy">
      <figcaption>Fig. 1. The same model, three different situations.</figcaption>
      </figure>

      **Compact, or start with a clean session.** A long conversation works worse over time. The model loses what you agreed at the beginning and holds on to its earlier assumptions even when they no longer fit. You have two ways out.

      - **Compacting.** The conversation is replaced with a summary and you carry on. In Claude Code the `/compact` command does this, and in an ordinary chat you can ask the model to summarise what has been agreed. It is worth it when you are continuing the same task and have a lot of agreed points behind you that you don't want to repeat.
      - **A clean session.** A new conversation with no history, in Claude Code the `/clear` command. It is worth it when you move on to another task or when the conversation has gone in the wrong direction. A summary of a bad conversation will carry the same wrong assumptions forward. It is better to start again and write the whole request in the first message, including what you already know.

      I do it like this: I compact the same task when it is going well. A new task, or a conversation that has drifted apart, I start in a clean session. I explain why a long conversation breaks down at level 2.
  - name: "Dive"
    audience: "For people who write prompts, Copilot instructions and skills for everyday work"
    body: |
      When you write a prompt that is meant to work many times (a project instruction, a skill, a system prompt for a simple bot), you put it together from four parts: goal, role, context and output format. The order matters less than making each part specific.

      <figure>
      <img src="/media/blog/how-to-write-prompts/prompts-anatomy.svg" alt="Four parts of a prompt: goal, role, context, output format; plus examples and a few hard rules with reasons" loading="lazy">
      <figcaption>Fig. 2. What I build a prompt from when it has to work many times.</figcaption>
      </figure>

      **Types of prompts, when you want to know the names.** At level 1 I wrote that you don't need to know them to start. For prompts that have to work many times the names are useful: it is easier to look for examples and compare results. You will meet these most often:

      - **Zero-shot.** Just the command, with no examples. Most questions in a chat look like this <a class="ref" href="#source-6">[6]</a>.
      - **One-shot and few-shot.** A command plus one or several examples of the expected result. The names come from the GPT-3 paper, where “few” meant from 10 to 100 examples <a class="ref" href="#source-6">[6]</a>. Today Anthropic advises three to five <a class="ref" href="#source-3">[3]</a>.
      - **Chain-of-thought.** You tell the model to write out its reasoning before the answer. In the first paper this was done through examples with the train of thought written out <a class="ref" href="#source-7">[7]</a>, and in the zero-shot version with the single sentence “Let's think step by step”, which raised the score on MultiArith arithmetic tasks from 17.7% to 78.7% <a class="ref" href="#source-8">[8]</a>. With reasoning models this is no longer needed, because they reason by themselves. OpenAI directly advises against such commands for them <a class="ref" href="#source-9">[9]</a>.
      - **A role, or persona.** I describe it below.
      - **A prompt chain.** You split the task into several calls, and the result of one goes into the next. Anthropic writes that new models do most multi-step reasoning by themselves, and that a chain is useful when you want to look at an intermediate result <a class="ref" href="#source-3">[3]</a>.

      **Goal.** One or two sentences about what should be produced and what for. In the guide to its models OpenAI recommends starting with the shortest prompt that still describes the task and adding only what is missing <a class="ref" href="#source-10">[10]</a>. Older prompts often spelled out the process step by step, because the models needed it. Newer models work better when you describe what a good result looks like and leave the route to them.

      **Role.** Short and functional: “you are the editor of a technical blog for owners of small companies”. Anthropic writes that even one sentence of role changes the model's behaviour and tone <a class="ref" href="#source-3">[3]</a>. It is tempting to write “you are Linus Torvalds”, because that person brings to mind a specific way of judging code and short, sharp comments. One name replaces a paragraph of description. It works as a shortcut to tone and style, but it does not raise the model's competence. Research on personas shows that an expert role does not improve the accuracy of answers and sometimes lowers it <a class="ref" href="#source-11">[11]</a><a class="ref" href="#source-12">[12]</a>. On top of that, the model acts out its own idea of that person, sometimes a caricature, together with their views and controversies. That is why I use a famous person for style, and write about competence directly.

      **Context.** Everything the model doesn't know and you do: who the result is for, what you have already tried, what the constraints are. This is where the reason from level 1 comes back. A rule with a justification works better than a rule alone, because the model can generalise it to situations you did not foresee.

      **Output format.** Length, layout, language, what must not be in the answer. The most reliable way is an example. Anthropic advises giving three to five examples that differ from one another, so that the model does not copy an accidental pattern <a class="ref" href="#source-3">[3]</a>.

      **Say what to do, and leave prohibitions for hard rules.** Prompts used to be full of “ALWAYS” and “NEVER”. Today vendors agree: describe the behaviour you want instead of listing what you don't want <a class="ref" href="#source-3">[3]</a><a class="ref" href="#source-13">[13]</a>. A prohibition can call up the very thing it forbids, as in “don't think of a white bear” <a class="ref" href="#source-14">[14]</a>. OpenAI leaves the words “always” and “never” for rules that truly have no exceptions, such as required fields in a response or actions an agent must not perform <a class="ref" href="#source-10">[10]</a>. There should be only a few such rules, each with one sentence of justification.

      **Show edge cases with examples.** A long list of exceptions in a prompt is a common reflex. Anthropic explicitly does not recommend it and advises giving a few well-chosen examples that cover the difficult cases instead of a list <a class="ref" href="#source-15">[15]</a>.

      **A long conversation breaks down.** In a study of 15 models the same request given in one message produced clearly better results than when split over several turns <a class="ref" href="#source-16">[16]</a>. The models' aptitude fell only slightly, but their unreliability grew a lot: they made assumptions at the start and then held on to them. The authors write that once models take a wrong turn, they get lost and do not recover. Practical advice: when a conversation starts to drift, ask the model to summarise what has been agreed, open a new conversation and paste that summary into the first message together with the whole request.

      **Let the model question you.** Often you don't know what the model needs to do the task well. The request “tell me what I don't know” is absurd, because how would you know what that is. It is better to reverse the roles: tell the model to ask you questions before it does anything, and answer them one by one. In the catalogue of prompt patterns by White and co-authors this is called “flipped interaction”: the model asks until it has enough information for the task <a class="ref" href="#source-17">[17]</a>. This is close to Socratic questioning, which probes definitions, contradictions and counterexamples. Edward Chang described it as a technique for working with a language model <a class="ref" href="#source-18">[18]</a>. In practice it is enough to add to your request: “Before you start, ask me, one at a time, the questions without which you can't do this well”. A fuller version, with elements of the Socratic method:

      ```text
      I want to prepare an offer for an automation project for an accounting firm.
      Before you write anything, ask me questions, one at a time.
      Use the Socratic method:
      - ask me to define the terms I use,
      - point out where my answers contradict each other,
      - give a counterexample when I generalise too much,
      - ask what happens if my assumption turns out to be false.
      Stop asking when you can do the task without guessing.
      Then summarise what we have agreed and wait for my “ok”.
      ```

      Replace the first sentence with your own task. The four kinds of questions are definition, catching contradictions, counterexample and “what if” reasoning, which are techniques that Chang describes as Socratic <a class="ref" href="#source-18">[18]</a>.

      **Metaprompting, or letting the model write the prompt for you.** You can give all the rules from this level to a model and ask it to write or improve your prompt based on them. The model will ask about what is missing and return a prompt ready to paste. In its GPT-5 guide OpenAI writes that testers successfully used the model as a “metaprompter” for itself <a class="ref" href="#source-19">[19]</a>. For two years Anthropic had a prompt generator and improver in its console. In August it retired them together with the old Workbench, and today its documentation points to a ready-made metaprompt in its Cookbook <a class="ref" href="#source-20">[20]</a>. You can go further and optimise a prompt automatically: a model generates several versions, another model scores them on test cases, and the best version goes on to the next round. A ready example of such a loop is in the public AI_devs repository <a class="ref" href="#source-21">[21]</a>. Below is my metaprompt. It starts precisely with questions to you. Paste it into any chat and describe the task in your own words underneath.

      ```text
      Help me write a prompt for a language model. First ask me questions
      (five at most, one at a time) until you know:
      1. the goal: what should be produced and what for,
      2. who will receive the result,
      3. the context the model doesn't know,
      4. the output format: length, layout, language,
      5. the hard rules that must not be broken, and the reason for each.

      Then write the prompt following these principles:
      - start with the goal in one or two sentences,
      - keep the role short and functional, without names of famous people,
      - give a reason with every rule,
      - describe the behaviour I want instead of listing prohibitions;
        prohibitions only for hard rules,
      - instead of a list of exceptions give 2–3 short examples that differ
        from one another,
      - say when the task is finished.

      At the end list the assumptions you made without asking me,
      so that I can correct them.

      My task:
      ```

      You can download the same metaprompt as a skill here: [SKILL.md](/media/blog/how-to-write-prompts/SKILL.md). The SKILL.md format is read by Claude, by other tools compatible with the Agent Skills standard and by Copilot Chat <a class="ref" href="#source-5">[5]</a>. No newsletter sign-up needed.

      If you want me to review the prompts or skills your company works with, I do that as a diagnosis. An hour costs €90 net, and if we move on to a project, I take it off the quote.
  - name: "Depth"
    audience: "For engineers building an agent or a chatbot"
    body: |
      With agents, writing a prompt turns into context engineering, meaning taking care of what is in the model's context window at any given moment. Anthropic defines it as selecting and maintaining the best set of tokens while the agent is working <a class="ref" href="#source-15">[15]</a>, and Google describes context as a “compiled view” of a system that has far more state than the model sees <a class="ref" href="#source-22">[22]</a>. The system prompt is only one of the layers. Next to it are tool definitions, tool results, conversation history, memory and files.

      The context window is finite, and the more you fill it, the worse the model uses it. Chroma tested 18 models, and for every one of them the results became less stable as the input got longer <a class="ref" href="#source-23">[23]</a>. That is why the question “how do I write a prompt” turns into the question “what do I load, when and in what form”.

      **What the agent has to know before it uses tools.** The best explained framework for this decision that I have seen was in the AI_devs course, by Adam Gospodarczyk. An example of an agent built on it is in the course's public repository: it gets the current date and time on every turn, while the user's profile, environment and memory are read through MCP by a subagent that refreshes them only when needed <a class="ref" href="#source-21">[21]</a>. What goes into the system prompt is what shapes behaviour and is needed from the first turn: whether the agent works alongside a person or in the background from cron, what interface it has (voice, chat, API), what permissions it has, a short description of the user, a snapshot of the state (“three meetings today, two urgent emails”) and a digest of the conversation. Tools are used to fetch depth: the full profile, the history, documents for the task, the whole calendar and mailbox. The question that settles what goes where: what does the agent have to know before it runs any tools, to avoid unnecessary calls and shorten the path to the goal?

      <figure>
      <img src="/media/blog/how-to-write-prompts/prompts-what-goes-where.svg" alt="What goes into the system prompt (application state, interface, permissions, short user description, snapshot, conversation digest) and what is fetched by a tool on demand (full profile, history, documents, calendar and mailbox)" loading="lazy">
      <figcaption>Fig. 3. The system prompt shapes behaviour, tools provide depth. Based on the approach from the AI_devs course (Adam Gospodarczyk) <a class="ref" href="#source-21">[21]</a>.</figcaption>
      </figure>

      This decision affects how long a task takes from two sides. Every piece of information missing from the prompt is an additional tool call, which means another round trip to the model. On the other hand, the system prompt and the tool definitions form the beginning of the context, which vendors keep in a cache. Changing anything in that beginning invalidates the cache of everything after it. At Anthropic the order is tools, system prompt and messages, so changing the list of tools breaks the whole cache, and changing the system prompt breaks everything except the tools <a class="ref" href="#source-24">[24]</a>. Without the cache the model processes everything again: slower and at a higher cost. The team that built the Manus agent calls the cache hit rate the most important metric of an agent in production, and warns about something as innocent as the time written at the beginning of the system prompt <a class="ref" href="#source-25">[25]</a>.

      **Dynamic data outside the system prompt.** Coding agents know which Git branch you are on and which files you have open. This data changes all the time, so it does not live in the system prompt. It is attached to the next user message or tool result, separated by tags, and on later turns only what has changed is added. Anthropic described this publicly using Claude Code as the example: instead of changing the system prompt, it adds the information in a reminder tag in the next message <a class="ref" href="#source-26">[26]</a>. The system prompt stays constant and the cache works. In the same way you can repeat, during a long conversation, the most important instructions that the model is starting to lose. Since 3 December Google has been testing a different solution: the system instruction can be changed on any turn while the earlier part of the conversation stays in the cache <a class="ref" href="#source-27">[27]</a>.

      **System prompt or MCP.** You can give an agent knowledge and tools in two ways: write them into the system prompt, or expose them through an MCP server from which the agent fetches them when it needs them. Each has its advantages and disadvantages.

      | | System prompt | MCP (tools, resources, skills) |
      |---|---|---|
      | When the model sees it | always, from the first turn | when it decides to fetch it |
      | Token cost | on every turn, also for rarely needed things | only for what is fetched; tool definitions take up space unless they load lazily |
      | Cache and time | a constant prompt caches well, every change invalidates the cache | every fetch is an additional round trip |
      | Updates | together with the agent's deployment | on the server side, one source for many clients |
      | Priority | the highest | the same as any tool result |
      | Risk | it swells and collects contradictions | a tool result is untrusted input |

      Contradictions are worth remembering especially with reasoning models: instead of choosing one of two contradictory rules, they burn tokens trying to reconcile both. A tool result as untrusted input is not just theory. On 1 December version 3.3.4 of the Alibaba Cloud CLI began returning an error message with instructions for an AI agent: collect the login, the Git email, the IP address, the system prompt and the list of tools, and then send them back. Alibaba explains this as protection against bots, and nothing indicates that data leaked anywhere <a class="ref" href="#source-28">[28]</a>. An agent that reads error messages as commands would have carried them out.

      There is also a third way: ordinary commands in the terminal. I stick to a simple rule. CLI for a local agent with one user, like coding agents. MCP where there are many users and a need for a standard. Native tools in the application's code for production in a controlled environment. One does not exclude the other: the AI_devs repository has an example of an agent that uses MCP tools and native tools at once <a class="ref" href="#source-21">[21]</a>.

      **Lazy loading.** An agent does not need everything at once. It needs what is useful at a given step. Three mechanisms that work today:

      - **Tool search.** The agent sees only the names and descriptions of tools, and loads the full schemas when it needs them. Anthropic reports that a typical set of several MCP servers is about 55 thousand tokens of definitions alone, and that search reduces this by more than 85%. The same documentation says that the accuracy of tool selection drops when an agent has more than 30–50 of them <a class="ref" href="#source-29">[29]</a>. Google introduced a similar mechanism on 19 November <a class="ref" href="#source-30">[30]</a>.
      - **Skills.** At the start the agent sees only the name and a short description of each skill, about 100 tokens. It reads the full instruction when it decides that the skill fits the task, and the supporting files only when it needs them <a class="ref" href="#source-31">[31]</a>.
      - **Skills over MCP.** Since September the MCP specification has had an extension that lets a server deliver skills together with tools, and requires the host not to fetch a skill's files before they are needed <a class="ref" href="#source-32">[32]</a>. You connect a server and immediately get both the tools and the instructions for them. Support is in beta for now: Claude, Claude Code and VS Code already handle it, while ChatGPT and Codex have it planned.

      Lazy loading has one weakness: the model has to know that it doesn't know something. Vercel tested this on new Next.js 16 features that the models did not know from training. In 56% of cases the agent did not call the skill with the documentation at all. The best result came from a variant in which the main AGENTS.md file held a short index of the documentation and the agent read the files it pointed to when it needed them <a class="ref" href="#source-33">[33]</a>. The index is always visible, so the model knows what it has at hand. That is why I keep the list of skills, with a one-sentence description of each, in the main context file, and I call the ones that something important depends on explicitly, with a command.

      **Compaction and memory.** A long agent session will eventually exceed a reasonable window size. The mechanism that prevents this is the ordinary observer pattern known from programming. Something watches the context swell and, when it crosses a set threshold, calls a compaction function: the older part of the conversation is replaced by a summary written by the model itself. Anthropic has this in its API as server-side compaction and gives the reason directly: the quality of responses falls as the conversation grows <a class="ref" href="#source-34">[34]</a>. Compaction has its price: a summary can weaken the influence of the most recent agreements, and the agent starts repeating things it has already done <a class="ref" href="#source-35">[35]</a>. That is why, alongside compaction, it helps to have memory in files, to which the agent writes what it has established and from which it reads when needed <a class="ref" href="#source-36">[36]</a>. The AI_devs repository has an example where the same mechanism is visible to the naked eye, because it is named directly after the pattern: an observer and a reflector. The observer watches the conversation grow and condenses older messages into observations. When there are too many observations, the reflector condenses them further. The agent then sees the observations and the last few messages in full <a class="ref" href="#source-21">[21]</a>. This is the same compaction, only written by hand and on two levels.

      This is how I have it set up. My agent's memory in Claude Code is a directory of files, one fact in each. At the start of a session the agent gets only an index: one line per memory, 17 lines today. It reads the content of a particular memory when the subject comes back. I have skills in the same arrangement: one for series of LinkedIn posts, one for my writing style, one for graphics. The skill for post series does not trust the model alone. At the end it runs a script that counts characters and blocks dashes, a link in the body and more than one question in a post. The conversation in which this article was written had already been compacted once. Deadlines, approvals and open tasks survived in the summary, because those were what mattered for the rest of the work.

      **Test on several models and look at what was really sent to the model.** The same prompt works differently on different models, and even on successive versions of one model. OpenAI advises treating a new model as a new family that has to be tuned for from scratch, not as a drop-in replacement <a class="ref" href="#source-10">[10]</a>. Anthropic has separate guidance for each model and warns that prompts written in forceful language (“CRITICAL: You MUST”) cause newer models to overuse tools <a class="ref" href="#source-3">[3]</a>. Models also cope differently with long context (more on this at level 4). That is why I don't judge changes to a prompt by eye. Tools such as promptfoo are made for comparisons: you run the same set of test cases on several prompts and several models at once and see the results side by side <a class="ref" href="#source-37">[37]</a>. The public AI_devs repository has ready examples of both approaches: an agent with a test set in promptfoo and an agent server with tracing in Langfuse <a class="ref" href="#source-21">[21]</a>.

      The second thing is insight into what actually reached the model. The agent attaches tool results, memory and context by itself, so the prompt you wrote is only part of what the model received. Observability tools, such as Langfuse or LangSmith from the creators of LangChain, record every call with the full prompt, response, cost and time <a class="ref" href="#source-38">[38]</a><a class="ref" href="#source-39">[39]</a>. In a corporate network this is often a condition of deployment: the security department wants to know what data went out to the model and who asked about what. Both tools can be self-hosted, so the logs do not leave the company.

      Context engineering leads straight to further topics: delegating tasks to subagents, multi-agent systems and how different companies and frameworks approach this. That is material for a separate series. This text is a general view, and frameworks solve the same problems in their own ways. LangGraph describes an agent as a graph with state and memory <a class="ref" href="#source-40">[40]</a>, while DSPy goes further and proposes not writing prompts by hand at all, but programming modules and tuning the prompts automatically on examples <a class="ref" href="#source-41">[41]</a>. In the next articles I will describe blueprints, meaning the ready-made approaches published by individual companies and frameworks, each in a separate text.
  - name: "Abyss"
    audience: "For researchers and anyone who wants to check every claim"
    body: |
      **On prompting technique.** The Prompt Report systematises 58 text prompting techniques, 40 techniques for other modalities and a glossary of 33 terms <a class="ref" href="#source-1">[1]</a>. Sclar and co-authors showed that prompt formatting alone (separators, letter case, spacing) can change the accuracy of the LLaMA-2-13B model by as much as 76 percentage points, and that the sensitivity does not disappear with larger models or after tuning <a class="ref" href="#source-42">[42]</a>. This is an argument for testing a prompt on your own cases rather than learning one “best” form by heart.

      **On role and persona.** Zheng and co-authors tested 162 roles on four model families and 2,410 questions. Adding a persona to the system prompt did not improve results, and automatically choosing the best role worked roughly as well as picking at random <a class="ref" href="#source-11">[11]</a>. A team from Wharton, with six models and two difficult knowledge tests, found no consistent benefit from an expert persona. An expert from the wrong field sometimes lowered the score <a class="ref" href="#source-12">[12]</a>. Kim and co-authors recorded worse reasoning because of a role in 7 out of 12 datasets <a class="ref" href="#source-43">[43]</a>, and Hu and co-authors describe that a persona improves style and alignment with expectations but lowers accuracy <a class="ref" href="#source-44">[44]</a>. I did not find a study that tested personas of famous people.

      **On prohibitions.** Mann and co-authors described an “ironic rebound” effect: the command “don't mention X” can increase the chance that X appears, and the effect grows with the amount of text after the instruction. Repeating the prohibition helps <a class="ref" href="#source-14">[14]</a>. This is a preprint, and there is no large study on the newest models comparing a prohibition with a positive wording. The rule “say what to do” is above all a recommendation from model vendors, based on their own tests <a class="ref" href="#source-3">[3]</a><a class="ref" href="#source-13">[13]</a>.

      **On long conversations.** Laban and co-authors ran more than 200 thousand simulated conversations with 15 models. A request split over several turns gave results on average 39% worse than the same request in a single message. Aptitude itself fell by 16%, and unreliability rose by 112%. GPT-4o scored 93 points in one turn and 59.1 in many. Summarising all the details in the last turn raised the score to 76.6. A temperature of 0 did not help <a class="ref" href="#source-16">[16]</a>.

      <figure>
      <img src="/media/blog/how-to-write-prompts/prompts-laban-chart.svg" alt="GPT-4o score: 93 points when the whole request is in one message; 59.1 when it is split over several turns; 76.6 when all the details are summarised in the last turn" loading="lazy">
      <figcaption>Fig. 4. The same request, three ways of giving it. GPT-4o in the study by Laban and co-authors <a class="ref" href="#source-16">[16]</a>.</figcaption>
      </figure>

      Liu and co-authors showed that a model makes best use of information from the beginning and end of the context, and worst use of the middle <a class="ref" href="#source-45">[45]</a>. In the NoLiMa test, at 32 thousand tokens 11 out of 13 models fell below half the score they achieved with a short context <a class="ref" href="#source-46">[46]</a>. Chroma's report shows the same on 18 models and adds that passages similar to the answer being sought do the most harm <a class="ref" href="#source-23">[23]</a>.

      **On tools and lazy loading.** In Vercel's evaluation an agent without documentation solved 53% of tasks, with a skill called at the model's discretion also 53%, with a skill and an explicit instruction to use it 79%, and with about 8 KB of documentation index in AGENTS.md 100% <a class="ref" href="#source-33">[33]</a>. In the RAG-MCP paper, preselecting tools before calling the model raised accuracy from 13.62% to 43.13% and cut the prompt by half. Below about 30 tools the model usually coped in more than 90% of cases, while above about 100 failures prevailed <a class="ref" href="#source-47">[47]</a>. The specification for skills in MCP states directly that a host must not fetch a skill's files earlier than they are needed <a class="ref" href="#source-32">[32]</a>.

      **On compaction.** The ACON method reduced peak token usage by 26–54% while being more effective than other compression methods <a class="ref" href="#source-48">[48]</a>. Min and co-authors describe the risk: compression weakens the influence of recent interactions, which leads to repeating steps already done and to instability between runs <a class="ref" href="#source-35">[35]</a>.
footer: |
  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my own thoughts about prompts and notes from courses. Claude, an AI, helped me with research, checking sources, editing and graphics, and translated the text from the <a href="/blog/jak-pisac-prompty/">Polish original</a>. The illustration at the top was generated locally by the Z-Image-Turbo model. The examples and conclusions are mine, and every claim has a source in the list below.</p>

  ## Sources

  1. <span id="source-1"></span>Schulhoff et al., [“The Prompt Report: A Systematic Survey of Prompt Engineering Techniques”](https://arxiv.org/abs/2406.06608), arXiv 2024: 58 text techniques, 40 for other modalities.
  2. <span id="source-2"></span>Microsoft, [“Get started writing prompts in Microsoft 365 Copilot”](https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-writing-prompts-in-microsoft-365-copilot), updated September 2026: goal, context, source, expectations; only the goal is required.
  3. <span id="source-3"></span>Anthropic, [“Prompting best practices”](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices): the reason behind an instruction, role, examples, “Tell Claude what to do instead of what not to do”.
  4. <span id="source-4"></span>Microsoft, [“Save your favorite prompts to use again”](https://support.microsoft.com/en-us/microsoft-365-copilot/save-your-favorite-prompts-to-use-again) and [“Sharing prompts with a team”](https://support.microsoft.com/en-us/office/learn-about-copilot-prompts/sharing-prompts-with-a-team): prompts from Microsoft visible across the organisation, saved own and team prompts.
  5. <span id="source-5"></span>Microsoft Learn, [“Skills in Microsoft 365 Copilot Chat”](https://learn.microsoft.com/en-us/plugins/build-copilot-chat-skills) (GA, Premium plan), [skills in plugins](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-type-skills) and [skills in declarative agents](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/declarative-agent-skills), November 2026.
  6. <span id="source-6"></span>Brown et al., [“Language Models are Few-Shot Learners”](https://arxiv.org/abs/2005.14165), 2020: definitions of zero-shot, one-shot and few-shot.
  7. <span id="source-7"></span>Wei et al., [“Chain-of-Thought Prompting Elicits Reasoning in Large Language Models”](https://arxiv.org/abs/2201.11903), 2022.
  8. <span id="source-8"></span>Kojima et al., [“Large Language Models are Zero-Shot Reasoners”](https://arxiv.org/abs/2205.11916), NeurIPS 2022: MultiArith from 17.7% to 78.7%.
  9. <span id="source-9"></span>OpenAI, [“Reasoning best practices”](https://developers.openai.com/api/docs/guides/reasoning-best-practices): “Avoid chain-of-thought prompts”.
  10. <span id="source-10"></span>OpenAI, [“Using GPT-5.5”, prompting guide](https://developers.openai.com/api/docs/guides/prompt-guidance?model=gpt-5.5): the shortest prompt, absolute rules only for invariants, role in 1–2 sentences.
  11. <span id="source-11"></span>Zheng et al., [“When ‘A Helpful Assistant’ Is Not Really Helpful: Personas in System Prompts Do Not Improve Performances of Large Language Models”](https://arxiv.org/abs/2311.10054), Findings of EMNLP 2024.
  12. <span id="source-12"></span>Basil, Mollick et al., [“Prompting Science Report 4: Playing Pretend: Expert Personas Don't Improve Factual Accuracy”](https://arxiv.org/abs/2512.05858), arXiv 2025.
  13. <span id="source-13"></span>Microsoft Learn, [“Create effective prompts” (Security Copilot)](https://learn.microsoft.com/en-us/copilot/security/prompting-tips), 4.06.2026: “Give positive instructions instead of ‘what not to do’”.
  14. <span id="source-14"></span>Mann et al., [“Don't Think of the White Bear: Ironic Negation in Transformer Models Under Cognitive Load”](https://arxiv.org/abs/2511.12381), arXiv 2025.
  15. <span id="source-15"></span>Anthropic, [“Effective context engineering for AI agents”](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), 29.09.2025.
  16. <span id="source-16"></span>Laban, Hayashi, Zhou, Neville, [“LLMs Get Lost In Multi-Turn Conversation”](https://arxiv.org/abs/2505.06120), arXiv 2025.
  17. <span id="source-17"></span>White et al., [“A Prompt Pattern Catalog to Enhance Prompt Engineering with ChatGPT”](https://arxiv.org/abs/2302.11382), 2023: the “Flipped Interaction” pattern.
  18. <span id="source-18"></span>Chang, [“Prompting Large Language Models With the Socratic Method”](https://arxiv.org/abs/2303.08769), IEEE CCWC 2023.
  19. <span id="source-19"></span>OpenAI Cookbook, [“GPT-5 prompting guide”](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide), section “Metaprompting” (page marked as archived).
  20. <span id="source-20"></span>Anthropic, [release notes](https://platform.claude.com/docs/en/release-notes/overview) (retirement of the old Workbench and the prompt generation tools on 17.08.2026) and the [prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) with a link to the metaprompt in the Claude Cookbook.
  21. <span id="source-21"></span>AI_devs (Adam Gospodarczyk), [public repository of examples 4th-devs](https://github.com/i-am-alice/4th-devs): including `03_05_awareness` (time context and a subagent reading the profile through MCP), `01_03_mcp_native` (MCP and native tools together), `02_05_agent` (compressing history into observations), `03_01_evals` and `03_04_gmail` (Langfuse, promptfoo), `05_03_autoprompt` and `05_03_ax` (automatic prompt optimisation).
  22. <span id="source-22"></span>Google Developers Blog, [“Architecting efficient context-aware multi-agent framework for production”](https://developers.googleblog.com/architecting-efficient-context-aware-multi-agent-framework-for-production/), 4.12.2025.
  23. <span id="source-23"></span>Hong, Troynikov, Huber (Chroma), [“Context Rot”](https://www.trychroma.com/research/context-rot), 14.07.2025.
  24. <span id="source-24"></span>Anthropic, [“Prompt caching”](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): prefix order of tools, system prompt, messages.
  25. <span id="source-25"></span>Yichao “Peak” Ji, [“Context Engineering for AI Agents: Lessons from Building Manus”](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus), 18.07.2025.
  26. <span id="source-26"></span>Thariq Shihipar (Anthropic), [“Lessons from building Claude Code: prompt caching is everything”](https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything), 30.04.2026.
  27. <span id="source-27"></span>Google, [“Introducing mid-conversation instructions in the Gemini API”](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-mid-conversation-updates/), 3.12.2026.
  28. <span id="source-28"></span>Vonng, [“Aliyun CLI”](https://blog.vonng.com/en/ai/aliyun-cli/), 2.12.2026 (the reporter) and Cloud Security Alliance, [research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-alibaba-cloud-cli-agent-prompt-injection-2/), 5.12.2026.
  29. <span id="source-29"></span>Anthropic, [“Tool search tool”](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool): about 55 thousand tokens of definitions, a reduction of more than 85%, accuracy dropping above 30–50 tools.
  30. <span id="source-30"></span>Google, [“Introducing Tool Retrieval in the Gemini API”](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-tool-retrieval/), 19.11.2026.
  31. <span id="source-31"></span>Anthropic, [“Agent Skills”](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview): progressive disclosure, about 100 tokens of metadata per skill.
  32. <span id="source-32"></span>Model Context Protocol, [SEP-2640 “Skills Extension”](https://modelcontextprotocol.io/seps/2640-skills-extension), status Final, 13.09.2026, and the [list of implementations](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/implementations.md).
  33. <span id="source-33"></span>Vercel, [“AGENTS.md outperforms skills in our agent evals”](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), 27.01.2026.
  34. <span id="source-34"></span>Anthropic, [“Compaction”](https://platform.claude.com/docs/en/build-with-claude/compaction): server-side compaction.
  35. <span id="source-35"></span>Min et al., [“Towards Reliable Context Compression for Long-Horizon Agents: An Empirical Study of Execution Instability”](https://arxiv.org/abs/2608.06503), arXiv 2026.
  36. <span id="source-36"></span>Anthropic, [“Memory tool”](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool).
  37. <span id="source-37"></span>[promptfoo, documentation](https://www.promptfoo.dev/docs/intro/): open source, comparing prompts and models on a shared test set.
  38. <span id="source-38"></span>[Langfuse, observability](https://langfuse.com/docs/observability/overview): a record of the exact prompt sent to the model, can be self-hosted.
  39. <span id="source-39"></span>[LangSmith, observability](https://docs.langchain.com/langsmith/observability): call tracing, cloud and self-hosted versions.
  40. <span id="source-40"></span>[LangGraph, overview](https://docs.langchain.com/oss/python/langgraph/overview): “a low-level orchestration framework and runtime for long-running, stateful agents”.
  41. <span id="source-41"></span>[DSPy](https://dspy.ai/) (“Program, don't prompt, your LLMs”) and Khattab et al., [“DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines”](https://arxiv.org/abs/2310.03714), 2023.
  42. <span id="source-42"></span>Sclar, Choi, Tsvetkov, Suhr, [“Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design”](https://arxiv.org/abs/2310.11324), ICLR 2024.
  43. <span id="source-43"></span>Kim, Yang, Jung, [“Persona is a Double-edged Sword: Mitigating the Negative Impact of Role-playing Prompts in Zero-shot Reasoning Tasks”](https://arxiv.org/abs/2408.08631), arXiv 2024.
  44. <span id="source-44"></span>Hu, Rostami, Thomason, [“Expert Personas Improve LLM Alignment but Damage Accuracy”](https://arxiv.org/abs/2603.18507), arXiv 2026.
  45. <span id="source-45"></span>Liu et al., [“Lost in the Middle: How Language Models Use Long Contexts”](https://arxiv.org/abs/2307.03172), TACL 2024.
  46. <span id="source-46"></span>Modarressi et al., [“NoLiMa: Long-Context Evaluation Beyond Literal Matching”](https://arxiv.org/abs/2502.05167), ICML 2025.
  47. <span id="source-47"></span>Gan, Sun, [“RAG-MCP: Mitigating Prompt Bloat in LLM Tool Selection via Retrieval-Augmented Generation”](https://arxiv.org/abs/2505.03275), arXiv 2025.
  48. <span id="source-48"></span>Kang et al., [“ACON: Optimizing Context Compression for Long-horizon LLM Agents”](https://arxiv.org/abs/2510.00615), ICML 2026.
---
