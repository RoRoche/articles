---
title: "100% Code Coverage Is Not Enough"
description: "Exploring the limitations of code coverage and how mutation testing reveals the true effectiveness of automated tests."
tags: ["Software Engineering", "Software Quality", "Unit Testing", "Code Coverage", "Mutation Testing"]
status: draft
category: software-engineering
slug: 100-percent-code-coverage-is-not-enough
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---

> "Program testing can be used to show the presence of bugs, but never to show their absence!"
>
> — Edsger W. Dijkstra

A green test suite is reassuring.
It can also let obvious regressions through.

I recently gave a talk titled *Your Tests Are Lying to You*, an introduction to mutation testing.
This article follows the same path: why code coverage is a weak signal, what mutation testing measures, which tools exist, and what it taught me on a real project.

## Coverage measures execution, not verification

Code coverage answers one question: **which lines did the tests run?**

It does not tell you whether anything checked the result of those lines.
A line is covered as soon as a test walks through it, with or without a meaningful assertion.

Take a rule that accepts strictly positive numbers:

```java
return number > 0;
```

A test that calls it with `1` and expects `true` covers the line.
The same test still passes if someone changes the rule to `number >= 0`, or even to `true`.

Coverage stays at 100% while the behavior is unprotected.
That is why I consider it a poor measure of test quality:

- it rewards tests that execute code and assert nothing;
- it cannot see a missing scenario, a missing boundary value, or a missing assertion;
- it turns into a vanity metric as soon as it becomes a target.

Coverage is not useless.
A line that no test ever runs is certainly not protected, so low coverage is a valid warning.
But high coverage is not evidence of protection.
It only says where the tests went.

"Tests pass, coverage is high, CI is green" tells you the code was traversed.
It does not tell you that a wrong behavior would make a test fail.

## Mutation testing changes the experiment

Mutation testing flips the question.
Instead of running the tests against the correct code, it breaks the code on purpose and checks whether the tests notice.

A tool applies a small change, called a *mutation*, to the production code:

- invert a condition (`>` becomes `<=`);
- replace a boundary (`>` becomes `>=`);
- change an arithmetic operator;
- replace a returned value with a default one;
- remove a method call.

The result is a *mutant*: a slightly wrong version of the program.
The tool then runs the tests against it.
A mutant has only two outcomes:

- **killed**: at least one test fails, so the behavior is protected;
- **survived**: every test still passes, so something is not protected.

The *mutation score* is the share of killed mutants:

```text
mutation score = killed mutants / generated mutants
```

A surviving mutant is a question, not a verdict.
Either an assertion or a scenario is missing, or the mutation does not change the observable behavior and the code may be unnecessary.

Coverage finds gaps in execution.
Mutation testing finds gaps in protection.
The two are complementary, not competing.

I developed this theme in my [mutation testing talk at Clermont'ech (in French)](https://www.clermontech.org/talks/api-hour-72/romain-rochegude-mutation-testing-quand-vos-tests-sont-mis-a-lepreuve.html).

## The tools, by language

Mutation testing is no longer a Java curiosity.
Here are the tools I know of, grouped by ecosystem.
Maintenance levels vary a lot, so check a project's activity before adopting it.

| Language or platform | Tools |
| --- | --- |
| Java and the JVM | [PIT](https://pitest.org/), [Major](https://mutation-testing.org/), [Descartes](https://github.com/STAMP-project/pitest-descartes) (a PIT engine for extreme mutations), [Arcmutate](https://www.arcmutate.com/) (commercial PIT extensions) |
| Kotlin | PIT with the Arcmutate Kotlin plugin |
| Scala | [Stryker4s](https://stryker-mutator.io/docs/stryker4s/getting-started/), [Scalamu](https://github.com/sugakandrey/scalamu) |
| JavaScript and TypeScript | [StrykerJS](https://stryker-mutator.io/docs/stryker-js/introduction/) |
| C# and F# | [Stryker.NET](https://stryker-mutator.io/docs/stryker-net/introduction/) |
| Python | [mutmut](https://github.com/boxed/mutmut), [Cosmic Ray](https://github.com/sixty-north/cosmic-ray), [mutatest](https://github.com/EvanKepner/mutatest), [MutPy](https://github.com/mutpy/mutpy) |
| PHP | [Infection](https://infection.github.io/) |
| Ruby | [Mutant](https://github.com/mbj/mutant) |
| Go | [Gremlins](https://github.com/go-gremlins/gremlins), [go-mutesting](https://github.com/zimmski/go-mutesting), [ooze](https://github.com/gtramontina/ooze) |
| Rust | [cargo-mutants](https://mutants.rs/), [Mutagen](https://github.com/llogiq/mutagen) |
| C and C++ | [Mull](https://github.com/mull-project/mull), [Dextool Mutate](https://github.com/joakim-brannstrom/dextool) |
| Swift | [Muter](https://github.com/muter-mutation-testing/muter) |
| Elixir | [Muzak](https://github.com/devonestes/muzak) |
| Haskell | [MuCheck](https://github.com/vrthra/mucheck) |
| Dart | [mutation_test](https://pub.dev/packages/mutation_test) |
| Any language | [universalmutator](https://github.com/agroce/universalmutator), a regex-based mutator |

The Stryker family covers JavaScript, TypeScript, C#, F# and Scala with a consistent experience and report format.
Some Maven projects, like mine, can even export PIT results in a Stryker-compatible format.

## A testimony from eoconfig

I use PIT on [eoconfig](https://github.com/RoRoche/eoconfig), a small Java library that models configuration as objects.
One of its classes, `OverlayConfiguration`, merges a base configuration with overriding values:

```java
final Properties props = new Properties();
props.putAll(base.properties());
props.putAll(override.properties());
return props;
```

The test checked that overriding works.
Reduced to its essence, it looked like this:

```java
@Test
void isOk() {
    MatcherAssert.assertThat(
        "A Configuration overridden contains new value for key",
        new OverlayConfiguration(
            new MapConfiguration(
                new MapEntry<>("key.test1", "value.test1"),
                new MapEntry<>("key.test2", "value.test2")
            ),
            new MapEntry<>("key.test2", "value.test2.overridden")
        ),
        new HasConfiguration(
            new HasProperty("key.test2", "value.test2.overridden")
        )
    );
}
```

The test passed and every line was covered.
Then PIT removed the call to `props.putAll(base.properties())` and **the mutant survived**.

I verified that the overriding value was present.
I never verified that the values that were not overridden were still there.
An implementation that dropped the whole base configuration would have passed.

That is a fragile test: it protected one half of the contract.
The fix took one line, an additional assertion in the matcher:

```java
new AllOf<>(
    new HasProperty("key.test1", "value.test1"),
    new HasProperty("key.test2", "value.test2.overridden")
)
```

The tests stayed green and the coverage stayed at 100%, but the mutant died.
Coverage was not wrong.
It was answering a different question.

## The mutation score is a signal, not a target

Aiming for 100% is virtuous.
It forces you to look at every surviving mutant and decide what it means.

But 100% is not an absolute target, for several reasons:

- some mutants are *equivalent*: they change the code without changing the observable behavior, so no test can kill them;
- some code is not critical enough to justify the effort of killing every mutant;
- running mutation testing is expensive, because the test suite runs many times.

The right ambition depends on how critical the code is.
A pricing algorithm, a security rule, or a financial computation deserves a very strict score.
A thin adapter or a throwaway script may not.

Use the score to start an investigation, not to chase a badge.
As anthropologist Marilyn Strathern rightly put it, in her popular formulation of Goodhart's law:

> "When a measure becomes a target, it ceases to be a good measure."

## Where I apply it now

In [Why Quality Makes You Faster](https://dev.to/roroche/why-quality-makes-you-faster-4m0k), I argued that meaningful tests and fast feedback are what let a team keep its pace.
Mutation testing is how I check that the tests are meaningful.

Today I apply it to all my projects, including my websites.
Everything I build is tested in several ways, so I run the strictest mutation testing I can wherever the tooling allows it.
Even the pipeline that publishes this article is mutation tested with Stryker, with a threshold of 95%.

I strongly recommend doing the same, especially now that AI agents write code and tests.

An agent can produce tests quickly, and it can easily produce tests that execute code without protecting it.
It can make the coverage number go up with very little effort.
When an agent is free to change the code, the tests are the harness that keeps it on track.
Mutation testing checks whether that harness would actually catch a wrong behavior.
In the agentic era, I see it as essential.

## Try it tomorrow

Keep the first step small:

1. Pick one critical module.
2. Run the mutation testing tool of your ecosystem.
3. Inspect one surviving mutant.
4. Improve the test, or simplify the code.
5. Repeat where the risk justifies it.

Don't chase 100% across the whole codebase.
Kill one meaningful mutant, then another.

Coverage tells you where the tests went.
Mutation testing tells you whether they would notice a bug.
