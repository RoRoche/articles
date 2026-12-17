---
title: "Elegant Objects: Beyond Getters, Setters, and Static Methods"
description: "Why Elegant Objects rejects getters, setters, and static methods, and how designing real, immutable, behavior-rich objects leads to more cohesive and testable code."
tags: ["Software Architecture", "Elegant Objects", "Object-Oriented Programming", "Java", "Clean Code"]
status: draft
category: architecture
slug: elegant-objects-beyond-getters-setters-and-static-methods
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---


> "Always ask yourself, 'What is the real-life entity behind my object?'"
>
> — Yegor Bugayenko

Most of our Java code looks object-oriented.
It has classes, private fields, interfaces, and plenty of tests.
Yet a lot of it works the same way: objects carry data, and a service somewhere decides what that data means.

This article is not a call to apply [Elegant Objects](https://www.elegantobjects.org/) to the letter.
It is an invitation to ask **which object should be responsible for which behavior**, and to see what changes when we answer that question differently.

## The familiar design: getters and a service

Here is a design most of us have written many times.
An order holds its items, and a service computes the total:

```java
class Order {
    private List<Item> items;

    public List<Item> getItems() {
        return this.items;
    }
}
```

```java
class OrderService {
    public BigDecimal total(final Order order) {
        return order.getItems().stream()
            .map(Item::price)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
```

The code is readable, simple to test, and the service's job looks clear.
But look at who does what.

`Order` does nothing.
It owns the knowledge, the items, and hands it over to anyone who asks.
`OrderService` takes that knowledge, runs an algorithm, and decides what a total is.

The field is `private`, but the decision is public.
Any other client can read the same items and build its own definition of a total.
We have classes, but the flow is procedural: fetch data, transform it, return a result.

A getter is not a sin in itself.
Reading a balance to display it is legitimate.
The question is whether we read data to rebuild, somewhere else, a decision that the object should protect.
In that case, the responsibility has moved away from the object that holds the knowledge.

## Who owns the decision?

Elegant Objects answers with a different rule: **an object should own the behavior that depends on its own state.**
Instead of asking an order for its items, we ask it for what we need:

```java
interface Order {
    BigDecimal total();
}

final class PurchaseOrder implements Order {
    private final Iterable<Item> items;

    PurchaseOrder(final Iterable<Item> items) {
        this.items = items;
    }

    @Override
    public BigDecimal total() {
        // the computation stays behind the object boundary
    }
}
```

No client can retrieve the items anymore.
It can only ask for the total, so the definition of a total lives in exactly one place.
The object is immutable, and its public behavior is a contract rather than a representation.

At this point, I have mostly moved code around and added an interface.
That is a fair criticism.
The benefit appears when the business changes.

## What changes when the requirements change

Suppose items can now be discounted.
The classic answer adds a `discount` field to `Item`, an `if` in the service, or a new pricing service.
Here, the rule becomes an object:

```java
final class DiscountedItem implements Item {
    private final Item origin;
    private final BigDecimal percent;

    DiscountedItem(final Item origin, final BigDecimal percent) {
        this.origin = origin;
        this.percent = percent;
    }

    @Override
    public BigDecimal price() {
        return this.origin.price().multiply(
            BigDecimal.ONE.subtract(this.percent)
        );
    }
}
```

`DiscountedItem` does not know how the original price is computed.
It knows another `Item`, and adds one responsibility: applying a discount.
A `TaxedItem` works the same way.
No existing class changes, and there is no `taxable` flag.

The business scenario then reads directly in the composition:

```java
final Item configured = new TaxedItem(
    new DiscountedItem(
        new BulkItem(laptop, 3),
        new BigDecimal("0.10")
    ),
    new BigDecimal("0.20")
);
```

Three laptops, a 10% discount, then 20% tax.
If tomorrow I need a price floor or a member rate, I create a new `Item` without touching the others.

## Objects that exist in real life

The refactoring above works because `Order` and `Item` are things the business talks about.
This is the first of Yegor Bugayenko's [seven virtues of a good object](https://www.yegor256.com/2014/11/20/seven-virtues-of-good-object.html#1-he-exists-in-real-life): **he exists in real life**.

An object is not a data structure or a bag of functions.
It is a representative of something that exists outside our program, with its own behavior.
That something can be physical, like a `Bird` that flies, sings, and eats.
It can also be virtual, like a `File` in a file system: it exists even when our software is turned off, and it can tell you its size or its content.

Yegor draws the opposite line just as clearly.
A controller, a parser, a validator, a manager, or a factory are not good objects.
They do not exist apart from our software, and they are invented to tie other objects together.
Seriously, he asks, an XML parser: who does it represent?

That is why names like `UserManager`, `PaymentProcessor`, or `TemperatureUtils` are a useful smell.
They describe an operation wrapped in a class.
The question is: what is the real-life entity behind it?
A `Payment` can validate and execute itself.
A `Temperature` can convert itself into another unit.

Renaming is not redesigning, though.
Changing `PaymentProcessor` into `Payment` improves nothing unless the behavior moves too.
The name is a question, and the answer is the responsibility that the object can really assume.

## Constraints as questions, not commandments

Elegant Objects is deliberately radical: no `null`, no getters and setters, no static methods, immutable objects.
I do not suggest adopting all of it overnight.
I use these constraints as a design stress test, by turning each prohibition into a question:

- no getter: **who should own this decision?**
- no static method: **which object should own this behavior?**
- no `null`: **what does absence mean here?**
- no mutation: **what actually changes in my domain?**

The final answer may well be "we keep this static function, and here is why".
That is a fine outcome.
The decision became conscious instead of automatic.

The approach has a price.
You get more types, more contracts, and more indirection.
For a formula used once, a static method is probably clearer.
Frameworks also impose their shapes: DTOs for serialization, entities for the ORM, lifecycle objects.
A pragmatic compromise is to accept those at the boundary and protect decisions in the domain.

My criterion is not the fewest lines or the strictest respect of the rules.
It is whether the code becomes easier to understand and to change, and whether it prevents mistakes.

I explored the same questions on a larger scale in [Rethinking Hexagonal Architecture with Elegant Objects](https://dev.to/roroche/rethinking-hexagonal-architecture-with-elegant-objects-278j).

## The tooling I use in my open source projects

Principles fade unless something checks them.
In my open source Java projects, such as [eoconfig](https://github.com/RoRoche/eoconfig), three tools run in the Maven build and fail it when a rule is broken.

[Qulice](https://www.qulice.com/) is the general quality police.
It bundles and pre-configures Checkstyle, PMD, ErrorProne, and Maven dependency checks.
It is strict by design: a change that breaks a rule is rejected, so every line teaches something.

[Youshallnotpass](https://youshallnotpass.dev/) is a static analyzer for elegant code.
It reports violations of rules such as `nullfree`, `staticfree`, `allfinal`, `allpublic`, `setterfree`, and `nomultiplereturn`.
I set the threshold to zero, so a single `null` or a single static method fails the build.

[eorules](https://github.com/RoRoche/eorules) is the one I designed.
It is a set of [ArchUnit](https://www.archunit.org/) rules that check the architecture of compiled classes rather than their style:

- classes are abstract or final;
- classes have no static methods;
- classes have no getters or setters;
- classes have no private methods;
- fields are final;
- public methods are declared in interfaces.

Each rule is a plain test, so it runs with the rest of the suite:

```java
final class EoRulesTest {

    private final JavaClasses classes = new ClassFileImporter()
        .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
        .importPackages("com.github.roroche.eoconfig");

    @Test
    void checksThereAreNoStaticMethods() {
        new ClassesShouldHaveNoStaticMethodsRule().check(this.classes);
    }

    @Test
    void checksClassesDoNotHaveGettersOrSetters() {
        new ClassesShouldNotHaveGettersOrSettersRule().check(this.classes);
    }
}
```

The three tools overlap a little, and that is intentional.
Qulice covers style and common defects, Youshallnotpass inspects the source, and eorules checks the shape of the compiled model, using the same ArchUnit setup as any other test.
They only detect forms of code.
Whether an object truly owns the right responsibility remains a question for code review.

Like the rest of this approach, I scope them to the code that deserves it.
They are strict on the domain, and I accept exceptions at framework boundaries, with explicit suppressions that document why.

## Guiding agents toward readable design

This question matters even more with agentic development.
An agent produces code quickly, and left alone it tends to reproduce the most common shape: data holders with getters, and services full of logic.
That shape is familiar, but it spreads decisions across many classes.

We can steer agents differently.
The design principles of a project can be written down in the instructions we give them, for example in an `AGENTS.md` file or its equivalent:

- model objects that exist in the domain, not managers or utilities;
- keep decisions in the object that owns the knowledge, and ask for behavior rather than data;
- prefer immutable objects and composition when a new rule appears;
- accept framework-shaped types only at the boundaries.

Instructions are a request, not a guarantee.
I also turn the conventions that the team can explain into executable checks.
With the tooling above, I can forbid getters or static methods in the domain package, and the build tells the agent when it drifts.
Combined with strong tests, those rules give the agent a harness to work against.

The goal is not elegance for its own sake.
It is code that humans can read.
When behavior lives in a small named object, a reader can find a rule by following the vocabulary of the domain, instead of tracing which service reads which getter.
If a person has to take back control of an agent-written codebase, that readability is what makes maintenance possible.

## One question for your next review

You do not need to adopt Elegant Objects, Cactoos, or every rule to benefit from this.
Next time you review a class with several getters, ask:

**does this object own a behavior, or does it expose data so that someone else can decide?**

If the question leads to a better design, it has already been useful.
If you decide to keep the design as it is, you will now know why.
