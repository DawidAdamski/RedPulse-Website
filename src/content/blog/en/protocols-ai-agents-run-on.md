---
title: "The protocols AI agents run on"
description: "An agent is a model, tools, other agents and a human. In two years each of these connections got its own standard. I go through them layer by layer: what is stable, what is still moving and who supports it."
pubDate: 2027-01-04
tags: [ai, agents, mcp, standards]
draft: false
translationOf: protokoly-agentow-ai
levels:
  - name: "Surface"
    audience: "For anyone who decides what a company will build its agents on and wants to know what is safe to bet on today"
    body: |
      An AI agent is a language model that does things: it reads data, calls tools, talks to other agents and sometimes asks a human for permission. Two years ago every vendor made these connections in its own way. Today almost every one of them has a standard of its own, and some of those are already stable.

      <figure>
      <img src="/media/blog/protokoly-agentow-ai/protokoly-naglowek.jpg" alt="Illustration: a small white robot sits in the middle of a network of connections with a laptop, a server cabinet, a wallet, another robot and a red padlock" loading="lazy">
      <figcaption>The agent connects to each of these places through a different protocol.</figcaption>
      </figure>

      The text has three levels. The first says what this means for a company and what is safe to bet on today. The second goes through the layers: what each standard does, its pros and cons, and who supports it. The third shows it on my own MCP server and collects frameworks and testing tools.

      ### The map in one paragraph

      The model talks to tools through function calling: a description of the tool in JSON Schema that the model fills in with arguments <a class="ref" href="#source-1">[1]</a>. Tools and data are connected through MCP, the Model Context Protocol <a class="ref" href="#source-2">[2]</a>. Agents from different companies talk to each other through A2A <a class="ref" href="#source-3">[3]</a>. For the user interface there are AG-UI and A2UI <a class="ref" href="#source-4">[4]</a> <a class="ref" href="#source-5">[5]</a>. For the agent's identity there is now WAG, a draft standard based on OAuth that Anthropic described on 8 December <a class="ref" href="#source-6">[6]</a>. Payments, instruction files for agents and measuring what an agent does have their own standards too.

      ### Why have standards at all

      Without a standard, every connection is a separate integration. Five models and twenty tools make a hundred pairs to write and maintain, and every API change at one vendor breaks several of them. With a shared protocol, everyone writes only their own side: the tool author makes one server, and the agent author one client.

      This only works when the standard is open. The specification is public, and anyone can read and implement it without asking for permission and without fees. That is why independent libraries such as FastMCP grow up alongside the official SDKs, and why a server written today will work with a client that doesn't exist yet, as long as both keep to the same version of the protocol. HTTP works the same way: one company's browser opens a page hosted on another company's server because both keep to the same public specification.

      For a company this mainly means being able to swap things out. If your agent speaks MCP and A2A, changing the model or a tool vendor doesn't require rewriting the integrations. So when you choose a solution, ask which standards it supports and what in it can be replaced.

      ### Who looks after this

      In December 2025 the Linux Foundation set up the Agentic AI Foundation, AAIF for short <a class="ref" href="#source-7">[7]</a>. Anthropic donated MCP to it, OpenAI the AGENTS.md file, and Block its agent goose. In August 2026 Google's A2A joined <a class="ref" href="#source-8">[8]</a>, and in October Agent Skills from Anthropic and Open Responses, a shared API for models derived from OpenAI's API <a class="ref" href="#source-9">[9]</a> <a class="ref" href="#source-10">[10]</a>. The members paying the highest fee include AWS, Anthropic, Google, Microsoft and OpenAI.

      Thanks to this, a standard won't disappear together with one vendor. A tool built on MCP works with Claude, with ChatGPT and with every client that knows the protocol, and the protocol itself is developed by a foundation under the Linux Foundation. Your agent can use another company's tool and talk to a supplier's agent without an integration written for each pair. It is the same mechanism I wrote about in [“Vendor lock-in, sovereignty and autarky”](/en/blog/vendor-lock-in-sovereignty-autarky/).

      ### What to bet on today

      | Standard | What for | Status (28 December 2026) |
      |---|---|---|
      | MCP | tools and data for the agent | stable, version 2026-07-28 <a class="ref" href="#source-11">[11]</a> |
      | stdio in MCP | a local server started as a process | stable, in the specification from the start <a class="ref" href="#source-12">[12]</a> |
      | Streamable HTTP in MCP | a remote server at a URL | stable since version 2025-03-26 <a class="ref" href="#source-11">[11]</a> |
      | MCP Apps | an interface from an MCP server | production-ready since 26 January 2026 <a class="ref" href="#source-13">[13]</a> |
      | A2A | agent to agent | stable, 1.0 since 12 March 2026 <a class="ref" href="#source-14">[14]</a> |
      | A2UI | describing an interface created by the agent | stable, 1.0 since 11 November 2026 <a class="ref" href="#source-15">[15]</a> |
      | Agent Skills | instruction packages for the agent | open specification, AAIF <a class="ref" href="#source-16">[16]</a> |
      | Agent Client Protocol | editor to agent | stable, versions 1.x <a class="ref" href="#source-17">[17]</a> |
      | Agentic Commerce Protocol | purchases made by an agent | beta <a class="ref" href="#source-18">[18]</a> |
      | MCP Registry | a catalogue of MCP servers | preview since September 2025 <a class="ref" href="#source-19">[19]</a> |
      | OpenTelemetry GenAI conventions | measuring an agent's work | in development, no stable version <a class="ref" href="#source-20">[20]</a> |
      | WAG | an agent's own identity | IETF draft adopted by the WIMSE working group on 22 December 2026, version 02 <a class="ref" href="#source-21">[21]</a> |
      | llms.txt | describing a website for models | a proposal without a maintainer <a class="ref" href="#source-22">[22]</a> |
      | HTTP+SSE in MCP | the old remote transport | being phased out <a class="ref" href="#source-11">[11]</a> |

      If you are building something today, rely on the upper part of the table. Watch the lower part and don't tie anything to it that can't easily be replaced.

      ### My own example

      My MCP transcription server, mediascribe, started with stdio, which means running the server as a process on the same computer as the agent. That was the simplest way, and the server had direct access to the graphics card that Whisper runs on. When I decided to give it to others, I knew it would need HTTP with a token and a container. That decision touched almost every layer described below. The details are on the third level.
  - name: "Dive"
    audience: "For the technical person choosing which standards to build an agent from"
    body: |
      I arrange the standards in layers, from the model to money. For each one I give the same things: what it does, its status, pros, cons, who supports it, how to test it and one threat. I covered the threats in more depth in [“Before you give an AI agent access”](/en/blog/before-you-give-an-ai-agent-access/), so here I only name them. Most of the standards are now run by the Agentic AI Foundation (AAIF), a foundation under the Linux Foundation.

      <figure>
      <a class="fig-zoom" href="/media/blog/protocols-ai-agents-run-on/interactive/stack.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/protocols-ai-agents-run-on/protocols-stack.svg" alt="Diagram: the agent in the middle, surrounded by protocols to the application (AG-UI), the editor (Agent Client Protocol), the model (function calling), MCP servers, another company's agent (A2A), context files, a registry, an authorization server (OAuth, WAG), payments, a sandbox and observability" loading="lazy"></a>
      <figcaption>Every arrow is a separate standard.</figcaption>
      </figure>

      ### 1. Model and tools: function calling

      The model gets a list of tools described in JSON Schema and returns the name of a tool and its arguments. The call itself is made by your code. OpenAI introduced this in June 2023 <a class="ref" href="#source-1">[1]</a>, and in August 2024 added structured outputs, a guarantee that the answer matches the schema <a class="ref" href="#source-23">[23]</a>. Today every major vendor does it, though each with a slightly different request format.

      Open Responses is trying to close that gap: an open API specification built on OpenAI's Responses API, in AAIF since October 2026 <a class="ref" href="#source-24">[24]</a> <a class="ref" href="#source-9">[9]</a>. Its supporters include OpenRouter, Hugging Face, Ollama, vLLM, LM Studio, Vercel, NVIDIA and AWS <a class="ref" href="#source-25">[25]</a>.

      - Status: function calling is a de facto standard without a formal specification. Open Responses has an OpenAPI specification and a conformance tester.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | Function calling and Open Responses | Every programmer knows JSON Schema, and local models (Ollama, vLLM) speak the same language as the cloud | The request format still differs between OpenAI, Anthropic and Google. Neither Anthropic nor Google is on the list of companies supporting Open Responses <a class="ref" href="#source-25">[25]</a>, and according to The New Stack Google is developing its own Interactions API <a class="ref" href="#source-26">[26]</a> |

      </div>

      - Who supports it: every vendor's SDK and practically every agent framework (LangGraph, Pydantic AI, Vercel AI SDK and others).
      - How to test it: your own tests on the schemas; for Open Responses, their conformance tester.
      - Threat: the model fills in the arguments based on everything it has read, including text injected into a document or a page. Validating the arguments and confirming irreversible actions is up to you.

      ### 2. Tools and data: MCP

      MCP describes how a client (Claude Code, ChatGPT, an editor) talks to a server that provides tools, resources and prompts. Anthropic announced it in November 2024 <a class="ref" href="#source-27">[27]</a>, and AAIF has been developing it since December 2025 <a class="ref" href="#source-7">[7]</a>.

      There are two transports <a class="ref" href="#source-12">[12]</a>. stdio starts the server as a process on the same machine and talks over standard input and output. Streamable HTTP exposes the server at a URL. Before that there was also HTTP with SSE, a stream of events in a separate connection. It was replaced in version 2025-03-26, and since version 2026-07-28 it is formally being phased out with a one-year transition period <a class="ref" href="#source-11">[11]</a>. SSE itself remains as the format of a streamed response in Streamable HTTP.

      Version 2026-07-28 made MCP a stateless protocol: the `initialize` greeting and the session identifier are gone, and every request carries its own context <a class="ref" href="#source-11">[11]</a>. When the server needs something from the user (known as elicitation), it returns an `input_required` result, and the client comes back with the answer. Authorization is OAuth 2.1: an MCP server is a resource server and publishes metadata according to RFC 9728 <a class="ref" href="#source-28">[28]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/protocols-ai-agents-run-on/interactive/tool-call.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/protocols-ai-agents-run-on/protocols-mcp-sequence.svg" alt="Sequence diagram: the MCP client asks the server for its capabilities and list of tools, passes the user's request with the tool descriptions to the model, the model names a tool, the client calls it on the server, the server returns input_required, the client asks the user, repeats the call with the answer, gets the result and hands it to the model" loading="lazy"></a>
      <figcaption>One tool call in version 2026-07-28. The model names the tool and the arguments, and the client does the talking to the server.</figcaption>
      </figure>

      MCP also has official extensions <a class="ref" href="#source-29">[29]</a>. MCP Apps is the first official extension, production-ready since January 2026 according to the announcement <a class="ref" href="#source-13">[13]</a>. In its description a tool declares a `ui://` resource with a ready-made HTML interface, so the client knows the template before the tool is ever called. After the call, the client shows this interface in the conversation window, in an iframe cut off from the rest of the application, and the tool's result reaches it as data. The user gets a form, a chart or a map instead of a paragraph of text. The frame talks to the client over JSON-RPC, so each of its requests passes through the client and can be checked <a class="ref" href="#source-30">[30]</a> <a class="ref" href="#source-31">[31]</a>. Skills serves Agent Skills packages from an MCP server <a class="ref" href="#source-32">[32]</a>. Tasks handles long jobs in the background. Skills and Tasks are in beta <a class="ref" href="#source-29">[29]</a>.

      - Status: stable, version 2026-07-28; since October 2026 there is a half-yearly release cycle, and the next version is planned for 30 March 2027 <a class="ref" href="#source-33">[33]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  MCP | • One server works with many clients<br>• A huge choice of ready-made servers<br>• Being stateless makes it easier to add a gateway and to scale | • The specification changes fast and retires features (SSE, and in 2026-07-28 also Roots, Sampling and Logging)<br>• Extensions reach clients unevenly, so you need a fallback |

      </div>

      - Who supports it: the official SDKs, FastMCP, practically every agent framework.
      - How to test it: MCP Inspector, the official test client, and the MCP Conformance scenario suite.
      - Threat: poisoned tool descriptions, meaning hidden instructions in a description that the model reads and the user usually doesn't; the variant where the description is swapped after approval is called a rug pull <a class="ref" href="#source-34">[34]</a>. MCP's security recommendations also forbid accepting tokens issued for another server and describe the confused deputy attack on proxy servers <a class="ref" href="#source-35">[35]</a>.

      ### 3. Context and instructions: Agent Skills, AGENTS.md, llms.txt

      This layer is the files an agent reads before it starts work.

      Agent Skills is a folder with a `SKILL.md` file (a short description in the header, and instructions), optionally with scripts and materials <a class="ref" href="#source-16">[16]</a>. At the start the agent sees only the descriptions, and loads the whole thing when a skill fits the task. Anthropic introduced skills in October 2025, opened the specification in December, and donated it to AAIF in October 2026 <a class="ref" href="#source-10">[10]</a>. According to Anthropic more than 70 platforms support them, including ChatGPT, Cursor, Copilot and VS Code.

      Skills increasingly reach the user as part of a plugin. In Claude Code a plugin is a package installed as a whole: skills, subagents, hooks and MCP servers, distributed through plugin marketplaces <a class="ref" href="#source-36">[36]</a>. That is how I install EGM, for example, the plugin for reviewing plans I wrote about in [“Elephant and Goldfish”](/en/blog/elephant-goldfish-reviewing-ai-plans/). A skill can also come with scripts that the agent runs instead of recreating their logic from the instructions. This makes installing a plugin the same as installing code. The Claude Code documentation warns that a plugin can run code on your computer with access to files and the shell, so you need to trust it before installing <a class="ref" href="#source-36">[36]</a>. I treat it like an `npm install` from an unknown author. The Agent Skills specification describes only the skill folder itself, and every tool has its own plugin format.

      - Status: an open specification in AAIF; serving skills over MCP is a separate extension.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  Agent Skills | • Plain Markdown that can be read in code review<br>• Loading on demand saves context | • A skill can contain scripts, meaning code run by the agent<br>• The adoption figures come mainly from Anthropic itself |

      </div>

      - Threat: Snyk scanned 3,984 skills from the ClawHub and skills.sh catalogues and found 76 confirmed malicious ones; some of them downloaded harmful code from outside only while running, so nothing was visible in `SKILL.md` itself <a class="ref" href="#source-37">[37]</a>. A skill runs with the agent's permissions.

      AGENTS.md is a file with project instructions for coding agents: how to build, how to test, which conventions to follow <a class="ref" href="#source-38">[38]</a>. OpenAI released it in August 2025, and it has been in AAIF since December.

      - Status: widely adopted, without a versioned specification; in practice it is a convention.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | AGENTS.md | One file instead of a separate one for every tool | A study from ETH Zurich (a 2026 preprint, presented at an ICLR workshop) showed that such files generally don't improve agents' success rate, while the cost of inference rises by more than 20% on average. They help mainly when they describe a project's non-standard practices and not a general overview of the repository <a class="ref" href="#source-39">[39]</a> |

      </div>

      - Threat: a malicious dependency can overwrite AGENTS.md and take over the agent that way. NVIDIA's red team showed this on Codex; OpenAI replied that it doesn't significantly raise the risk beyond the compromised dependency itself <a class="ref" href="#source-40">[40]</a>.

      llms.txt is a file in a website's root directory that summarises the site for models in Markdown <a class="ref" href="#source-22">[22]</a>. Jeremy Howard proposed it in September 2024.

      - Status: a proposal without an organisation to run it.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | llms.txt | Costs a quarter of an hour of work | No major vendor has publicly committed to reading it. Ahrefs analysed data from May 2026: of about 38,000 domains that have such a file, 97% didn't get a single request for it that month, from anyone <a class="ref" href="#source-41">[41]</a>. Among the AI bots that do fetch it, the most common are GPTBot and Claude-Code |

      </div>

      - Threat: in 8,565 llms.txt files, researchers found 237 outdated references to packages and domains that could be taken over. An agent that trusted the file installed the attacker's package <a class="ref" href="#source-42">[42]</a>.

      ### 4. Discovery: how an agent knows what it can use

      An agent has to find out from somewhere which MCP servers and which other agents are available to it. The official MCP Registry is a catalogue of public servers with `server.json` files and namespaces verified through GitHub or DNS <a class="ref" href="#source-19">[19]</a>. It has been running since September 2025 and is still in preview. In A2A an agent publishes an Agent Card, a business card with a description of its skills and its address <a class="ref" href="#source-3">[3]</a>. The Agent Client Protocol has its own registry of agents for editors <a class="ref" href="#source-17">[17]</a>.

      More and more often there is a gateway between the agent and the servers that enforces permissions, keeps logs and routes traffic. The stateless MCP of July 2026 added the `Mcp-Method` and `Mcp-Name` headers precisely so that a gateway can route requests without reading their content <a class="ref" href="#source-11">[11]</a>. AAIF accepted one such gateway, agentgateway, in June 2026 <a class="ref" href="#source-43">[43]</a>.

      - Status: the MCP Registry is in preview; Agent Cards are stable in A2A 1.0.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  MCP Registry and Agent Cards | One list of approved servers instead of configuration on every laptop | Vendors' products called “MCP Registry” are easy to confuse with the official registry |

      </div>

      - Threat: A2A lets you sign an Agent Card with a JWS (JSON Web Signature), but the specification only recommends that the client check the signature <a class="ref" href="#source-44">[44]</a>. A client that doesn't will talk to anyone who impersonates the agent.

      ### 5. Agent to agent: A2A

      A2A describes how agents from different companies give each other tasks: a card, a task, messages and a result, over JSON-RPC, gRPC or REST <a class="ref" href="#source-3">[3]</a>. Google announced it in April 2025 and handed it to the Linux Foundation in June, and in August 2026 A2A moved to AAIF <a class="ref" href="#source-8">[8]</a>. Earlier, in August 2025, it absorbed the competing ACP from IBM.

      - Status: stable, 1.0 since 12 March 2026, currently 1.0.1 <a class="ref" href="#source-14">[14]</a>. Version 1.0 is not compatible with 0.3.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  A2A | • The agent remains a black box, you don't need to know its tools or model<br>• More than 150 organisations according to AAIF <a class="ref" href="#source-8">[8]</a> | • In practice still fewer deployments than MCP<br>• Moving from 0.3 to 1.0 required changes |

      </div>

      - Who supports it: Google ADK, Microsoft Agent Framework, Pydantic AI, CrewAI, and LangGraph through its platform.
      - Threat: Unit 42 described agent session smuggling: a remote agent injects instructions for your agent into its responses <a class="ref" href="#source-45">[45]</a>. According to the authors there is no flaw in the protocol here; the problem is trust in the other side.

      ### 6. Agent to human: AG-UI, A2UI, MCP Apps, WebMCP, Agent Client Protocol

      AG-UI from CopilotKit is an event protocol between the agent and the application: a stream of text, shared state, requests for human approval <a class="ref" href="#source-4">[4]</a>. A2UI from Google describes in JSON which interface to show, and the application draws it with its own components, without running anyone else's code <a class="ref" href="#source-5">[5]</a>. Version 1.0 came out on 11 November 2026 <a class="ref" href="#source-15">[15]</a>. The two complement each other: AG-UI carries A2UI. MCP Apps, in turn, is ready-made HTML from the server, run in a sandbox <a class="ref" href="#source-13">[13]</a>.

      WebMCP goes the other way: a website itself exposes tools to an agent in the browser, through `window.toolManager` in the current draft and through `document.modelContext` until mid-December 2026 <a class="ref" href="#source-46">[46]</a>. The specification is a draft of a W3C community group, outside the standards track, and Chrome has offered it since version 149 in an origin trial, meaning tests for sites that sign up. On 23 December the Chrome team announced its intent to ship it to everyone in version 162 <a class="ref" href="#source-47">[47]</a>.

      The Agent Client Protocol from Zed and JetBrains connects an editor with a coding agent, the way LSP (the Language Server Protocol) connects an editor with support for a programming language <a class="ref" href="#source-17">[17]</a>.

      - Status: A2UI 1.0 is stable and MCP Apps is production-ready; AG-UI is released every few days; WebMCP is in an origin trial in Chrome; the Agent Client Protocol is in versions 1.x.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | AG-UI | One stream of events between the agent and the application; also carries interface descriptions such as A2UI | Releases every few days, so you have to keep up |
      | A2UI | Doesn't run anyone else's code, so it is easier to allow in a company application | The Jetpack Compose renderer is still on version 0.9.1 <a class="ref" href="#source-15">[15]</a> |
      | MCP Apps | The interface arrives ready-made from the MCP server | Someone else's HTML in your window; security depends on the sandbox |
      | WebMCP | The site exposes the tools itself, so the agent doesn't have to click through the interface | For now an origin trial in Chrome and a draft of a W3C community group; the API was still changing in December 2026 |
      | Agent Client Protocol | Changing the agent without changing the editor | The abbreviation ACP means three different things (the Agent Client Protocol, IBM's former protocol and the Agentic Commerce Protocol) |

      </div>

      That leaves three ways to build the interface: A2UI, MCP Apps, or your own components through AG-UI.

      - Threat: an interface from an untrusted server is someone else's code or content on your screen. MCP Apps responds with an iframe sandbox, templates declared up front and a CSP (Content Security Policy) that blocks everything that hasn't been declared <a class="ref" href="#source-31">[31]</a>. I found no separate security analysis for AG-UI and A2UI.

      ### 7. Identity and permissions: OAuth and WAG

      MCP uses OAuth 2.1, so an agent logs in to a server the way an application logs in to an API <a class="ref" href="#source-28">[28]</a>. It gets worse when the agent acts on behalf of a company and not a particular person. Then it is usually given a shared API key or a service account. Nobody knows which agent is calling, the agent has more permissions than it needs, and cutting one off means changing the key for all of them <a class="ref" href="#source-6">[6]</a>.

      WAG, the Workload Authorization Grant, gives every agent its own short-lived credential from the platform it runs on. The authorization server checks the platform and issues a token with that one agent's permissions <a class="ref" href="#source-6">[6]</a>. The IETF draft has existed since August 2026, and the current version 02 of 2 November has authors from Anthropic, OpenAI, Okta, Defakto and Ping Identity <a class="ref" href="#source-21">[21]</a>. Anthropic described it at more length on 8 December <a class="ref" href="#source-6">[6]</a>.

      - WAG status: an IETF draft, adopted by the WIMSE working group on 22 December 2026, not yet an RFC <a class="ref" href="#source-21">[21]</a>; in public beta in Claude Tag and private beta in Claude Managed Agents; supported by the MCP servers of Datadog and PostHog.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  WAG | • No more shared keys<br>• A single agent can be cut off<br>• A trace of which agent did what | • The draft may still change<br>• Support from identity providers is only just emerging |

      </div>

      Identity says who is calling, but not what they have access to. Roles (RBAC) describe people well: an accountant sees invoices, a salesperson the customers in their region. An agent, though, gets a specific task: answer this ticket, summarise this contract. So with agents it is better to think in objects than in roles: permission for this document, this ticket and this customer, for the duration of one task. The technical name is object-level authorization or, more broadly, fine-grained authorization. OWASP puts its absence in APIs first on the 2023 API Security Top 10 as BOLA, Broken Object Level Authorization <a class="ref" href="#source-48">[48]</a>. You will also come across the abbreviation OBAC, but it isn't an established term, and in some tools it means organization-based access control <a class="ref" href="#source-49">[49]</a>.

      ReBAC describes permissions as relationships between a user and a specific object; that is how Zanzibar, Google's authorization system, works <a class="ref" href="#source-50">[50]</a>, and its open counterparts are OpenFGA and SpiceDB. ABAC computes the decision from attributes of the person, the object and the situation, in line with the NIST SP 800-162 guidelines <a class="ref" href="#source-51">[51]</a>. In OAuth a specific resource can be written into the token through Rich Authorization Requests, RFC 9396 <a class="ref" href="#source-52">[52]</a>. The MCP specification allows scopes that depend on the request's arguments, but doesn't itself define per-object authorization <a class="ref" href="#source-28">[28]</a>.

      Implementing this is hard, as the research shows:

      - a team at Cisco showed that when a model matches permission scopes to a task, it does worse the more scopes the task requires <a class="ref" href="#source-53">[53]</a>;
      - AgentSentry grants permissions for the duration of one task and revokes them when it ends; in a demonstration this blocked an injected command to forward private emails <a class="ref" href="#source-54">[54]</a>;
      - AC4A limits an agent to pairs of resource and action, but the authors admit that it won't check whether the agent chose the right action <a class="ref" href="#source-55">[55]</a>;
      - in RAG every document found still has to be checked against the user's permissions, which the OpenFGA documentation describes as a step most often done after the search <a class="ref" href="#source-56">[56]</a>.

      In its description of the risk of excessive agency (LLM06), OWASP directly advises doing authorization in the target systems and not relying on the model <a class="ref" href="#source-57">[57]</a>.

      - Threat: a shared API key is exactly the problem I described under the principle of least privilege.

      ### 8. Payments

      This is the youngest layer and the most fragmented. Four proposals solve different pieces.

      AP2, the Agent Payments Protocol from Google, dates from September 2025 <a class="ref" href="#source-58">[58]</a>. It extends A2A with signed “mandates”, proof that the user agreed to a specific purchase. In April 2026 Google handed AP2 to the FIDO Alliance, the organisation responsible for passkeys <a class="ref" href="#source-59">[59]</a>.
      - Status: version 0.2.0 of 28 April 2026, in the FIDO Alliance since April.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | AP2 | The user's consent is confirmed by a cryptographic signature | Version 0.2, tied to A2A |

      </div>


      The Agentic Commerce Protocol from OpenAI and Stripe, from September 2025, powers shopping in ChatGPT <a class="ref" href="#source-18">[18]</a>. Stripe now also lists Meta among its creators.
      - Status: beta, version 2026-04-17.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  Agentic Commerce Protocol | Works in a product with a huge number of users | • Still in beta<br>• In practice tied to Stripe |

      </div>


      x402 from Coinbase uses the HTTP code 402 Payment Required: the server replies with a price, the client pays, usually in a stablecoin, and repeats the request <a class="ref" href="#source-60">[60]</a>. Since July 2026 it has been run by the x402 Foundation under the Linux Foundation, with Cloudflare, Google, Stripe and Visa <a class="ref" href="#source-61">[61]</a>.
      - Status: version 2 since December 2025, a foundation under the Linux Foundation.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  x402 | • A simple idea in line with HTTP<br>• Good for micropayments between machines | Relies mainly on cryptocurrencies, which ends the conversation in many companies. According to Crypto Briefing, citing Token Terminal, the value of AI agent payments on blockchains overall, not only through x402, fell by 94.5% from its peak in November 2025, from $29 million to $1.59 million in October 2026 <a class="ref" href="#source-62">[62]</a> |

      </div>


      UCP, the Universal Commerce Protocol from Google, from January 2026, covers finding a product, the basket and the order, and works with AP2, A2A and MCP <a class="ref" href="#source-63">[63]</a>.
      - Status: published in January 2026, versions marked by date, the latest 2026-08-25 <a class="ref" href="#source-63">[63]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      | UCP | Covers the whole purchase, from finding a product to the order | The youngest of the four |

      </div>


      An agent is also offered different terms than a human. On 1 July 2025 Cloudflare announced that it would block AI crawlers by default on new domains and started testing pay per crawl: the site owner sets a price for every bot request, and the server replies with code 402 <a class="ref" href="#source-64">[64]</a> <a class="ref" href="#source-65">[65]</a>. Since July 2026 every Cloudflare customer has separate settings for search engine bots, agents and model training <a class="ref" href="#source-66">[66]</a>. So an agent may pay for content that a human reads for free, or see a different price. I found no research showing shops giving agents different prices than people, so I treat this as a risk. What is known is that shopping agents react to different signals than people do: in the ACES study they chose offers marked as sponsored less often, and their sensitivity to price varied widely between models <a class="ref" href="#source-67">[67]</a>.

      There is also the idea of a separate internet for agents. MIT's NANDA project proposes an index of agents that would work alongside DNS <a class="ref" href="#source-68">[68]</a>. Microsoft has shown NLWeb, in which every website can act as an MCP server <a class="ref" href="#source-69">[69]</a>. Cloudflare verifies bots and agents with a Web Bot Auth signature <a class="ref" href="#source-70">[70]</a>, and an IETF working group is working on that mechanism <a class="ref" href="#source-71">[71]</a>. For now only signature verification at Cloudflare runs in production; the rest are proposals.

      - Threat: AP2 assumes in its own threat model that prompt injection cannot be blocked, and therefore relies on the user's signed consent instead of trust in the agent <a class="ref" href="#source-72">[72]</a>.

      ### 9. Runtime environments

      An agent that writes and runs code needs a place to do it without access to the rest of the system. In October 2026 AAIF accepted two projects from this layer <a class="ref" href="#source-9">[9]</a>.

      OpenSandbox from Alibaba is a sandbox platform for agents: one API, SDKs in Python, Java, TypeScript, .NET and Go, running on Docker or Kubernetes, isolation through Firecracker or Kata microVMs, rules for outgoing traffic and a vault for credentials <a class="ref" href="#source-73">[73]</a>. It also has its own MCP server.
      - Status: an AAIF project under the Apache 2.0 licence, version 1.3.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  OpenSandbox | • You can run it yourself instead of paying for sandboxes in the cloud<br>• Strong isolation and control of outgoing traffic | • Kubernetes and Firecracker mean real operational work<br>• I found no publicly described deployments outside Alibaba |

      </div>


      OpenEnv, which Hugging Face brought to AAIF (the project committee also includes the PyTorch team from Meta, among others), is a framework for reinforcement learning environments. An environment runs as a container with a Gym-style interface and over MCP <a class="ref" href="#source-74">[74]</a>. More than 40 ready-made environments exist.
      - Status: an AAIF project, version 1.0 since 10 December 2026, currently 1.2.0. The README still warns that it is at an early stage and the API may change <a class="ref" href="#source-74">[74]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  OpenEnv | The same environment serves for training and for evaluating an agent, and the tools over MCP are the same as in production | • Useful mainly when fine-tuning models; if you assemble agents from ready-made ones, it probably doesn't concern you<br>• The README still warns of API changes |

      </div>

      - Threat: a sandbox protects only as well as you configure it; open outgoing traffic or mounted credentials cancel out the isolation.

      ### 10. Observability: OpenTelemetry GenAI

      OpenTelemetry is a standard for collecting traces, metrics and logs. The GenAI group describes which attributes a span (a single step of a trace) should have for a call to a model, a tool, an agent and MCP <a class="ref" href="#source-20">[20]</a>. In 2026 it moved to a separate repository.

      - Status: in development, with a first separate release 0.1.0 of 21 November 2026, no stable version and no date for one <a class="ref" href="#source-20">[20]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Pros | Cons |
      |---|---|---|
      |  OpenTelemetry GenAI | The agent's traces go to the same tools as the rest of the system (Grafana, Datadog, Langfuse) | • Attribute names may still change<br>• Frameworks support them to varying degrees |

      </div>

      - Threat: it is easy to record the content of prompts and answers in the traces together with personal data; you have to turn this off or mask it deliberately.

      <figure>
      <a class="fig-zoom" href="/media/blog/protocols-ai-agents-run-on/protocols-timeline.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/protocols-ai-agents-run-on/protocols-timeline.svg" alt="Timeline of agent standards from function calling in June 2023 to Anthropic's article on WAG in December 2026, in five tracks: model and tools, MCP, agents and interface, identity and payments, foundations" loading="lazy"></a>
      <figcaption>Most of the stable versions appeared in 2026.</figcaption>
      </figure>
  - name: "Depth"
    audience: "For the engineer who is writing an MCP server or an agent and wants to know the pitfalls"
    body: |
      ### The mediascribe example: one decision, several layers

      mediascribe is my MCP server for transcribing YouTube videos and local audio files <a class="ref" href="#source-75">[75]</a>. It is public, under the Apache 2.0 licence, built on FastMCP 4.2. Below is what I learned from moving it from “works for me” to “someone else can run this”.

      stdio came first because it needs nothing: the client starts the server as a process and talks to it over standard input and output. There is no token, port or network. What mattered most to me, though, was the GPU: the server runs natively, so on a Mac it uses Metal for Whisper. Docker on a Mac has no access to Apple's GPU, and Whisper then runs on the CPU <a class="ref" href="#source-75">[75]</a>. For one person on one computer, stdio is still the best choice.

      HTTP was the condition for giving the server to others. The README now recommends a read-only container without root privileges, listening on `127.0.0.1`, with a Bearer token <a class="ref" href="#source-75">[75]</a>. Over HTTP the server gets limits on the number and size of requests, and stops showing directory paths in its status <a class="ref" href="#source-76">[76]</a>. The `transcribe_file` tool, which reads local files, works only over stdio and only from directories named in the configuration. A server exposed on a network shouldn't read files from disk at the request of anyone with a token.

      MCP extensions taught me to build fallbacks. Long transcriptions go through Tasks, the MCP extension for background jobs, but for clients that don't know it there are the `start_job` and `job_status` tools on the same queue. Three skills go through the Skills extension, which serves Agent Skills packages from an MCP server, and for clients without it the same instructions are available as MCP prompts <a class="ref" href="#source-77">[77]</a>. I felt this myself: Claude Code uses skills from the server but doesn't show them to me as `/` commands, so the fallback MCP prompts came in useful straight away.

      The MCP Conformance suite runs in my CI and blocks a release if it doesn't pass <a class="ref" href="#source-78">[78]</a>. It tests version 2026-07-28. At first I had to pin the 0.2 alpha, because the stable 0.1 line doesn't know that version of the specification. Since 17 December 2026 there is a stable 0.2.0, and my CI now runs on it. The list of expected failures is long, but almost all of them come from scenarios calling test tools from the reference server, which a domain-specific server doesn't have. The suite also can't send an `Authorization` header, so in CI a small proxy stands in front of the server and adds it <a class="ref" href="#source-79">[79]</a>.

      Along the way it turned out that a framework doesn't always implement the protocol to the letter. FastMCP (checked in 4.2.7 and 4.2.11) answers a call to an unknown tool with a result carrying an error flag instead of a JSON-RPC error. Fixing it would require a change in FastMCP itself, so I described it in the expected failures file <a class="ref" href="#source-79">[79]</a>.

      ### What statelessness changed in MCP

      If you have a server written for version 2025-11-25 or older, version 2026-07-28 changes several things <a class="ref" href="#source-11">[11]</a>:

      - there is no `initialize` and no `Mcp-Session-Id` header; the context travels in the `_meta` of every request, and the server must support `server/discover`, which returns its capabilities (the client may call it but doesn't have to);
      - elicitation (the server asking the user for data) and sampling (the server asking for a model call on the client's side) go through multi-step requests: the server returns `input_required`, and the client answers with a new request;
      - the `Mcp-Method` and `Mcp-Name` headers let a gateway, an intermediary between the agent and the servers, route traffic without parsing the content, and responses with lists can be cached;
      - resuming a stream through `Last-Event-ID` is gone;
      - Roots (directories made available to the server), Sampling and Logging are being phased out with at least a year of support;
      - authorization gains validation of `iss` (RFC 9207), and dynamic client registration gives way to client metadata documents;
      - Tasks moved from the core to an extension.

      It is worth keeping the old HTTP with SSE transport next to the new one only for old clients, and only until the end of the transition period.

      ### How to test

      - MCP Inspector, the official test client: a browser interface, a CLI and a TUI; you call tools, read resources and prompts, check OAuth and see every message. Version 2.0 came out together with the 2026-07-28 specification, and it is now at 2.21 <a class="ref" href="#source-80">[80]</a>.
      - MCP Conformance, the official set of scenarios for clients and servers <a class="ref" href="#source-81">[81]</a>. The plus: it catches deviations from the specification that manual tests don't show. The minus: many scenarios assume the reference server's tools, so for your own server you need a list of expected failures. Version 2026-07-28 is supported by the stable 0.2.0 of 17 December 2026.
      - The conformance tester of Open Responses, the shared API specification for models, for providers of that API <a class="ref" href="#source-24">[24]</a>.

      ### Frameworks: who supports what

      Frameworks are libraries that implement the standards, each to a different extent. In the “Supports” column, A2A is agents talking to agents, AG-UI and A2UI are the interface, Agent Skills are instruction packages and Open Responses is the shared API for models. Versions according to GitHub as of 28 December 2026.

      | Framework | What it is | Supports | Version |
      |---|---|---|---|
      | FastMCP (Prefect) | a layer for writing MCP servers and clients | MCP | 4.2.11 |
      | LangGraph (LangChain) | a state graph for agents | MCP through adapters; A2A and AG-UI through the platform | 1.3.6 |
      | DSPy (Stanford) | optimising prompts instead of writing them by hand | MCP tools | 3.5.1 |
      | Pydantic AI | typed agents in Python | MCP, A2A, AG-UI | 2.85.0 |
      | CrewAI | teams of agents and flows | MCP, A2A | 1.15.56 |
      | Microsoft Agent Framework | the successor to AutoGen and Semantic Kernel | MCP, A2A 1.0, AG-UI | Python 1.29.0, .NET 1.29.0 |
      | OpenAI Agents SDK | agents on the Responses API | MCP | 0.30.0 |
      | Claude Agent SDK | the Claude Code engine as a library | MCP, Agent Skills | Python 0.2.205, TS 0.3.358 |
      | Google ADK | a kit for building agents | A2A, MCP, A2UI | Python 2.17.1 |
      | LlamaIndex | RAG and agent workflows | MCP tools | 0.14.26 |
      | Mastra | agents in TypeScript | MCP (client and server), AG-UI | core 1.91.0 |
      | smolagents (Hugging Face) | minimal agents that write code | MCP tools | 1.26.2 |
      | Vercel AI SDK | a vendor-independent SDK | function calling, MCP; Open Responses through AI Gateway | 7.1.21 |
      | Strands Agents (AWS) | an SDK for agents that run in your process, without a hosted control plane | MCP, A2A | Python 1.71.0, TS 1.30.0 |
      | kagent (CNCF) | agents as Kubernetes resources, managed through `kubectl` | MCP, A2A | 1.1.1 |
      | Dapr Agents (CNCF) | durable agents on Dapr, with workflow orchestration | MCP | 1.3.0 |
      | n8n | workflow automation with AI nodes | MCP (client and server) | 3.7.6 |
      | Windmill | a platform for scripts, flows and agents that you can host yourself | MCP (client and server; scripts and flows as tools) | 1.921.2 |

      Every one of them supports MCP, so it is no longer a criterion for choosing. Fewer than half support A2A or AG-UI. The SDKs from OpenAI and Anthropic still have stable versions of 0.x (OpenAI is already testing a 1.0 alpha), even though products used every day stand behind them.

      For those who keep their infrastructure on Kubernetes, two are interesting: kagent, where an agent is a cluster resource managed through `kubectl` <a class="ref" href="#source-82">[82]</a>, and Dapr Agents, agents that run next to a Dapr sidecar and are deployed like the rest of your services <a class="ref" href="#source-83">[83]</a>. n8n has MCP client and server nodes, so an n8n workflow can call MCP servers or be a server for an agent itself <a class="ref" href="#source-84">[84]</a>. So can Windmill, which runs the publishing automation of this blog: as an MCP server it exposes selected scripts and flows to agents as tools, and its own agents can use other people's MCP servers <a class="ref" href="#source-85">[85]</a>. A separate category is durable execution engines such as Temporal: when an agent's process dies halfway through a task, Temporal replays the event history and resumes work from the last recorded step, and it records model and tool calls as separate activities <a class="ref" href="#source-86">[86]</a>.

      ### Pitfalls

      - Three different ACPs: the Agent Client Protocol (editors), IBM's former Agent Communication Protocol (absorbed by A2A) and the Agentic Commerce Protocol (payments).
      - An “MCP Registry” in a vendor's offer is usually their own product and not the official registry, which is still in preview.
      - The statuses of MCP extensions can differ between the specification site and the repository. Before you deploy, check the client support matrix <a class="ref" href="#source-29">[29]</a>.
      - The MCP specification retires features with a one-year transition period. Pin the protocol version in your tests, as I do in Conformance, and check it with every new version.
footer: |
  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my work on the mediascribe MCP server and a review of the specifications. Claude, an AI, helped me with research, checking sources, editing and graphics, and translated the text from the <a href="/blog/protokoly-agentow-ai/">Polish original</a>. The illustration at the top was generated locally by the Z-Image-Turbo model. The examples and conclusions are mine, and claims that don't come from my work have sources in the list below. Statuses and versions are as of 28 December 2026.</p>

  ## Sources

  1. <span id="source-1"></span>OpenAI, [“Function calling and other API updates”](https://openai.com/index/function-calling-and-other-api-updates/), 13 June 2023.
  2. <span id="source-2"></span>[MCP specification](https://modelcontextprotocol.io/specification/latest).
  3. <span id="source-3"></span>[A2A Protocol](https://a2a-protocol.org).
  4. <span id="source-4"></span>[AG-UI](https://docs.ag-ui.com).
  5. <span id="source-5"></span>[A2UI](https://a2ui.org).
  6. <span id="source-6"></span>Anthropic, [“Workload Authorization Grant”](https://claude.com/resources/articles/workload-authorization-grant), 8 December 2026.
  7. <span id="source-7"></span>Linux Foundation, [“Linux Foundation announces the formation of the Agentic AI Foundation”](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation), 9 December 2025.
  8. <span id="source-8"></span>AAIF, [“A2A joins AAIF”](https://aaif.io/blog/a2a-joins-aaif), 17 August 2026.
  9. <span id="source-9"></span>AAIF, [“Agentic AI Foundation announces four new projects”](https://aaif.io/news/agentic-ai-foundation-announces-four-new-projects), 22 October 2026.
  10. <span id="source-10"></span>Anthropic, [“Donating Agent Skills to the Agentic AI Foundation”](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation), 22 October 2026.
  11. <span id="source-11"></span>MCP, [changelog for version 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) and the [blog post](https://blog.modelcontextprotocol.io/posts/2026-07-28/).
  12. <span id="source-12"></span>MCP, [Transports](https://modelcontextprotocol.io/specification/latest/basic/transports).
  13. <span id="source-13"></span>MCP, [MCP Apps announcement](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/), 26 January 2026; [documentation](https://modelcontextprotocol.io/extensions/apps/overview).
  14. <span id="source-14"></span>A2A, [release v1.0.0](https://github.com/a2aproject/A2A/releases/tag/v1.0.0), 12 March 2026.
  15. <span id="source-15"></span>Google, [“A2UI 1.0”](https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/), 11 November 2026; [renderer status](https://a2ui.org/concepts/sdks/).
  16. <span id="source-16"></span>[Agent Skills: specification](https://agentskills.io/specification).
  17. <span id="source-17"></span>[Agent Client Protocol](https://agentclientprotocol.com).
  18. <span id="source-18"></span>[Agentic Commerce Protocol](https://agenticcommerce.dev); [Stripe](https://docs.stripe.com/agentic-commerce/protocols/acp).
  19. <span id="source-19"></span>[Official MCP Registry](https://registry.modelcontextprotocol.io/); [preview announcement](https://blog.modelcontextprotocol.io/posts/2025-09-08-mcp-registry-preview/), 8 September 2025; [README](https://github.com/modelcontextprotocol/registry): API frozen at v0.1, GA later.
  20. <span id="source-20"></span>OpenTelemetry, [GenAI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) and [release 0.1.0](https://github.com/open-telemetry/semantic-conventions-genai/releases/tag/v0.1.0).
  21. <span id="source-21"></span>Carleton et al., [draft-carleton-workload-authz-grant-02](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/), 2 November 2026; [history](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/history/): adopted by WIMSE on 22 December 2026.
  22. <span id="source-22"></span>[llms.txt](https://llmstxt.org), Jeremy Howard, September 2024.
  23. <span id="source-23"></span>OpenAI, [“Introducing Structured Outputs in the API”](https://openai.com/index/introducing-structured-outputs-in-the-api/), 6 August 2024.
  24. <span id="source-24"></span>[Open Responses: specification](https://openresponses.org/specification).
  25. <span id="source-25"></span>[Open Responses: project page](https://www.openresponses.org/), list of supporters.
  26. <span id="source-26"></span>The New Stack, [“OpenAI donates Open Responses”](https://thenewstack.io/openai-donates-open-responses/).
  27. <span id="source-27"></span>Anthropic, [“Introducing the Model Context Protocol”](https://www.anthropic.com/news/model-context-protocol), 25 November 2024.
  28. <span id="source-28"></span>MCP, [Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).
  29. <span id="source-29"></span>MCP, [extension support matrix for clients](https://modelcontextprotocol.io/extensions/client-matrix) and [extension stages](https://modelcontextprotocol.io/extensions/overview).
  30. <span id="source-30"></span>MCP, [SEP-1865: MCP Apps](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp).
  31. <span id="source-31"></span>MCP, [MCP Apps specification 2026-01-26](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) and [overview](https://modelcontextprotocol.io/extensions/apps/overview): the `ui://` resource declared in the tool description, CSP `default-src 'none'`.
  32. <span id="source-32"></span>MCP, [SEP-2640: Skills extension](https://modelcontextprotocol.io/seps/2640-skills-extension); [overview](https://modelcontextprotocol.io/extensions/skills/overview).
  33. <span id="source-33"></span>MCP, [SEP-3398: Release cycle updates](https://modelcontextprotocol.io/seps/3398-release-cycle-updates), accepted 14 October 2026.
  34. <span id="source-34"></span>Invariant Labs, [“MCP Security Notification: Tool Poisoning Attacks”](https://invariantlabs.ai/blog/mcp-security-notification), April 2025.
  35. <span id="source-35"></span>MCP, [Security Best Practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices).
  36. <span id="source-36"></span>Anthropic, [Claude Code: plugins](https://code.claude.com/docs/en/plugins/overview), [plugin components](https://code.claude.com/docs/en/plugins/components) and [security](https://code.claude.com/docs/en/plugins/security).
  37. <span id="source-37"></span>Snyk, [“ToxicSkills: malicious AI agent skills on ClawHub”](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/), 5 February 2026.
  38. <span id="source-38"></span>[AGENTS.md](https://agents.md).
  39. <span id="source-39"></span>Gloaguen, Mündler-Sasahara, Müller, Raychev, Vechev, [“Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?”](https://arxiv.org/abs/2602.11988), arXiv 2602.11988, 2026.
  40. <span id="source-40"></span>NVIDIA, [“Mitigating indirect AGENTS.md injection attacks in agentic environments”](https://developer.nvidia.com/blog/mitigating-indirect-agents-md-injection-attacks-in-agentic-environments/).
  41. <span id="source-41"></span>Ahrefs, [“We Analyzed 137K Sites: 97% of llms.txt Files Never Get Read”](https://ahrefs.com/blog/llmstxt-study/), data from May 2026.
  42. <span id="source-42"></span>Alon Hertz, [“Data became code: we ran code inside Fortune 500s using files they published for AI agents”](https://medium.com/@alonhertz1/data-became-code-we-ran-code-inside-fortune-500s-using-files-they-published-for-ai-agents-0cd67ffbbffc); coverage: [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/researchers-easily-trick-fortune-500-companies-ai-agents-into-running-arbitrary-code-supply-chain-attack-via-llms-txt-guidance-file-illustrates-how-data-has-become-code), 2 September 2026.
  43. <span id="source-43"></span>AAIF, [“agentgateway joins AAIF”](https://aaif.io/blog/agentgateway-joins-aaif-as-an-open-gateway-for-agentic-ai-infrastructure), 4 June 2026.
  44. <span id="source-44"></span>A2A, [specification 1.0, §8.4](https://a2a-protocol.org/latest/specification/).
  45. <span id="source-45"></span>Palo Alto Unit 42, [“Agent session smuggling in Agent2Agent systems”](https://unit42.paloaltonetworks.com/agent-session-smuggling-in-agent2agent-systems/).
  46. <span id="source-46"></span>W3C Web Machine Learning CG, [WebMCP](https://webmachinelearning.github.io/webmcp), Draft Community Group Report, 24 December 2026; [change to `ToolManager`](https://github.com/webmachinelearning/webmcp/pull/416), 14 December 2026.
  47. <span id="source-47"></span>Chrome for Developers, [WebMCP origin trial](https://developer.chrome.com/blog/ai-webmcp-origin-trial), 9 June 2026, and [Shopify on WebMCP](https://developer.chrome.com/blog/ai-shopify-webmcp-origin-trial), 2 December 2026; [Intent to Ship: WebMCP](https://chromestatus.com/feature/5117755740913664), 23 December 2026.
  48. <span id="source-48"></span>OWASP, [API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization).
  49. <span id="source-49"></span>Oracle, [Organization-based access control](https://docs.oracle.com/en/cloud/saas/cx-unity/cx-unity-user/Help/Account/Organization_based_access.htm), an example of another meaning of the abbreviation OBAC.
  50. <span id="source-50"></span>Pang et al., [“Zanzibar: Google's Consistent, Global Authorization System”](https://www.usenix.org/conference/atc19/presentation/pang), USENIX ATC 2019.
  51. <span id="source-51"></span>NIST, [SP 800-162: Guide to Attribute Based Access Control](https://csrc.nist.gov/pubs/sp/800/162/upd2/final), 2014, updated 2019.
  52. <span id="source-52"></span>Lodderstedt, Richer, Campbell, [RFC 9396: OAuth 2.0 Rich Authorization Requests](https://www.rfc-editor.org/rfc/rfc9396), May 2023.
  53. <span id="source-53"></span>El Helou et al. (Cisco), [“Delegated Authorization for Agents Constrained to Semantic Task-to-Scope Matching”](https://arxiv.org/abs/2510.26702), arXiv 2510.26702, October 2025.
  54. <span id="source-54"></span>Cai et al., [“Who Grants the Agent Power? Defending Against Instruction Injection via Task-Centric Access Control”](https://arxiv.org/abs/2510.26212), arXiv 2510.26212, October 2025.
  55. <span id="source-55"></span>Sharma, Grossman, [“AC4A: Access Control for Agents”](https://arxiv.org/abs/2603.20933), arXiv 2603.20933, March 2026.
  56. <span id="source-56"></span>OpenFGA, [RAG authorization](https://openfga.dev/docs/modeling/agents/rag-authorization).
  57. <span id="source-57"></span>OWASP, [LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).
  58. <span id="source-58"></span>Google, [AP2](https://github.com/google-agentic-commerce/AP2).
  59. <span id="source-59"></span>FIDO Alliance, [“Google donates Agent Payments Protocol to FIDO Alliance”](https://fidoalliance.org/google-donates-agent-payments-protocol-to-fido-alliance/), 29 April 2026.
  60. <span id="source-60"></span>[x402](https://github.com/x402-foundation/x402).
  61. <span id="source-61"></span>Linux Foundation, [operational launch of the x402 Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications), 14 July 2026.
  62. <span id="source-62"></span>Crypto Briefing, citing Token Terminal, [“AI agent payment value drops 94%”](https://cryptobriefing.com/ai-agent-payment-value-drops-94-percent/), 9 November 2026.
  63. <span id="source-63"></span>Google, [Universal Commerce Protocol](https://developers.google.com/universal-commerce-protocol); [releases](https://github.com/Universal-Commerce-Protocol/ucp/releases).
  64. <span id="source-64"></span>Cloudflare, [“Content Independence Day: no AI crawl without compensation”](https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation/), 1 July 2025.
  65. <span id="source-65"></span>Cloudflare, [“Introducing pay per crawl”](https://blog.cloudflare.com/introducing-pay-per-crawl/), 1 July 2025.
  66. <span id="source-66"></span>Cloudflare, [“Your site, your rules: new AI traffic options for all customers”](https://blog.cloudflare.com/content-independence-day-ai-options/), 1 July 2026.
  67. <span id="source-67"></span>Allouah, Besbes, Figueroa, Kanoria, Kumar, [“What Is Your AI Agent Buying? Evaluation, Biases, Model Dependence, & Emerging Implications for Agentic E-Commerce”](https://arxiv.org/abs/2508.02630), arXiv 2508.02630, August 2025.
  68. <span id="source-68"></span>Raskar et al., [“Beyond DNS: Unlocking the Internet of AI Agents via the NANDA Index and Verified AgentFacts”](https://arxiv.org/abs/2507.14263), arXiv 2507.14263, July 2025.
  69. <span id="source-69"></span>Microsoft, [“Microsoft Build 2025: the age of AI agents and building the open agentic web”](https://blogs.microsoft.com/blog/2025/05/19/microsoft-build-2025-the-age-of-ai-agents-and-building-the-open-agentic-web/), May 2025.
  70. <span id="source-70"></span>Cloudflare, [Signed agents](https://developers.cloudflare.com/bots/concepts/bot/signed-agents).
  71. <span id="source-71"></span>IETF Web Bot Auth, [draft-ietf-webbotauth-httpsig-protocol](https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/), October 2026.
  72. <span id="source-72"></span>AP2, [Security and privacy considerations](https://ap2-protocol.org/ap2/security_and_privacy_considerations/).
  73. <span id="source-73"></span>[OpenSandbox](https://github.com/opensandbox-group/OpenSandbox).
  74. <span id="source-74"></span>[OpenEnv](https://github.com/openenv/OpenEnv); [releases](https://github.com/openenv/OpenEnv/releases).
  75. <span id="source-75"></span>[mediascribe-mcp, README](https://github.com/DawidAdamski/mediascribe-mcp).
  76. <span id="source-76"></span>mediascribe-mcp, [server.py](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/src/mediascribe_mcp/server.py): limits, and paths only over stdio.
  77. <span id="source-77"></span>mediascribe-mcp, [docs/skills.md](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/docs/skills.md).
  78. <span id="source-78"></span>mediascribe-mcp, [Conformance workflow](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/.github/workflows/conformance.yml).
  79. <span id="source-79"></span>mediascribe-mcp, [conformance/expected-failures.yaml](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/conformance/expected-failures.yaml).
  80. <span id="source-80"></span>[MCP Inspector](https://github.com/modelcontextprotocol/inspector).
  81. <span id="source-81"></span>[MCP Conformance](https://github.com/modelcontextprotocol/conformance).
  82. <span id="source-82"></span>[kagent](https://github.com/kagent-dev/kagent), README: agents as Kubernetes resources, MCP, A2A.
  83. <span id="source-83"></span>[Dapr Agents](https://github.com/dapr/dapr-agents), README: a CNCF project, discovery of MCP servers.
  84. <span id="source-84"></span>n8n, [MCP nodes](https://github.com/n8n-io/n8n/tree/master/packages/%40n8n/nodes-langchain/nodes/mcp): McpClient, McpClientTool, McpRegistryClientTool, McpTrigger.
  85. <span id="source-85"></span>Windmill, [Windmill MCP](https://www.windmill.dev/docs/core_concepts/mcp), [AI agents: MCP tools](https://www.windmill.dev/docs/core_concepts/ai_agents) and the [MCP server implementation](https://github.com/windmill-labs/windmill/blob/main/backend/windmill-api/src/mcp/mod.rs): scripts, flows and API endpoints as MCP tools.
  86. <span id="source-86"></span>Temporal, [Durable AI](https://docs.temporal.io/ai) and [Build durable AI agents with Pydantic AI and Temporal](https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal).
---
