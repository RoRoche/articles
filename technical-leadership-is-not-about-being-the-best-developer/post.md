---
title: "Technical Leadership Is Not About Being the Best Developer"
description: "Why a tech lead's job is to amplify the team rather than deliver alone: coding strategically, arbitrating debt, delegating, deciding under uncertainty, and steering with DORA metrics."
tags: ["Technical Leadership", "Leadership", "Software Engineering", "Team Management", "Accelerate"]
status: draft
category: leadership
slug: technical-leadership-is-not-about-being-the-best-developer
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---

> "A good Tech Lead does not solve problems instead of others. A good Tech Lead enables others to solve problems themselves."
>
> — Myself 😉

Most of us become tech leads because we were good developers.
The promotion rewards the person who fixed the hardest bugs and knew the codebase better than anyone.

Then the trap closes.
The new lead wants to prove their legitimacy, so they take the hardest tickets, answer every question, and review every pull request.
The team delivers, the lead is exhausted, and nothing moves when the lead is on holiday.

This article is based on my talk "Code Less. Lead More." and on my experience as a tech lead.
Its message is simple: the job is not to deliver faster and alone.
The job is to be an **amplifier** for the team, a servant leader and an enabler, so that the team delivers better **without you**.

## The hero is a single point of failure

I call it the "super-developer" anti-pattern.
The tech lead positions themselves as the strongest individual contributor, and unintentionally overshadows the team.
Collective ownership and engagement drop, because why take a risk when the lead will fix it anyway?

Heroics feel productive in the short term and they do not scale.
The lead becomes a bottleneck, a single point of failure, and a ceiling on what the team can learn.
DORA's research points the same way: sustainable delivery performance relies on psychological safety and continuous learning, not on heroics.

The question I ask myself is: **is the team more autonomous because of me?**
If the answer is no, then it does not matter how good my code is.

The shift is uncomfortable, because the value is no longer what I deliver alone.
It is what the team can deliver safely, including when I am not available.
Being indispensable flatters the ego, but it is not the same as being effective.

My calendar reveals my role better than my job description.
If code consumes 90% of my time, then mentoring, architecture, and anticipation only happen in the leftover gaps, and those gaps rarely exist.
Leadership has to be planned: time for important reviews, one-to-ones, documentation, and decisions.
Otherwise, I am just a senior developer with extra meetings.

Servant leadership means removing what slows the team down.
Stabilizing a flaky CI pipeline, writing the documentation nobody wants to write, or refactoring the legacy module everybody avoids are typical examples.
It also means the lead is the first to step forward on those uncomfortable tasks.

Servant does not mean permissive.
A merge request without tests deserves explicit, pedagogical feedback.
"Temporary" technical debt that nobody tracks must be challenged with clear arguments.

## Keep coding, and choose your topics strategically

If the lead is not the best developer, should they stop coding?
No.
A lead who stops coding loses touch with the friction the team lives with, and loses credibility in design discussions.

My own rule of thumb is to keep coding at least 30% of my time.
The exact figure depends on the team and the period, and the point is to stay up to date on the codebase, the tools, and the pain.

What changes is the choice of what to code.
I do not take the heroic tickets on the critical path.
I choose topics that serve the team, such as the one that will become a **paved road**.

I distinguish **comfort coding** from **strategic coding**.
Comfort coding is what I pick because it reassures me: familiar tickets, isolated features, and tasks chosen to escape meetings.
Strategic coding covers risky technical spikes, reference implementations, production diagnostics, critical migration paths, and tooling that helps everyone.

Before taking the keyboard, I ask four questions:

1. Is the risk unusually high?
2. Will this create a reusable example?
3. Will it unblock several people?
4. Could someone else grow by doing it?

If the answer to the last one is yes, coaching that person is often more valuable than delivering a few hours earlier.

A paved road is a first implementation that shows the way:

- the first well-tested use case, with the structure we want others to follow;
- the first integration of a new tool, with its configuration and documentation;
- the first pipeline that deploys with the agreed quality gates.

The team then reuses the road instead of inventing its own path, and nobody has to be convinced by a slide deck.
The lead's code becomes a reference to copy, with the reasoning in the merge request.
This is leadership by example: visible, repeatable practices, rather than proof of personal excellence.

The hand-over matters as much as the example.
I build the first vertical slice and explain my choices, I pair on the second one with a teammate, and I only review the third.
After that, the team continues without me.
Otherwise, I did not create a standard, I created a new dependency.
I use this approach selectively, when risk, uncertainty, or the need for alignment justify a reference implementation.

To protect this time, I protect focus time and batch meetings by theme.
I also build a support circuit so that questions do not always land on me: documentation first, then a senior teammate, then a shared channel, then the lead as a last resort.
A rotating "tech duty" role helps, and it reinforces shared ownership.

## Teach instead of fixing

When someone comes with a problem, the natural reflex is to give the solution.
It is fast today, but my reasoning stays invisible, and the same person comes back with a variant next week.
The fastest fix is often the slowest system.

Coaching makes the reasoning explicit and moves ownership outward.
I replace answers with questions that transfer decision-making:

- instead of "use this pattern", I ask "what behavior are we protecting?";
- instead of "move this class", I ask "where should this responsibility live?";
- instead of "this design is wrong", I ask "which trade-off worries you most?";
- instead of "I will fix it", I ask "what would help you decide?".

Coaching does not mean that all answers are equal, and the lead can still decide.
But the first goal is to grow the team's judgment.

Knowledge also has to travel to be resilient:

- pair on unfamiliar work;
- use mob sessions for difficult decisions;
- record decisions, not every conversation;
- share short technical stories, such as a fifteen-minute experience report;
- rotate ownership deliberately, so no area becomes one person's property.

## Arbitrate the classic debates, and manage the debt

Two sentences come back in every team under pressure: "we don't have time to test" and "it's ugly, but it works".
The lead is the one who arbitrates, without being dogmatic or passive.

### "We don't have time to test"

This frames a false dichotomy between speed and quality.
The real trade-off is between short-term delivery and long-term risk exposure.
So I avoid debating coverage percentages and ask: **how are we reducing the risk of this change?**

Tests are one answer among others, next to reviews, monitoring, feature flags, progressive rollouts, and pair programming.
When time is truly constrained, we can agree on a *minimum viable quality bar*: tests on business-critical workflows, compensated by stronger reviews and monitoring.
The key is transparency, because a deferred practice is a decision that must be explicit, documented, and understood by the business.

### "It's ugly, but it works"

Behind this sentence is usually the absence of shared standards.
If the rules live in the head of the senior developers, violations are inevitable.
I prefer visible, discussable guidelines, backed by automation: linters, static analysis, and architecture tests that give objective feedback instead of personal judgment.

The goal is not architectural purity.
The goal is to preserve the team's ability to change the system safely.

### Quantify, show, negotiate

Technical debt is an invisible risk until someone makes it visible.
I handle it in three steps:

1. **Quantify it.** What does it cost in lead time, incidents, or time spent on workarounds? Tooling gives candidates, but the cost in the team's own context is what matters.
2. **Make it visible.** Track it in the backlog, in the open, next to the features, instead of in the heads of the developers.
3. **Negotiate it.** Present the options and their consequences to the product owner, and agree on a regular share of capacity for repayment.

Debt is not evil in itself.
Untracked debt is, because nobody chose to take it.

Framing matters as much as the numbers.
"The code is bad" and "we need a rewrite" do not let the organization decide.
A useful framing describes the risk created, the delivery cost, the operational impact, the options and their timing, and the cost of doing nothing.
Debt is a portfolio to manage, not a shame list.

### A frame for any trade-off

Architecture is a series of trade-offs: speed versus flexibility, simplicity versus generality, cost versus resilience, delivery versus refactoring.
Every "best practice" has a context, so I bring the discussion back to it with five questions:

- **Outcome:** what are we trying to improve?
- **Constraints:** what cannot move?
- **Risks:** what could hurt us?
- **Reversibility:** how expensive is a change of mind?
- **Review date:** when will we revisit the decision?

An easily reversible decision does not deserve three weeks of debate.
And a decision does not need to be eternal to be good today.

Not every decision needs consensus either.
A local decision belongs to its owner.
A cross-team decision requires consultation and alignment.
A high-risk decision needs an explicit authority.
Disagreement is acceptable, but ambiguity about the final decision is not.
When ownership becomes blurry, a RACI (Responsible, Accountable, Consulted, Informed) clarifies who does what, as long as it does not become bureaucracy.

## Delegate progressively and strategically

Delegation is not offloading work.
It is how a lead creates capacity, and how the team grows.
I delegate with two strategies in mind.

**To grow someone.** A developer who wants to learn a topic gets a real problem on it, with my support at the start and fewer checkpoints over time.
**To use an expertise.** When a deadline is tight and a colleague already masters the subject, that colleague is the right person, even if I would enjoy doing it myself.

A few principles make it work:

- delegate **problems, not solutions**: give the context, the need, the constraints and the expected outcome, and leave room for the assignee's ideas;
- follow up without micromanaging: stay available, set checkpoints, and give feedback after delivery;
- recognize the result publicly, so contributions become visible;
- rotate the work, so the same people do not always get the visible tasks.

Delegation is not abandonment, so I make the stages explicit:

1. **I decide, I explain.**
2. **We decide together.**
3. **You decide, I support.**
4. **You own it, I stay informed.**

Autonomy grows through these stages, without removing the safety net brutally.

The common failures are delegating tasks with the solution imposed, delegating without context, and delegating without follow-up.
Another one is delegating only when overloaded: it becomes a coping mechanism rather than a deliberate practice.

The same progression applies to technical change.
I explain the concept, demonstrate the value, support the adoption through pair programming, then step back to regular reviews.
The goal is that the practice survives my absence.

## Remove friction

A manual operation that someone repeats every week is not a detail.
It is a real software engineering cost, paid again at each repetition and by each team member.
Deploying by hand, preparing a test environment, bumping versions, or checking the same conventions in every review all qualify.

A tech lead is well placed to spot these frictions, because they see the whole team's routine.
My reflex is simple: when I do something manually for the second time, I consider scripting it.
When the whole team does it, I automate it for everyone.

- script the repeated operation, and version it with the code;
- expose it through a single, documented entry point, such as a task runner;
- move conventions from the review into the tooling (linters, formatters, architecture tests);
- make the fast path the default one, so doing the right thing costs no effort.

Every removed friction saves time, but it also removes a source of errors and a reason to skip a practice.
It is a paved road again: the easy way is also the good way.
The paved roads I build are project templates, automated quality gates, reference tests, short decision records, observability by default, and a CI that guides instead of punishing.
If following a standard means reading fifty pages and copying ten files by hand, the problem is not only cultural: the road is not paved enough.

Automation also protects human attention.
Formatting, dependencies, architecture rules, coverage thresholds, security checks, and conventions belong to the machine.
Design, behavior, risks, and clarity belong to the human review.

## Do not be the review bottleneck

A lead who must approve every change slows the team down, and turns reviews into a queue.
It is also the hero trap in disguise: quality depends on one person.

A good review has three goals:

1. **Protect.** Catch defects, risks and design drifts before they reach production.
2. **Teach.** Share the reasons behind a convention, not only the correction.
3. **Learn.** The reviewer discovers other approaches, and the author's context.

Only the first goal requires a specific person.
The other two work with any teammate, in both directions.

So I take a few steps to avoid being the single gate:

- spread the reviews across the team, and make juniors review too, since reading code is how they learn;
- automate what a machine can check, so humans focus on design and intent;
- keep changes small and well described, so anyone can review them quickly;
- document the review expectations, so they do not live only in my head.

A review is also not a remote-control session.
If I dictate every change until the code looks like what I would have written, I teach nothing.
I separate real defects, conventions decided by the team, and personal preferences, because not every difference needs a correction.

The measure of success is a review process that works the same way when I am away.

## Decide under uncertainty

A lead rarely has complete information.
Requirements move, estimates are guesses, and stakeholders want everything.

I remember an application where the product owner liked the idea of a flexible scope inside the sprint.
The flexibility only worked in one direction: new stories were added by the end of the week, but removing another one was never accepted.
Scope was flexible for additions, and rigid for subtractions.

Saying "yes" to keep the peace is not an option, because overcommitment ends in disappointment for everyone.
Hiding behind technical jargon does not help either.
What helped was to make the constraints visible: the capacity of the team, the existing debt, the quality risks, and the consequences of each choice.

When scope grows with a fixed deadline, something has to give, and I describe what:

- a higher delivery risk and less reliable estimates;
- a higher probability of incidents;
- more debt to repay later.

Then I propose options instead of a refusal: "to add this story, which one do we remove, or which date moves?"
The decision belongs to the product owner, taken with transparent information.
My responsibility is not to protect quality at all costs, but to ensure that the risk we accept is visible and intentional.

## Handle conflicts: listen, then solve problems together

Technical conflicts are rarely about technology.
Two experienced developers argue about an implementation, and behind the argument hide different standards, a need for recognition, or a missing decision framework.

I avoid two mistakes: taking sides too quickly, and hoping the conflict disappears.
I start with **listening sessions**, one on one, to understand the facts and the feelings.
Then I bring people together in **problem-solving sessions (PSS)**, a structured and blame-free format.
The same format works after an incident, to understand how the system allowed it, instead of who caused it.

In those sessions, I move the debate from opinions to criteria: readability, testability, performance, security, maintainability.
When uncertainty remains, a small experiment or proof of concept beats another hour of discussion.
The decision is made from evidence and agreed principles, not from who speaks the loudest.

## Build a culture, without preaching

The long-term ambition of a lead is a team culture.
A culture is not decreed in a document.
It is made of the practices that the team repeats when the lead is not looking.

I find that two attitudes matter most:

- **Show, do not preach.** Evangelize when it fits the problem at hand, not at every opportunity. The paved road is the best sermon: a working example people can copy, with the reasoning written down.
- **Adapt the standards to the team's constraints.** A standard imposed without context is ignored or resented. I explain why it exists, and I adjust it to the team's context, its maturity, and its deadlines. A rule that nobody can explain is ceremony.

Rituals help the culture to exist: brown bag lunches, mob programming sessions, katas, a recurring technical check-in.
I start them, and my objective is to step back and let others lead them.
If a ritual depends only on me, it is fragile.

Evangelism is not preaching.
Preaching repeats the rule, uses authority, ignores local constraints, and blames non-adoption.
Enablement explains the problem, shows a working example, removes adoption friction, gathers feedback, and adjusts the practice.
A practice is rarely rejected for lack of discipline: it may be costly, poorly tooled, or poorly understood.
A good engineering culture is not decreed, it is made practicable.

Culture is also what happens under pressure.
We say that quality matters, that ownership is shared, and that incidents are blameless.
Then deadlines come: tests are skipped, one hero fixes production, experiments are punished, and people are blamed after failures.
The lead makes these contradictions visible, and protects the behaviors the organization claims to value.

## Take responsibility for steering

An amplifier does not only work inside the team.
The lead also owns the link with the people who do not read code: product owners, managers, and executives.
Making the technical reality legible to them is part of the role.

I report on progress, risks, and needs.
I translate "we have a coupling problem" into the effect on delivery: slower changes, more incidents, higher cost.
Reporting is not counting activity.
Pull requests, story points, and coverage are local signals, but they do not tell the value.
A good update answers which risk decreased, what became faster, what remains uncertain, and which decision is needed.

I use a one-slide structure:

- **Outcome:** what changed for users or teams?
- **Evidence:** what tells us it improved?
- **Risk:** what could still derail us?
- **Decision:** what do we need from stakeholders?
- **Next:** what happens in the next cycle?

A vague risk is hard to arbitrate.
"The platform needs refactoring" expresses a technical dissatisfaction.
Compare it with a decision-ready version:

> Without this change, each new client adds two days of manual configuration and increases deployment risk.
> We can invest three weeks now, or absorb that cost for the next six months.

The management does not need to understand every class, but it needs to understand the decision.

When flexibility matters, I also commit in weeks rather than dates.
"By week 38" can be healthier than "September 17": it preserves the commitment while leaving room to organize the work around leave, surprises, and dependencies.

And I choose the signals I track with care, because a measure that becomes a target stops being a good measure.

The signals that matter to me are those that show whether the team gets better at delivering:

- the **repayment of technical debt**, which shows that capacity is protected;
- **delivery acceleration**: lead time for changes and deployment frequency;
- the **reduction of MTTR**, which shows that we recover faster from failures;
- the **change failure rate**, which shows that speed does not cost stability.

These come from the [DORA research](https://dora.dev/guides/dora-metrics/) described in *Accelerate* by Nicole Forsgren, Jez Humble, and Gene Kim.
Its central finding is that speed and stability go together, and that a small set of outcome-oriented metrics describes software delivery performance.
DORA's definitions have evolved since the book, as I detail in [Why Quality Makes You Faster](https://dev.to/roroche/why-quality-makes-you-faster-4m0k).

I use them to study trends in one team and to find constraints with the team.
I never use them to rank people or to set quotas, because that changes the incentives without improving the delivery.

Beyond DORA, I also watch signals about the health of the system rather than my personal visibility:

- decision lead time: how long does it take to decide?
- review bottlenecks: do reviews always depend on the same person?
- knowledge distribution: how many people can work on each area?
- growth of ownership: who is taking new responsibilities?
- delivery confidence: do production releases inspire more trust?

These signals are imperfect, but they are more useful than the visibility of the lead.

## Is the team stronger without you?

Technical leadership is not a promotion for the best developer.
It is a different job, with different outputs: decisions that are made well, debt that is visible, people who grow, and a culture that outlives the lead.

I like to test myself with simple questions:

- if I were away for a month, what would stop?
- who has grown on a subject this quarter, and what did I do to help?
- which debt did we make visible and repay, and which did we only talk about?
- which trade-offs did I make visible to the business?

A healthy tech lead is not the center of every flow.
They clarify the direction, grow judgment, reduce risk, connect people, explain meaning, and create room for others to take responsibility.
This posture sometimes takes more discipline than solving the problem directly, and it means accepting that others do things differently, while protecting the results that matter.

If you want to start tomorrow morning:

1. Drop one task someone else can own.
2. Choose one strategic coding contribution.
3. Turn one answer into a coaching question.
4. Record one trade-off explicitly.
5. Translate one technical risk into its impact.
6. Remove one recurring team friction.

A lead who delivers a lot alone has built a fragile team.
A lead whose team delivers better without them has done the job.
Your greatest contribution may not be the code you write, but the capability you leave behind.
