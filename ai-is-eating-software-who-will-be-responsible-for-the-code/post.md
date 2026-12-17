---
title: "AI Is Eating Software. Who Will Be Responsible for the Code?"
description: "Exploring the implications of AI-generated code on software ownership and accountability."
tags: ["Software Development", "Software Engineering", "AI", "Ownership", "Accountability"]
status: published
category: ai
slug: ai-is-eating-software-who-will-be-responsible-for-the-code
image: header.png
published_at: "2026.12.15"
dev_to_url: https://dev.to/roroche/ai-is-eating-software-who-will-be-responsible-for-the-code-4jgb
medium_com_url: https://medium.com/@romain.rochegude/ai-is-eating-software-who-will-be-responsible-for-the-code-romain-rochegude-197e0056d701
---

## From "Software is eating the world" to "AI is eating software"

In 2011, Marc Andreessen wrote that [software is eating the world](https://a16z.com/why-software-is-eating-the-world/).
In 2026, AI is eating software.

AI no longer just assists developers.
It can generate, test, analyze, refactor, and help maintain software.
If it can write code for us, why would companies still need engineers?

Because delegating a task is not delegating its outcome.
Let's see why with a scenario.

## The bank transfer that ran twice

> We work for a bank and ask an AI to build a bank transfer service.
> It generates 2,000 lines of code in minutes.
> The project compiles, and all the tests it wrote pass.
>
> We deploy the service to production.
>
> The next day, some transfers are processed twice.

Let's investigate, starting with the most uncomfortable question.

### Why didn't the tests catch it?

The AI wrote the code **and** the tests that validate it.
When a test failed, it could fix either one.
A green build then only proves that the code agrees with its own author's assumptions.
If the AI never thought about duplicate transfers, no test checks for them.

Two things break this loop:

- **Acceptance criteria written by a human**, before generation. For example, in Gherkin: *given a transfer request already processed, when the same request is received again, then no second transfer is made.*
- **Mutation testing**, which changes the code on purpose and checks that the tests notice. Tests that pass no matter what are tests that protect nothing.

### What was the real bug?

Duplicate transfers are an idempotence problem.
Networks fail, clients retry, messages are delivered twice.
A sound design attaches an **idempotency key** to each transfer request and refuses to process the same key twice.

An engineer who thinks about failures and retries asks this question before writing the first line.
An AI that is not asked will not necessarily raise it, and will happily deliver code that looks complete.

### Who is responsible?

Not the AI: it cannot answer for anything.
The one who is responsible is whoever decided the service was good enough to ship.
That's us, and through us, our company.

## Doing is not answering for

I think of engineering skills in three levels:

- **Level 1: producing code.** Know a language, write algorithms, implement features.
- **Level 2: designing software.** Structure a system, manage dependencies and complexity, make sound trade-offs.
- **Level 3: taking responsibility for quality.** Define requirements, verify expected behavior, identify risks, justify decisions.

AI already contributes at all three levels, architecture and quality included.
So what remains human is not *doing*, it is *being accountable*.

From the outside, you cannot tell a developer who lets the AI do the work from one who frames it.
Same tool, same screen.
The difference is who decided that the result was good.
**The accountable engineer is the one who makes that call, can explain it, and answers for it, including when something breaks at 3 a.m.**

Keeping that role requires keeping your skills.
[Research from Microsoft Research and Carnegie Mellon](https://darwinonline.github.io/en/blog/whos-flying-the-plane) suggests that the more confident people are in their own skills, the more they verify what AI produces.
Anthropic found that developers who delegate everything learn less than those who ask the AI to explain.

## Rules before the tool

In [spec-driven development](https://github.com/github/spec-kit), you write a specification first, and the AI generates code from it.
Engineers must be able to define and validate that specification, then check that the result meets it.

A useful foundation is a knowledge base of best practices, patterns, security rules, and business requirements, kept in version-controlled formats such as Markdown and Gherkin.
It gives both AI and engineers a shared reference.

Then come quality gates.
I covered the classic ones (linters, tests, mutation testing, static analysis) in [Why Quality Makes You Faster](https://roroche.github.io/articles/why-quality-makes-you-faster/).
What changes when an agent writes the code:

- Don't let it write both the code and its tests without a human check: review the tests before the code.
- Keep acceptance criteria written by a human.
- Restrict what the agent is allowed to modify.
- Describe what you expect in a machine-checkable format.

### A real case: my reports factory

I build a "reports factory" where AI agents help produce HTML reports.
Two safeguards proved decisive:

- **HTML checks and Playwright tests** that verify the pages render correctly in browsers. They stopped invalid content from being shared.
- **JSON schemas.** Each report describes its content as JSON embedded in the HTML. The schema guarantees that whatever the AI produces follows the format my management expects, whatever the agent "thinks" is fine.

In both cases, the AI did the work, but the gates, defined by me beforehand, decided whether it was good.

## Final thoughts

Writing code is becoming cheaper.
Answering for it is not.
AI can speed up production, but it cannot take an engineer's accountability away.

Engineers must keep building strong skills in architecture and quality.
That is how we stay able to say "this is good" and mean it.

The [No AI Slop manifesto](https://gist.github.com/dexhorthy/4cc96f01be5b1208519e75dad250a948) says the same thing.
It was written by the speakers and attendees of AIE Code Summit 2026: *"We own the intent, taste, and consequences of what we ship, however much AI helps us make it."*

One last thing: this article was written with Copilot's help, and I answer for every sentence.
