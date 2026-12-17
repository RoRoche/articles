---
title: "Stop Documenting Architecture Manually"
description: "Why every review comment that comes back twice should become an executable rule, using ArchUnit and eorules to turn design conventions into tests that run on every build."
tags: ["Software Architecture", "ArchUnit", "Java", "Code Review", "Clean Code"]
status: draft
category: architecture
slug: stop-documenting-architecture-manually
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---

> "Please avoid setters."
>
> "This should not be static."
>
> "Can we expose this through an interface?"

You have written these comments.
You have received them too, probably in the same week.

They are useful the first time.
When they come back on every pull request, they become noise.
The problem is not that the rules are wrong.
The problem is that they are checked in the wrong place, by the wrong tool, at the wrong moment.

This article makes one claim: **as soon as a comment comes back in a review, it can become an automated rule.**

## Architecture documents rot

Most teams document their architecture in a wiki page, an ADR folder, or a diagram.
These documents are valuable to explain a decision.
They are bad at enforcing it.

A convention that lives only in a document depends on three fragile things: someone remembers it, someone reads it, and someone notices the violation.
When the team grows, or when time is short, at least one of them fails.
The document stays correct while the code drifts away from it.

Then the review becomes the enforcement mechanism.
A senior developer repeats the same reminders, and the team learns that the rules belong to a person rather than to the project.
That person becomes a bottleneck, and leaves one day, and the rules leave with them.

## The review déjà vu test

I use a simple test.
When I write a review comment, I ask myself: **have I already written this one?**

- If the comment is about the design, the behavior, or a risk, it belongs to a human review.
- If it is mechanical and I have written it before, it should be a rule.

A review should spend human attention on human judgment: does this object own the right responsibility, is this behavior tested, what could go wrong in production?
Checking for the hundredth time that a class has no setter is not a good use of that attention.

The rule of thumb is: **if a convention matters, automate it.**
If it does not matter enough to automate, ask whether it matters enough to mention.

## ArchUnit: architecture as tests

[ArchUnit](https://www.archunit.org/) is a Java library that checks the architecture of your code with plain unit tests.
It imports compiled classes, and lets you write assertions about their structure and dependencies.

Most people meet it through layered architectures:

```java
final class ArchitectureTest {

    private final JavaClasses classes = new ClassFileImporter()
        .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
        .importPackages("com.example");

    @Test
    void domainDoesNotDependOnInfrastructure() {
        ArchRuleDefinition.noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAPackage("..infrastructure..")
            .because("the domain must stay independent of technical details")
            .check(this.classes);
    }
}
```

This test runs with the rest of the suite.
A violation fails the build, with a message that explains the rule, and nobody has to remember anything.

But ArchUnit goes further than layers.
A rule can be about naming, annotations, inheritance, fields, or methods:

```java
@Test
void noManagersAllowed() {
    ArchRuleDefinition.noClasses()
        .should().haveSimpleNameEndingWith("Manager")
        .because("a manager is rarely a real object")
        .check(this.classes);
}
```

Architecture tests can protect **design habits**, not only package dependencies.
That is the idea behind my own library.

## eorules: design conventions as executable rules

[eorules](https://github.com/RoRoche/eorules) is a set of ArchUnit rules that I designed to check [Elegant Objects](https://www.elegantobjects.org/) principles.
It started from the comments I kept repeating in reviews.
Each comment became a rule:

| Review comment | Rule |
| --- | --- |
| "This class should be final or abstract." | `ClassesAreAbstractOrFinalRule` |
| "This should not be static." | `ClassesShouldHaveNoStaticMethodsRule` |
| "Please avoid getters and setters." | `ClassesShouldNotHaveGettersOrSettersRule` |
| "This private method should be another class." | `ClassesShouldNotHavePrivateMethodsRule` |
| "This field should be final." | `FieldsShouldBeFinalRule` |
| "Can we expose this through an interface?" | `PublicMethodsDeclaredInInterfacesRule` |

Using them takes one test class:

```java
final class ArchitectureTest {

    private final JavaClasses classes = new ClassFileImporter()
        .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
        .importPackages("com.example");

    @Test
    void checksThereAreNoStaticMethods() {
        new ClassesShouldHaveNoStaticMethodsRule().check(this.classes);
    }

    @Test
    void checksClassesDoNotHaveGettersOrSetters() {
        new ClassesShouldNotHaveGettersOrSettersRule().check(this.classes);
    }

    @Test
    void checksPublicMethodsAreDeclaredInInterfaces() {
        new PublicMethodsDeclaredInInterfacesRule().check(this.classes);
    }
}
```

Each rule is an `ArchRule`, so it behaves like any other ArchUnit rule.
Each one also carries a `because` clause that points to the reasoning, for example Yegor Bugayenko's article on why private methods are a missing class.
When the build fails, the developer learns **why** the rule exists, without waiting for a reviewer.

The library ships as two Maven artifacts:

- `eorules-annotations` contains the suppression annotations, and has no ArchUnit dependency, so it can live in production code;
- `eorules` contains the rules, and stays on the test classpath.

### Rules need exceptions

A rule that cannot be bypassed becomes a rule that people fight.
Frameworks need getters, serializers need setters, and a `main` method is static.

eorules lets you suppress one specific rule on a class or on a member:

```java
@SuppressEoRule("no-private-methods")
public final class Example {

    private void helper() {
        // Suppressed only for the no-private-methods rule.
    }
}
```

The annotation names the rule it suppresses.
The exception is therefore visible in the code, and it can be questioned in a review.
It turns a silent habit into an explicit decision.

## Documentation that cannot be outdated

This changes what "documenting the architecture" means.

A diagram says what the architecture was supposed to be.
A rule says what it is, because the build verifies it at every commit.
The suite of architecture tests is a **living specification**: it can be read as documentation and executed as a check.

The `because` clauses add the reasoning, and the suppressions document the exceptions.
A new team member can read the tests to learn the conventions, instead of discovering them one review comment at a time.

I still write documents, but for what a machine cannot say: the context of a decision, the alternatives that were rejected, and the trade-offs that were accepted.
The conventions that can be checked go in the tests.

## A practical loop

Here is the loop I follow in my open source projects:

1. A review comment comes back for the second time.
2. I check whether the convention can be expressed on the structure of the code: names, dependencies, modifiers, annotations, or methods.
3. If it can, I write the rule as an ArchUnit test, with a `because` clause.
4. If the existing code violates it, I fix the violations, or I suppress them explicitly with a reason.
5. The build now catches the comment, and I do not need to write it again.

Some conventions resist this loop, and that is fine.
A rule can detect a *form* of code, but not whether an object owns the right responsibility.
That question stays with the humans, and it is the one a review should focus on.

I also keep the rules scoped to the code that deserves them.
They are strict on the domain, and looser at the framework boundaries.
Starting with a few rules that the team already agrees on works better than importing a long list.
Rules that the team does not understand will be suppressed, not respected.

## Rules are a harness for agents

This matters even more with agentic development.
An agent writes code quickly, and it does not remember the review comments of last month.
It reproduces the most common shape of code, which is rarely the one your team chose.

Instructions in an `AGENTS.md` file help, but they are a request, not a guarantee.
An executable rule is different: it fails the build, with a message that tells the agent what is wrong and why.
The agent can fix the violation by itself, and iterate until the build is green.

That is a harness: a feedback loop that works the same way for a human or an agent, and does not depend on who reviews.
Combined with strong tests, such as mutation testing, architecture rules make agent-generated code easier to trust.
And the code that passes them stays readable for the humans who will take over.

## Start with your next review

You do not need to adopt a framework to start.
Open your last ten pull requests, and list the comments that appear more than once.
Pick one, and turn it into a rule.

Whether you write your own ArchUnit rules or use [eorules](https://github.com/RoRoche/eorules), the principle is the same.
Conventions that depend on memory will be forgotten.
Conventions that run in the build will be followed, or explicitly discussed.

Stop documenting architecture manually, and let your build say it.
