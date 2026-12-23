---
title: "Vendor lock-in, sovereignty and autarky: how much independence does a company need"
description: "Sovereignty is not a server in your own country, and not even governments call for autarky. What changes on 12 January 2027 and how to prepare a way out."
pubDate: 2026-12-07
tags: [sovereignty, cloud, ai, vendor-lock-in]
draft: false
translationOf: vendor-lock-in-suwerennosc-autarkia
levels:
  - name: "Surface"
    audience: "For anyone meeting the topic for the first time"
    body: |
      Every company depends on someone. On an email provider, a cloud, an accounting system and, recently, on an AI model too. Dependence itself is not the problem. The problem starts when you cannot leave, or when leaving costs more than the company is able to pay.

      This text has four levels. The first explains the terms, the second gives advice, the third shows where that advice came from, and the fourth backs it up with numbers and academic papers.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-naglowek.jpg" alt="Illustration: a small office connected by a cable to a huge server cabinet, with a red exit door and two spare servers on a shelf beside it" loading="lazy">
      <figcaption>A small company plugged into a large vendor with a single cable. Beside it, a red exit door and two spare servers on a shelf.</figcaption>
      </figure>

      Vendor lock-in is a situation in which changing vendor is so expensive or so difficult that in practice you stay, even if it has stopped paying off. An example: for years a company keeps its email, documents and calendars with one vendor. The emails can be exported, but the permissions, the document change history and the automations cannot. On top of that, there are people who know only this one tool.

      Digital sovereignty is the question of who can switch something off or change it without your consent. That is not the same as where the server stands. A data centre in Poland will not help if the company that runs it has to obey the law of another country. Nor will it help if the vendor can replace the model your assistant runs on overnight.

      Autarky is complete self-sufficiency: everything your own, from hardware to software. It sounds like the safest option, but it is the most expensive one and in practice nobody chooses it. Even countries that speak loudly about sovereignty build it on other people's chips and in cooperation with others.

      Large corporations pay a lot of money for a way out. They describe their infrastructure as code, in tools such as Terraform or Crossplane, instead of clicking it together in one vendor's console. This lets them run a hybrid cloud: some systems with one vendor, some with another, sometimes some in their own server room, and move workloads between them when the price, the law or the quality of service changes. A small company does not have to copy all of this, but the principle is the same.

      In between there is something I call a way out. You know who you depend on, you know what leaving would cost, and you have tested it before you need it. That is the realistic goal for a company, rather than cutting yourself off from everyone.

      <figure>
      <img src="/media/blog/vendor-lock-in-sovereignty-autarky/sovereignty-spectrum.svg" alt="The spectrum of dependence: dependence with no way out, a way out as the goal for a company, autarky" loading="lazy">
      <figcaption>Fig. 1. Between dependence with no way out and autarky.</figcaption>
      </figure>
  - name: "Dive"
    audience: "For business owners and administrators"
    body: |
      Six pieces of advice, from the cheapest to the hardest. At level 3 I describe where each of them came from.

      <figure>
      <img src="/media/blog/vendor-lock-in-sovereignty-autarky/sovereignty-six-tips.svg" alt="Six pieces of advice: full export, contracts, pull the plug, a pinned model, open models from trusted sources, dependence by choice" loading="lazy">
      <figcaption>Fig. 2. Six pieces of advice, from the cheapest to the hardest.</figcaption>
      </figure>

      **1. Do a full export and try to restore it somewhere else.** Take the most important system in the company, ask for a full export and open it without that system. Measure how long it took. Do it before 12 January 2027, because from that day a cloud provider in the EU may not charge fees for moving to a competitor <a class="ref" href="#source-1">[1]</a><a class="ref" href="#source-2">[2]</a>.

      **2. Review your contracts with leaving in mind.** The notice period, minimum spend commitments, penalties for early termination, the format in which you will get your data. Check these before signing, because afterwards it is too late.

      **3. Pull the plug as a test.** Take one system and ask three questions. What stops working if the vendor disappears for a week? How much data do I have on my side, and in what format? How many hours would it take to move to someone else? Since October I have been moving my own automations from n8n to Windmill in exactly this way: one workflow at a time, a test without sending anything, a comparison of the results with the old version, and only then switching n8n off. Two workflows did not move at all, because the new setup did not need them. This is a small, manual version of chaos engineering, meaning deliberately breaking a system under controlled conditions to see what happens <a class="ref" href="#source-29">[29]</a>. Netflix has been doing this automatically for more than a decade: its Chaos Monkey randomly shuts down machines and containers in production <a class="ref" href="#source-30">[30]</a>. In its full form this is work for an SRE team with a budget for such exercises. For a small company one scenario a quarter is enough, with a sheet of paper and a watch.

      **4. Pin your AI model and have your own tests.** One constant in the code with the full model name, changed only deliberately. Add a few dozen test cases of your own that you run before every model change. Without them you will hear about the change from a customer.

      **5. Download open models only from trusted sources.** A model from the producer's official account or from a well-known quantiser. I treat a model from a random account like a pull request from a stranger: I run it without tools and without secrets in the directory, and I check the licence for each model separately.

      **6. Choose your dependence deliberately instead of fighting for autarky.** My agent Hermes used to run through OpenRouter, an intermediary to models from many vendors. I switched to a Claude Code subscription: a fixed cost, one vendor. I paid for a predictable bill with interchangeability, but I left myself a way back: I keep the agents' code and configuration in my own repository, and my notes in plain Markdown files that any model can read.

      If you want to go through this advice for your own company, I do that as a diagnosis. An hour costs €90 net, and if we move on to a project, I take it off the quote.
  - name: "Depth"
    audience: "For engineers"
    body: |
      **Where advice 1 and 2 come from: the Data Act and law still in the making.** From 12.01.2027 the Data Act prohibits all charges for switching cloud provider, including the data transfer fees connected with the switch <a class="ref" href="#source-1">[1]</a><a class="ref" href="#source-2">[2]</a>. It lets you terminate a contract with at most two months' notice, gives 30 days for the move itself and at least 30 days to retrieve your data <a class="ref" href="#source-3">[3]</a>. The law removes the fee, but it will not do the export for you, and 30 days pass quickly if nobody has tried before. The Cloud and AI Development Act (CADA), the EU's law on cloud and AI, is still a draft. In November the Council was working on a compromise text that extended the period for a forced migration to another cloud from 12 to 18 months <a class="ref" href="#source-4">[4]</a>. The draft has four levels of assurance for a provider: level 1 is a self-assessment, and levels 2 to 4 require a third-party audit <a class="ref" href="#source-5">[5]</a>. In its own tenders the Commission already uses a framework with levels from SEAL-0 to SEAL-4: SEAL-2 is data sovereignty, SEAL-3 technological autonomy, SEAL-4 full sovereignty <a class="ref" href="#source-6">[6]</a>. Data residency and operation by staff from the EU, as in the AWS European Sovereign Cloud <a class="ref" href="#source-18">[18]</a>, only cover the first levels. The higher ones concern the jurisdiction of the parent company.

      <figure>
      <img src="/media/blog/vendor-lock-in-sovereignty-autarky/sovereignty-timeline.svg" alt="Timeline: Microsoft 365 outage, BIS rule, Data Act 12.01.2027, Parliament's position on CADA, planned adoption of CADA" loading="lazy">
      <figcaption>Fig. 3. What has already happened and what lies ahead <a class="ref" href="#source-1">[1]</a><a class="ref" href="#source-4">[4]</a><a class="ref" href="#source-14">[14]</a><a class="ref" href="#source-15">[15]</a>.</figcaption>
      </figure>

      **Where advice 3 comes from: cut-offs and outages really happen.** On 12 and 13 November Microsoft 365 was down for more than 12 hours in 74 countries <a class="ref" href="#source-15">[15]</a>. On 13 November Poland's deputy prime minister Krzysztof Gawkowski announced a competition for pilot deployments of open source software in local government <a class="ref" href="#source-16">[16]</a>. On 12 June the United States placed two Anthropic models, Mythos and Fable, under export controls. Meeting the new requirements at scale proved unworkable, so the company switched off public access to those models for all customers and restored it only from 1 July <a class="ref" href="#source-17">[17]</a>. On 19 November a rule appeared in the Federal Register under which data centres that provide large amounts of computing power to companies from China and several other countries need licences for advanced chips, also outside the US <a class="ref" href="#source-14">[14]</a>. Export control therefore already reaches the question of who you may rent cloud computing power to. For this reason Mohammad J Sear, former vice-chair of the Pakistan Digital Authority, advises running an exercise in which you deliberately cut off a vendor's API before someone does it for you <a class="ref" href="#source-20">[20]</a>.

      **Where advice 4 comes from: a model changes without any change in your code.** Prompts, tests and fine-tuning are calibrated for one model, and a model behind an API can change under the same name. Mohamed Shareef, former minister of state in the Maldives, described it in one sentence: “The policy has changed, but without any minister” <a class="ref" href="#source-20">[20]</a>. I have both variants myself. My receipt classifier has the model written out by its full name in a constant. The agent that tidies my notes has the alias “sonnet”, which switches itself to a newer version, so the safeguard is a review of each batch of changes as a pull request. A minimal pattern:

      ```python
      MODEL = "claude-sonnet-5-5"                    # full name, changed only in a commit
      FALLBACKS = ["mistral-small-4", "qwen3.8-27b"]  # checked against the same tests

      def choose_model(tests, run):
          for model in [MODEL, *FALLBACKS]:
              results = [run(model, t.input) == t.expected for t in tests]
              if sum(results) / len(results) >= 0.95:
                  return model
          raise RuntimeError("No model passes the regression tests")
      ```

      **Where advice 5 comes from: open weights shift trust to the repository.** On 27 November Malspark described malicious GGUF models on Hugging Face <a class="ref" href="#source-19">[19]</a>. In one campaign a chat template stored in the file's metadata adds a fake system instruction to the conversation, telling the agent to download and run a script. In the other a trojan is appended after the last tensor, and the model tells the user to paste a command into the terminal that extracts it. Licences are not obvious either. Alibaba's Qwen models are regarded as open, but Qwen3.8-27B is under Apache 2.0 while the largest Qwen3.8 has its own licence <a class="ref" href="#source-13">[13]</a>. At the beginning of December there was not a single model from the Qwen4 series on the Qwen account on Hugging Face <a class="ref" href="#source-13">[13]</a>, so open weights are a business decision that the producer can change.

      **Where advice 6 comes from: even countries do not choose autarky.** In its second AI plan Japan writes about “open sovereignty” and about avoiding excessive dependence on a single country or company while managing many models at once <a class="ref" href="#source-8">[8]</a>. Japan's Digital Agency is testing three domestic models in public administration on the domestic SAKURA cloud, in blind tests against the models it already uses <a class="ref" href="#source-12">[12]</a>, and on 18 November SAKURA signed an agreement on sovereign AI with Mitsubishi Heavy Industries <a class="ref" href="#source-11">[11]</a>. Kazakhstan is building a data centre valley on NVIDIA processors with a US export licence. When on 20 November Donald Trump threatened a “huge tax” on American companies building data centres abroad, the Kazakh AI minister replied that for now these were only statements by the US president and that the project would go ahead as planned <a class="ref" href="#source-10">[10]</a>. Poland's digital affairs minister said in Berlin on 2 November that sovereignty and international cooperation are not contradictory goals <a class="ref" href="#source-9">[9]</a>. In April the Netherlands signed a framework agreement with a European cloud provider, StackIT, with the right to terminate it if the provider passes into non-European hands <a class="ref" href="#source-28">[28]</a>. This is sovereignty in practice: managed dependence with an exit clause.
  - name: "Abyss"
    audience: "For researchers and anyone who wants to check every claim"
    body: |
      **Numbers for advice 1 and 2.** European providers have about 15% of the European cloud market, and Amazon, Microsoft and Google together 70%; the market was worth €61 billion in 2024 <a class="ref" href="#source-7">[7]</a>. These figures are from July 2025, and I did not find a newer edition of the report. Deadlines from the Data Act: two months' notice, 30 days for the switch (up to seven months if switching in that time is technically unfeasible), at least 30 days to retrieve data <a class="ref" href="#source-3">[3]</a>. In the CADA draft, migration goes from 12 to 18 months and the date of application from 12 to 18 months after entry into force <a class="ref" href="#source-4">[4]</a>. The Commission's framework: eight objectives and 48 criteria <a class="ref" href="#source-6">[6]</a>. Opara-Martins, Sahandi and Tian studied cloud lock-in from a business perspective, in a survey of 114 people. They found that the problem grows as resources move from a company's own server room to the cloud, and they point to interoperability, portability, open standards and contract terms as protection <a class="ref" href="#source-21">[21]</a>.

      <figure>
      <img src="/media/blog/vendor-lock-in-sovereignty-autarky/sovereignty-cloud-market.svg" alt="The cloud market in Europe in 2024: Amazon, Microsoft and Google 70%, European providers 15%, others 15%" loading="lazy">
      <figcaption>Fig. 4. Share of the European cloud market in 2024 <a class="ref" href="#source-7">[7]</a>.</figcaption>
      </figure>

      **For advice 3.** The Microsoft 365 outage: more than 12 hours, reports from 74 countries <a class="ref" href="#source-15">[15]</a>. The Anthropic model shutdown: from 12 June to 1 July, almost three weeks <a class="ref" href="#source-17">[17]</a>. Farrell and Newman provide the theory for these cases: states that hold power over the central nodes of global networks can turn interdependence into a tool of pressure. Their examples are the SWIFT payment system and the internet <a class="ref" href="#source-22">[22]</a>. The BIS rule <a class="ref" href="#source-14">[14]</a> applies the same mechanism to chips and rented computing power.

      **For advice 4.** Chen, Zaharia and Zou measured that GPT-4's accuracy at recognising prime numbers fell from 84% to 51% between March and June 2023, under the same model name <a class="ref" href="#source-24">[24]</a>. This is the simplest argument for having your own regression tests.

      **For advice 5.** Malspark scanned more than 3.2 million public model repositories and found five malicious models in two campaigns, with 2,428 downloads in total; the authors themselves note that downloads are not the number of victims <a class="ref" href="#source-19">[19]</a>. Wang, Zhao, Hou and Wang propose a research agenda on the LLM supply chain, from training data, through weights and tools, to deployment <a class="ref" href="#source-25">[25]</a>. Kapoor, Bommasani and co-authors propose assessing models with open weights by marginal risk, meaning what open weights add beyond the tools that already exist <a class="ref" href="#source-26">[26]</a>.

      **For advice 6.** The data centre valley in Kazakhstan: 304 MW in 2027, ultimately 1 GW. Of about 100 thousand planned NVIDIA processors, 45 thousand have a US export licence so far <a class="ref" href="#source-10">[10]</a>. In their literature review Hummel, Braun, Tretter and Dabrock show that “data sovereignty” has many divergent meanings in the literature, and that various parties claim a right to data in it, from individuals to states <a class="ref" href="#source-23">[23]</a>. The EPRS working definition describes digital sovereignty as Europe's ability to act independently in the digital world, also in cooperation with companies from outside the EU <a class="ref" href="#source-27">[27]</a>. None of these texts defines sovereignty as self-sufficiency.
footer: |
  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my LinkedIn posts from recent months. Claude, an AI, helped me with research, checking sources, editing and graphics, and translated the text from the <a href="/blog/vendor-lock-in-suwerennosc-autarkia/">Polish original</a>. The illustration at the top was generated locally by the Z-Image-Turbo model. The examples and conclusions are mine, and every claim has a source in the list below.</p>

  ## Sources

  1. <span id="source-1"></span>European Commission, [Data Act](https://digital-strategy.ec.europa.eu/en/policies/data-act): dates of entry into force and application of the regulation.
  2. <span id="source-2"></span>Bundesnetzagentur, [Data Act glossary, “switching charge”](https://www.bundesnetzagentur.de/SharedDocs/A_Z_Glossar_DataAct_ENG/S/switching-charge.html): from 12.01.2027 a ban on charges for switching provider (Article 29(1)).
  3. <span id="source-3"></span>DLA Piper, [“Cloud exit under the EU Data Act”](https://www.dlapiper.com/en/insights/publications/law-in-tech/2026/cloud-exit-under-the-eu-data-act), 7.07.2026: notice, transition and data retrieval periods.
  4. <span id="source-4"></span>Council of the EU, [Progress report 15300/26 on CADA](https://data.consilium.europa.eu/doc/document/ST-15300-2026-INIT/en/pdf), 13.11.2026: compromise text, 18 months, timetable.
  5. <span id="source-5"></span>European Parliament, [Legislative Train: Cloud and AI development act](https://www.europarl.europa.eu/legislative-train/theme-a-new-plan-for-europe-s-sustainable-prosperity-and-competitiveness/file-cloud-and-ai-development-act), updated 20.11.2026: the four levels of the “Union assurance scheme”.
  6. <span id="source-6"></span>European Commission, [“Sovereign cloud framework explained”](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en), 1.06.2026: eight objectives, 48 criteria, SEAL levels.
  7. <span id="source-7"></span>Synergy Research Group, [“European Cloud Providers' Local Market Share Now Holds Steady at 15%”](https://srgresearch.com/articles/european-cloud-providers-local-market-share-now-holds-steady-at-15), 24.07.2025: European providers' share of the cloud market.
  8. <span id="source-8"></span>Cabinet Office Japan, [“Japan's Second Artificial Intelligence Basic Plan”](https://www8.cao.go.jp/cstp/ai/ai_plan/aiplan_eng_20260714.pdf), 14.07.2026: “open AI sovereignty”, avoiding excessive dependence.
  9. <span id="source-9"></span>Polish Ministry of Digital Affairs, [“Cyfrowa suwerenność, AI i bezpieczeństwo. Polska na Digital Summit w Berlinie”](https://www.gov.pl/web/cyfryzacja/cyfrowa-suwerennosc-ai-i-bezpieczenstwo-polska-na-digital-summit-w-berlinie), 2.11.2026 (in Polish).
  10. <span id="source-10"></span>The Astana Times, [“Kazakhstan's Data Center Ambitions Come Down to Power and Water”](https://astanatimes.com/2026/11/kazakhstans-data-center-ambitions-come-down-to-power-and-water/), 30.11.2026, and Kursiv, [statement by the AI minister](https://kz.kursiv.media/en/2026-11-25/engk-yeri-ai-minister-says-trumps-remarks-wont-stall-kazakhstans-data-center-valley/), 25.11.2026.
  11. <span id="source-11"></span>SAKURA internet, [“MHI and SAKURA internet to form Strategic Alliance”](https://www.sakura.ad.jp/corporate/en/information/2026/11/18/1968226315/), 18.11.2026.
  12. <span id="source-12"></span>Digital Agency (Japan), [GENAI pilot with domestic models](https://www.digital.go.jp/en/news/7eef939d-1c58-4229-b210-7b5adc9af590), July 2026.
  13. <span id="source-13"></span>[Hugging Face, Qwen organisation](https://huggingface.co/Qwen), accessed 3.12.2026: licences of the Qwen3.8 models, no Qwen4 repositories.
  14. <span id="source-14"></span>WilmerHale, [“US Government Restricts Remote Access to Advanced AI Chips”](https://www.wilmerhale.com/en/insights/client-alerts/20261117-us-government-restricts-remote-access-to-advanced-ai-chips-and-formally-rescinds-the-ai-diffusion-rule), 17.11.2026.
  15. <span id="source-15"></span>Al Jazeera, [“Microsoft hit by global outages: What happened and why?”](https://aljazeera.com/news/2026/11/13/microsoft-hit-by-global-outages-what-happened-and-why), 13.11.2026.
  16. <span id="source-16"></span>Rzeczpospolita, [“Będzie odwrót od Microsoftu? Rząd chce tzw. otwartego oprogramowania”](https://cyfrowa.rp.pl/oprogramowanie/art45485221-bedzie-odwrot-od-microsoftu-rzad-chce-tzw-otwartego-oprogramowania), 13.11.2026 (in Polish).
  17. <span id="source-17"></span>TechCrunch, [“Trump drops restrictions on Anthropic's Mythos and Fable models”](https://techcrunch.com/2026/06/30/trump-drops-restrictions-on-anthropics-mythos-and-fable-models/), 30.06.2026.
  18. <span id="source-18"></span>AWS, [launch of the AWS European Sovereign Cloud](https://press.aboutamazon.com/de/2026/1/aws-nimmt-die-aws-european-sovereign-cloud-in-betrieb-und-kuendigt-expansion-in-europa-an), 15.01.2026 (in German).
  19. <span id="source-19"></span>Malspark, [“Malicious GGUF models on Hugging Face”](https://malspark.com/blog/malicious-gguf-models-hugging-face/), 27.11.2026.
  20. <span id="source-20"></span>GovInsider, [“Sovereign AI is about owning the prompts, data and exit routes”](https://govinsider.asia/intl-en/article/video-sovereign-ai-is-about-owning-the-prompts-data-and-exit-routes), November 2026.
  21. <span id="source-21"></span>Opara-Martins J., Sahandi R., Tian F., [“Critical analysis of vendor lock-in and its impact on cloud computing migration: a business perspective”](https://doi.org/10.1186/s13677-016-0054-z), Journal of Cloud Computing 5:4, 2016.
  22. <span id="source-22"></span>Farrell H., Newman A., [“Weaponized Interdependence”](https://doi.org/10.1162/isec_a_00351), International Security 44(1), 2019.
  23. <span id="source-23"></span>Hummel P., Braun M., Tretter M., Dabrock P., [“Data sovereignty: A review”](https://doi.org/10.1177/2053951720982012), Big Data & Society 8(1), 2021.
  24. <span id="source-24"></span>Chen L., Zaharia M., Zou J., [“How is ChatGPT's behavior changing over time?”](https://arxiv.org/abs/2307.09009), arXiv:2307.09009, 2023.
  25. <span id="source-25"></span>Wang S., Zhao Y., Hou X., Wang H., [“Large Language Model Supply Chain: A Research Agenda”](https://arxiv.org/abs/2404.12736), arXiv:2404.12736, 2024.
  26. <span id="source-26"></span>Kapoor S., Bommasani R. et al., [“On the Societal Impact of Open Foundation Models”](https://arxiv.org/abs/2403.07918), arXiv:2403.07918, 2024.
  27. <span id="source-27"></span>EPRS (T. Madiega), [“Digital sovereignty for Europe”](https://www.europarl.europa.eu/RegData/etudes/BRIE/2020/651992/EPRS_BRI(2020)651992_EN.pdf), PE 651.992, 2020.
  28. <span id="source-28"></span>DutchNews, [“Government turns to German cloud provider to cut US reliance”](https://www.dutchnews.nl/2026/04/government-turns-to-german-cloud-provider-to-cut-us-reliance/), 24.04.2026.
  29. <span id="source-29"></span>[Principles of Chaos Engineering](https://principlesofchaos.org/): definition and principles of chaos engineering.
  30. <span id="source-30"></span>Netflix, [Chaos Monkey repository](https://github.com/Netflix/chaosmonkey) (README: randomly terminating machines and containers in production) and [Wikipedia, “Chaos engineering”](https://en.wikipedia.org/wiki/Chaos_engineering) (Chaos Monkey was created in 2011).
---
