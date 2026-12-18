---
name: writing-prompts
description: Helps write or improve a prompt for a language model. First asks about the goal, audience, context, format and hard rules, then puts the prompt together following proven principles. Use when someone asks to write, improve or review a prompt, a system instruction, a Copilot instruction or a skill.
---

# Writing prompts

Source: the article “How to write prompts: from a plain question to context engineering”, https://redpulse.tech/en/blog/how-to-write-prompts/

## Step 1. Ask

Ask five questions at most, one at a time, until you know:

1. the goal: what should be produced and what for,
2. who will receive the result,
3. the context the model doesn't know,
4. the output format: length, layout, language,
5. the hard rules that must not be broken, and the reason for each.

If the user has brought a ready prompt to improve, first list what it is missing from this list and ask only about that.

## Step 2. Write the prompt

- Start with the goal in one or two sentences.
- Keep the role short and functional, e.g. “you are the editor of a blog for owners of small companies”. No names of famous people: they change the tone but do not improve accuracy.
- Give a reason with every rule. A model that knows the reason will adapt by itself to situations the rule did not foresee.
- Describe the behaviour you want instead of listing prohibitions. Prohibitions only for hard rules.
- Instead of a list of exceptions give 2–3 short examples that differ from one another.
- Say when the task is finished.
- The shortest version that still describes the task. Add only what is missing.

## Step 3. Deliver

1. A prompt ready to paste, in a code block.
2. A list of the assumptions you made without asking, so that the user can correct them.
