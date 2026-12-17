---
title: "Your Development Environment Is Part of Your Architecture"
description: "Why the development environment deserves the same care as the code, and how mise lets me version, audit, and upgrade tool versions across contributors and CI."
tags: ["Software Engineering", "Developer Experience", "DevOps", "Mise", "Renovate"]
status: draft
category: software-engineering
slug: your-development-environment-is-part-of-your-architecture
image: header.png
published_at: null
dev_to_url: null
medium_com_url: null
---

> "It works on my machine."
>
> — Every developer, at least once

Every time I join a project, I lose the first day to the same ritual.
Install the right JDK, the right Node.js, the right build tool, then discover that the README forgot a step.

We describe our architecture carefully: modules, boundaries, dependencies.
We rarely treat the environment in which that architecture is built and tested as part of it.
I now think we should, because it shapes how fast a newcomer becomes productive and how much we can trust our builds.

## The README that is always outdated

The traditional answer is documentation: a "Getting started" section listing the tools to install.
It works on the day it is written.

Then the project moves.
A Java version is upgraded, a linter is added, a script now needs Python.
The code changes in a pull request, and the setup instructions do not, because nothing fails when they drift.

The cost shows up at onboarding.
Someone follows the steps, hits an error, asks a colleague, and the colleague remembers the missing step from memory.
The documentation gets fixed, once, and starts to drift again.

Documentation of an environment has a structural problem: it is **prose that describes a state, with nothing checking that the state is true**.
It needs a continuous effort that nobody owns.

## Containers brought a first answer

Containerization improved this a lot.
[Dev Containers](https://containers.dev/) describe the environment as a container image with its tools, extensions, and settings.
I have seen them adopted on several projects, and they are relevant: a new contributor opens the project and gets a working environment.

They come with a cost, though.
A Dev Container usually relies on a Dockerfile, which is one more artifact to build and maintain.
If the CI also needs its own image, for example on GitLab CI, you can end up with two definitions of the same toolchain: one for developers and one for the pipeline.

Two definitions will diverge.
When they do, we get the same "it passes locally but fails in CI" problem that we wanted to remove.
Containers also add weight: a container runtime, images to pull, and an editor that supports them.

## Discovering mise

I discovered [mise](https://mise.jdx.dev/) when someone presented it to me.
It is a tool that manages development tools and environment variables from a configuration file, and what struck me first was its simplicity.

Installing it takes one command, for example `brew install mise` on macOS.
Configuring it takes a file at the root of the project.
That file is plain [TOML](https://toml.io/), which any developer can read without documentation.

Here is the beginning of the `mise.toml` of my open source projects:

```toml
[tools]
java = "temurin-25.0.5+8.0.LTS"
maven = "3.9.12"
node = "26.15.0"
python = "3.15.3"
uv = "0.13.15"
watchexec = "2.9.1"
```

The file lists the tools and their exact versions.
Running `mise install` downloads and installs them, and `mise` selects them when you work in the project directory.
No container needs to start: the tools run natively on the machine, side by side with other projects that use other versions.

## How mise works

Mise does three things, and the configuration file describes all of them.

### Tools

The `[tools]` section declares which tools and which versions the project needs.
Mise installs each one in its own location rather than globally.
When you run `java` or `mvn` inside the project, you get the versions of that project's file.
Another project can pin another version, with no conflict.

### Environment variables

The `[env]` section sets variables that the project needs.
Mise also configures tool-specific variables, such as `JAVA_HOME` for the selected JDK.
Machine-specific overrides live in an ignored `mise.local.toml`, so personal settings never leak into the shared file.

```toml
[env]
UV_PYTHON_DOWNLOADS = "never"
```

### Tasks

The `[tasks]` section turns the commands of the project into named tasks:

```toml
[tasks.test]
description = "Run Java unit tests"
run = "mvn test"

[tasks.lint]
description = "Run all code quality checks"
depends = ["lint:java", "lint:node", "lint:python"]
```

`mise run test` runs the task with the right tools, and `mise run` lists what is available.
The tasks replace a section of the README ("to run the tests, execute...") with something executable.
They work the same way on Linux, macOS, and Windows, because mise selects the tools for each task.

A task has a description, one command or a list of commands, and optional dependencies.
Names can be namespaced with a colon, such as `lint:java` or `lint:markdown`, and the umbrella `lint` task simply depends on them.
Because tasks run inside the mise environment, they see the pinned tool versions and the variables of the `[env]` section.
A command that works on a contributor's machine therefore works in CI, since both run the same task.

#### From Makefile targets to mise tasks

I used to put everything in a `Makefile`: build, test, lint, formatting, watch modes.
In *Angry Tests*, the second volume of his Elegant Objects series, Yegor Bugayenko discusses how to keep the Makefile from becoming the dumping ground of every script.
I followed that advice by moving my targets to mise tasks.

The result is more elegant and uniform.
Every command, whatever the tool behind it, is run the same way with `mise run <name>`.
It is documented by its `description`, and it is listed by `mise run` instead of a hand-written `help` target.
The tasks do not depend on shell activation, and they run from PowerShell on Windows, where `make` is often absent.

The Makefile keeps what it does best: **building from timestamps**.
A target depends on files, and runs only when one of them is newer than its output.
My Makefile is now reduced to that responsibility, with sentinel files that record that the tests passed:

<!-- markdownlint-disable MD010 -->
```make
SENTINEL_TEST := target/.make/tests-passed
SOURCES := pom.xml $(shell find src -type f -name "*.java" -o -name "*.xml")

test: $(SENTINEL_TEST)

$(SENTINEL_TEST): $(SOURCES)
	@mise run test
	@touch $@
```
<!-- markdownlint-enable MD010 -->

The sentinel is older than any changed source, so `make test` reruns the tests only when something changed.
The recipe delegates the actual command to `mise run test`.
Each tool does one job: mise defines **what** a command is and with which tools, and make decides **when** it needs to run.
The Makefile is optional, and the tasks work without it.

#### Watching the code with watchexec

The same approach covers my feedback loop.
I want the tests to rerun each time I save a source or a test file.
[watchexec](https://watchexec.github.io/) does this, and mise installs it like any other tool:

```toml
[tools]
watchexec = "2.9.1"

[tasks.watch]
description = "Run unit tests whenever Java sources change"
run = "watchexec --restart --watch src/main --watch src/test --exts java -- mise run test"

[tasks."watch-mutation"]
description = "Run mutation testing whenever Java sources change"
run = "watchexec --restart --watch src/main --watch src/test --exts java -- mise run mutation"
```

`mise run watch` starts the loop, with the right tools and no manual setup.
Watching `src/main` and `src/test` means a change to production code or to a test triggers a rerun.
The `--restart` flag stops a run that is still in progress when a new change arrives.
A `watch-check` variant also watches `pom.xml` and runs the full verification.

The watch loop is a mise task like the others, and it calls another task, `mise run test`.
It is versioned, reviewed, and identical for every contributor, instead of being a command pasted in a chat or kept in someone's shell history.

The onboarding of one of my projects now fits in a few commands:

```bash
mise trust
mise install
mise run setup
```

`mise trust` makes you review the configuration before mise acts on it, since a project file can run commands.
That is a reasonable security default, and it is the reason the contributing guide asks contributors to read `mise.toml` first.

## The same file for contributors and CI

Developers and CI use the same definition.
In GitHub Actions, I install the tools with the `jdx/mise-action` step:

```yaml
- name: Install development tools
  uses: jdx/mise-action@v5
  with:
    install_args: java maven
```

Each job installs only the tools it needs from the same `mise.toml`.
No second description of the toolchain needs to stay in sync, and no dedicated CI image needs maintenance for this purpose.
When a developer changes a version, the pipeline uses it in the same commit.

The environment also becomes part of what triggers a build.
In my workflows, a change to `mise.toml` runs the relevant jobs, since changing the JDK is a change that can break the project.

## An environment you can audit and upgrade

What convinced me the most is that the environment becomes something we can audit.
Every tool and its exact version is written in a file that is reviewed in a pull request.
A version bump has an author, a date, and a diff.

It also becomes upgradeable.
[Renovate](https://docs.renovatebot.com/) has a manager for mise files.
Enabling it in the Renovate configuration is enough:

```json
{
  "enabledManagers": ["maven", "npm", "github-actions", "mise"]
}
```

Renovate then opens a pull request when a new version of Java, Maven, Node.js, or another pinned tool is available.
CI runs on that pull request with the new toolchain, exactly like a dependency update.
We find out whether the project survives a new JDK before anyone installs it by hand.

Compare this with a README that says "install Java 21".
Nobody gets notified when Java 21 is no longer the right answer.

## Environment as code

Today I version the configuration of the environment as code in all my open source projects.
The tool versions, the environment variables, and the commands to build, test, and lint live in `mise.toml`, next to the source.
Renovate keeps them current and the CI runs on them.

This is why I consider the development environment part of the architecture.
It is a decision with consequences: it defines how a project is built, how quickly someone can contribute, and whether a green build means the same thing everywhere.
Like the other decisions, it should be explicit, versioned, reviewed, and automatically checked.

## Where mise fits, and where it does not

Mise is not a replacement for containers in every case.
A Dev Container isolates the whole system, including the operating system and services, and that is the right answer when the project needs a complex runtime environment.
Mise manages tools and their versions on your own machine.
For many projects, that is what the environment actually consists of.

The two can coexist.
You can run mise inside a Dev Container or a CI image, so that the versions stay defined in one file.

## Try it on one project

You do not need to migrate everything:

1. Pick a project whose README lists tools to install.
2. Write those tools and versions in a `mise.toml`.
3. Add the two or three commands that everyone runs as tasks.
4. Use the same file in CI.
5. Enable Renovate's mise manager.

Then delete the outdated paragraph in the README.
The next newcomer will run `mise install` and start working.
