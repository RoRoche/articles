---
title: "Continuous Architecture Review"
description: "How a GitHub Actions comment can help a team review the architectural consequences of a pull request while there is still time to change the design."
tags: ["Software Architecture", "Code Review", "GitHub Actions", "Java", "Maven"]
status: draft
category: architecture
slug: continuous-architecture-review
published_at: null
dev_to_url: null
medium_com_url: null
---

> "Do we want invoicing to depend on the catalog?"

Imagine getting this comment on a pull request that adds a product name to a PDF.

You open the diff again.
The name already exists in the catalog.
You injected a repository, looked up the product by its identifier, and added the name to the invoice.
You even wrote a test that checks the content of the PDF.

Then someone asks a second question.

> "If I rename a product today and download last year's invoice again, which name will I see?"

I would gladly spend half an hour on that review.

## What a green build leaves open

In [Stop Documenting Architecture Manually](../stop-documenting-architecture-manually/post.md), I suggested turning recurring review comments into executable rules.

Suppose you followed that advice.
Your domain has no dependency on the web framework.
Your adapters implement interfaces defined by the application.
ArchUnit checks both conventions on every build.

The invoice change passes both checks.
The catalog exposes a perfectly legitimate Java interface, and until this morning nobody had a reason to discuss whether invoicing should use it.

**How do you review a decision you never thought to write a rule for?**

## The first dependency is easy to miss

Here is the line I would probably spend the most time reviewing in the PDF renderer.

```java
final String name = catalog.product(line.productId()).name();
```

I might ask what happens when the product no longer exists.
If the lookup sits inside a loop, I might ask how many queries we execute per invoice.

That line leaves one question unanswered.
Is this the fiftieth time invoicing has reached into the catalog, or the first?

To find out, I have to look at code outside the pull request.
I have to search for other uses of the catalog, check which packages they belong to, and sometimes repeat the search on the base branch.

GitHub already shows me which lines changed.
I would like the build to tell me **what changed in the structure of the application**.

That is what I mean by Continuous Architecture Review.

## A second diff in the pull request

I started working on this idea in [issue #134](https://github.com/RoRoche/class-diagram-maven-plugin/issues/134) of the Class Diagram Maven Plugin.

The plugin can generate a class diagram with `class-diagram:generate`.
For a review, I wanted to spare the reader the exercise of opening two diagrams side by side and looking for the extra arrow.

Two Maven goals make that possible.
`class-diagram:snapshot` records the structure of the compiled code.
`class-diagram:diff` compares two snapshots.

The [GitHub Actions workflow](https://github.com/RoRoche/class-diagram-maven-plugin/blob/main/.github/workflows/architecture-diff.yml) runs the plugin on its own codebase.

1. It checks out the base revision in a separate Git worktree.
2. It builds a snapshot for the base and another for the proposed change.
3. It runs the comparison and posts the result as a comment on the pull request.

When you push another commit, the workflow updates the same comment.
You can follow the conversation where you already review the code.

Here is the [actual comment on pull request #135](https://github.com/RoRoche/class-diagram-maven-plugin/pull/135#issuecomment-8009614563).

```text
+ 60 classes added
+ 2 interfaces added
+ 2 relationships added
+ 34 direct dependencies added
```

Sixty classes? That deserves a closer look.

The pull request introduces the snapshot capability itself.
When the base revision lacks the snapshot goal, this workflow uses an empty baseline.
The first comparison therefore counts existing classes too.
You cannot conclude that the author wrote sixty classes in one pull request.

The summary also has a limitation.
It tells you how many dependencies appeared.
It leaves you to find out which ones deserve a conversation.

## The arrow I would like to see

For the invoice example, here is the detail I would like to see directly under the summary.

```diff
+ invoicing.InvoicePdf -> catalog.ProductCatalog
```

This is an illustration of the next step.
Even that line only tells me that one class acquired a dependency.
To flag the first dependency between two modules, the comparison would have to group classes by module and check whether any such link existed before.

Why do I care so much about the first one?

Because the next developer looking for a product name will search the codebase, find my implementation, and follow the example.
By the third pull request, someone will tell me that this is how we do it here.

The cheapest time to discuss that convention is while we still have a single example.

## Back to the invoice

Suppose we agree that a customer should see the name printed on the original invoice.
I would write a test that issues an invoice, renames the product, and downloads the invoice again.

Then I would capture the product name when we issue the invoice.
The renderer can read it from the invoice line.

```java
final String name = line.productName();
```

We still need the catalog when we issue the invoice.
We can now render the PDF even if the catalog is unavailable.

That distinction matters when we go back to ArchUnit.
A rule forbidding the entire invoicing module from accessing the catalog would reject the design we just agreed on.
A narrower rule could keep the rendering package independent of the catalog.

I would keep the regression test either way.
It explains why the name has to survive a rename, something no dependency diagram can tell you.

## What I would automate

I would start by posting the diff and leaving the build green.
Adding a dependency can be the whole point of a change.
Making every new arrow fail the build would give the team a good reason to ignore the report.

On the next pull request, try reading the architecture diff before opening the first file.
Pick one new dependency and ask the author what the caller now needs from the other side.

If the answer surprises you, you have a useful review to conduct.
If you keep reaching the same conclusion across several reviews, you probably have a rule worth automating.

That is where the two articles meet.

**Automate the decisions you have already made. Make the ones you are about to make visible in the pull request.**
