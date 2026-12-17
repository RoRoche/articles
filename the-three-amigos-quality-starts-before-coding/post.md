---
title: "The Three Amigos: Quality Starts Before Coding"
description: "How a three amigos workshop, Gherkin scenarios, linters, Cucumber and Karate turn a shared language into versioned specifications, automated tests, and living documentation."
tags: ["Software Engineering", "BDD", "Gherkin", "Cucumber", "Karate"]
status: draft
category: software-engineering
slug: the-three-amigos-quality-starts-before-coding
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---

Most of the defects I have seen in production did not start in the code.
They started in a conversation where two people used the same word for two different things.

A tester finds the bug, a developer fixes it, and a product owner says: "this is not what I meant."
The code was right, but for the wrong question.
Quality starts earlier than the first line of code, at the moment the team agrees on what it is building.

## From three amigos to the whole team

The *three amigos* is a short workshop that brings three perspectives around one user story:

- **Business** expresses the need and the expectations;
- **Development** evaluates the feasibility and the technical impact;
- **Testing** anticipates the edge cases and how the behavior will be validated.

The conversation clarifies the intent, lists the main use cases, and flushes out the ambiguities before they turn into rework.

Today, three is often not enough.
Our teams include more profiles: ops, UX designers, data engineers, AI experts, security specialists.
Each of them brings considerations that the other three do not see.
Ops asks how the feature will be deployed and observed.
UX asks what the user sees when it fails.
A data engineer asks where the data comes from and how fresh it must be.
An AI expert asks what happens when a model answers something unexpected.

So I see the three amigos as a **pattern rather than a headcount**.
Invite the people who hold a piece of the answer, and keep the workshop short and focused.
The more varied the points of view, the richer the specification, the test cases, and the quality of the result.

## A common language, and the bridge to DDD

The first output of the workshop is not a document.
It is a **shared vocabulary**.

If you know Domain-Driven Design, this is exactly what the *ubiquitous language* is about: the same words, with the same meaning, in conversations, in specifications, and in code.
The workshop is where that language is built and challenged.
When the business says "holiday request" and the code says `LeaveApplication`, the gap is already a risk.

The scenarios written during the workshop name the concepts of the domain, and they set the boundaries of what a word means in a given context.
That is the same reflex as a *bounded context*: if two people disagree about a term, you may have found two contexts.
The result is a vocabulary that the team can then reuse in the code, in the names of classes and methods.

## Gherkin: a precise syntax that anyone can read

To capture the agreement, we need a format that is **precise enough to be executed** and **accessible enough to be read by non-technical people**.
This is the sweet spot of Gherkin.

Gherkin is a line-oriented language, based on a small set of keywords:

| Keyword | Role |
| --- | --- |
| `Feature` | The business functionality, with a short description. |
| `Background` | The context shared by all the scenarios of the feature. |
| `Scenario` | A concrete example of behavior. |
| `Scenario Outline` and `Examples` | The same scenario, repeated with a table of data. |
| `Given` | The initial context. |
| `When` | The triggering action. |
| `Then` | The expected outcome. |
| `And` and `But` | Additional steps. |
| `@tag` | A label, used to filter or organize scenarios. |

A scenario reads like a sentence:

```gherkin
Feature: Holiday request
  An employee can request holidays, and a manager validates them.

  Background:
    Given an authenticated employee

  Scenario: Submit a request
    When submitting a holiday request
    Then the request is saved

  Scenario Outline: Refuse an invalid period
    When submitting a holiday request from "<start>" to "<end>"
    Then the request is refused with the reason "<reason>"

    Examples:
      | start      | end        | reason                     |
      | 2026-08-10 | 2026-08-01 | the end precedes the start |
      | 2024-08-01 | 2024-08-10 | the period is in the past  |
```

Given, When, Then is a deliberately simple structure: a context, an action, an outcome.
It forces the team to be concrete.
"The system should handle holidays properly" is an intention.
"The request is refused with the reason 'the period is in the past'" is a testable example.

## Specifications as code

Because Gherkin files are plain text, they live in the repository, next to the code.
That gives the specification the same properties as the code:

- it is **versioned**, so we know when and why a behavior changed;
- it is **reviewed**, through the same pull requests, so the business and the testers can comment on a change;
- it is **tracked**, so a modified scenario is visible in the history of the feature;
- it is **tested** in the continuous integration pipeline, with the rest of the build.

This is the opposite of a specification that lives in a document nobody updates.
A behavior is changed in the same commit as its scenario.

### Lint your scenarios

Scenarios are written by many people, with different habits.
Without discipline, the files drift: inconsistent wording, duplicated scenario names, steps that mix technical details with business language.

An engineering team already knows the remedy: a **linter**.
Tools such as [gherkin-lint](https://github.com/vsiakka/gherkin-lint) check the structure and style of `.feature` files in the pipeline.
Typical rules cover:

- consistent indentation and no trailing spaces;
- no duplicated feature or scenario names;
- no empty scenarios or missing feature names;
- limits on the length of names and the number of steps;
- required or forbidden tags, and a consistent tag format.

The goal is the same as for the code: to keep the files coherent, so that reading one is as easy as reading another.
A linter also settles the style debates once, instead of in every review.

## Automating with Cucumber

A scenario that nobody executes is documentation that will eventually be wrong.
[Cucumber](https://cucumber.io/) connects Gherkin to executable code, in Java and in many other languages.

Each step is matched with a method, called the *glue code*:

```java
public final class HolidayRequestSteps {

    @Given("an authenticated employee")
    public void givenAnAuthenticatedEmployee() {
        // User setup
    }

    @When("submitting a holiday request")
    public void whenSubmittingAHolidayRequest() {
        // Submission action
    }

    @Then("the request is saved")
    public void thenTheRequestIsSaved() {
        // Assertion
    }
}
```

In the glue code, you can do whatever your test strategy needs: call a domain object, send an HTTP request, or drive a browser with Selenium or Cypress.
The Gherkin stays the same, and only the level of the test changes.

## Going further with Karate

When the target is an API, I find [Karate](https://github.com/karatelabs/karate) very powerful.
Karate uses a Gherkin-like syntax, but it removes the glue code: the steps for HTTP calls, JSON assertions, and data handling are built in.

```gherkin
Feature: Holiday request API

  Scenario: Submit a request
    Given url baseUrl + '/holidays'
    And request { employee: 'alice', start: '2026-08-01', end: '2026-08-10' }
    When method post
    Then status 201
    And match response == { id: '#number', status: 'PENDING' }
```

It covers more than one kind of test:

- **API tests**, with a concise way to call endpoints and match JSON responses;
- **UI tests**, driven from the same kind of feature files;
- **Mocks**, since Karate can start a mock server described in a feature file, which I find very handy to simulate a third-party API that is unavailable, slow, or costly;
- **Load tests**, since Karate encapsulates Gatling: the same scenarios used as functional tests can be reused as a performance simulation.

Reusing the same scenarios for several purposes is what makes the approach worthwhile.
One description of the behavior serves as a specification, a functional test, a mock, and a load test.

## Living documentation

Executing the scenarios produces **reports**.
Cucumber and Karate generate HTML and JSON reports, and tools like Allure can present them with history and trends.

These reports are more than a test result.
They form the **living documentation** of the product:

- which features exist;
- which behaviors are tested and validated;
- which scenarios currently fail, and where.

Unlike a wiki page, this documentation cannot be outdated for long, because it is regenerated at every build.
A product owner can open the report and see the real state of the product, without asking a developer.
The failures are part of the picture, and I see that as a feature: honesty about what does not work yet.

## Gherkin is AI-friendly

Gherkin has one more advantage in the agentic era: it is **text**, with a strict structure.

That makes it easy for an AI assistant to work with:

- to propose scenarios from a user story, including edge cases that nobody mentioned, as input for the workshop;
- to generate the glue code, or Karate steps, from a scenario;
- to read the existing features and understand what the product is supposed to do;
- to use the scenarios as a **specification** to verify its own implementation against.

A precise, executable specification is a good prompt and a good harness at once.
The agent can be told: "make these scenarios pass", and the result is checked by the build.
I would not let a model decide what the behavior is, because that is the job of the workshop.
But I am happy to let it propose and automate, while the humans decide and review.

## Adoption needs support

This approach is not free, and it is rarely adopted by itself.
Two obstacles come back often.

**Non-technical people need support.**
Many product owners, business analysts, and testers are used to other tools, such as Zephyr, where test cases are written in forms and managed in a dedicated tool.
Moving to text files in a Git repository, with a strict syntax and a review process, is a change in habits.
Writing good scenarios is a skill: a scenario that is too technical or too long loses its value.
Plan some coaching, pair on the first scenarios, share examples of good and bad ones, and keep the tooling friendly.

**Developers need support too.**
Automating the scenarios means learning a library that they may not know: Cucumber, Karate, or another one.
The glue code needs a clear structure, or it becomes a tangled test suite that is expensive to maintain.
The learning curve can be steep at the beginning, and the team may be tempted to drop the effort.

Two other risks are worth naming.
If only developers read and write the scenarios, the approach is a waste of time, because the conversation is the point.
And if the scenarios are not maintained as the product evolves, the living documentation dies.
I recommend putting "scenarios written and automated" in the team's Definition of Done.

## Quality starts before coding

The three amigos workshop is not a ceremony to tick.
It is where the team builds a common language, discovers its ambiguities, and agrees on examples while changing them is still cheap.

Gherkin turns that agreement into a file that is readable by all, versioned, reviewed, linted, and executed.
Cucumber and Karate make it a test, and the reports make it living documentation.
And because it is text, it is also a good starting point for working with AI.

Start small: pick one story, invite the people who hold a piece of the answer, and write three scenarios together.
The first benefit appears before any code is written.
