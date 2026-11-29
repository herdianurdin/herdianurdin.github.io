---
title: "What Is a UI/UX Designer? UI vs. UX, Wireframes, and Mockups"
description: "Learn what UI/UX designers do, how UI differs from UX, and how wireframes helped a solo developer build an Android app with 50K+ Google Play downloads."
pubDate: 2026-10-14T10:00:00+07:00
coverImage: "../../assets/images/what-is-ui-ux-designer-wireframe-mockup.webp"
tags:
  [
    "ui-ux-design",
    "user-interface",
    "user-experience",
    "figma",
    "android-developer",
    "wireframe",
    "mockup",
    "paper-prototype",
    "case-study",
  ]
isDraft: false
idSlug: "apa-itu-ui-ux-designer-wireframe-mockup"
---

A **UI/UX Designer** does more than make an app look attractive. The role involves shaping how people understand a product, navigate its interface, and complete the tasks they came to do. A polished screen is useful, but it is not enough if the product is confusing, slow, inaccessible, or unable to meet the user's needs.

The distinction matters because **User Interface (UI) is one part of the broader User Experience (UX)**. The Nielsen Norman Group explains that UX covers the full experience of interacting with a product or service—not just the interface on the screen. [Read its definition of User Experience](https://www.nngroup.com/articles/definition-user-experience/).

I became familiar with this process through the *Studi Independen Bersertifikat* (SIB) program with Dicoding in 2022. The broader learning program lasted around six months in my experience, and the UI/UX-related material took roughly one and a half months of that journey. That was my experience in one learning program, **not a fixed duration or mandatory workflow for every company**. Design teams choose research methods and depth according to the product, users, risks, and available resources.

So, how can the same principles work when you are a **solo developer** with limited time? In this article, I will explain UI and UX in everyday terms, show why it helps to plan before coding, and walk through the design decisions behind my **Asmaul Husna Arti dan Makna** Android app. Its Google Play listing currently displays **50K+ downloads**. That figure is a store download tier, not a count of unique or active users.

## UI vs. UX: What Is the Difference?

![Illustration of the difference between UI and UX using a fried rice analogy](../../assets/images/analogi-nasi-goreng.webp)

Let's use an everyday example to make the difference easier to understand.

### UI is the presentation

Imagine ordering special fried rice at a restaurant. The **UI is like the presentation of the dish**: the plate, arrangement, colors, garnish, and the way the food is presented. In an app, UI includes visible elements such as:

- Buttons, icons, menus, and navigation.
- Typography, colors, spacing, and layout.
- Visual feedback, such as pressed, selected, disabled, or error states.

These details help people understand what they can do and where they should look. Good UI is not simply decoration; it should make the interface clear and usable.

### UX is the whole experience

Now think about the entire restaurant visit. UX includes more than how the fried rice looks or tastes. It also includes finding the restaurant, reading the menu, placing an order, waiting, eating comfortably, paying, and getting help if something goes wrong.

The same applies to an app. UX considers whether people can find the feature they need, understand the content, complete a task, recover from errors, and use the product in their actual context. A beautiful interface cannot compensate for a confusing process or a feature that does not solve the user's problem.

A sport bike offers another analogy: attractive bodywork is like UI, while riding comfort, handling, controls, and the overall journey contribute to the experience. The appearance matters, but it is not the whole product experience.

| Aspect | UI (User Interface) | UX (User Experience) |
|---|---|---|
| Main focus | The interface people see and interact with | The overall experience of using the product |
| Examples | Buttons, colors, typography, icons, spacing | Task completion, clarity, navigation, usefulness, error recovery |
| Main question | “Is the interface clear and easy to interact with?” | “Can people achieve what they need, in a way that works for them?” |

UI and UX are closely connected. **UI contributes to UX, but UX is broader than UI.** Usability is also an important part of the experience: it concerns how effectively and easily people can use a product.

## Why You Should Plan Before You Start Coding

![Illustration of a stressed programmer coding without a wireframe design](../../assets/images/ilustrasi-programmer-stress-ngoding.webp)

Many beginner programmers are tempted to skip design and open Android Studio immediately:

> “Why bother drawing the screens first? I'll just build the app directly.”

I made that mistake when I was learning visual programming with tools such as Microsoft Visual Basic and Delphi. I dragged components onto forms and started writing code before thinking through the layout. The result was difficult to adapt to different screen sizes, visually inconsistent, and harder to maintain. I eventually rebuilt the interface after sketching a rough design in Microsoft PowerPoint.

That experience taught me a simple lesson: **planning the structure before implementation can reduce avoidable rework**. It does not mean that every detail must be finalized before coding. It means that the main screens, content hierarchy, and user flow should be clear enough to guide the first implementation.

A practical starting point is to move from rough sketches to wireframes and then to a more complete visual design. These stages are useful steps, not rigid rules. You can revisit an earlier stage whenever testing reveals a problem.

### 1. Start with Paper: Sketches and Paper Prototypes

When an app idea comes up, start with a piece of paper and a pen. Sketch the main screen, menu options, important buttons, and the path a user might take to complete one task.

At this stage, speed matters more than appearance. You should be able to cross out an idea, move an element, or draw another version without worrying about reworking code. A set of connected paper screens can also act as a simple **paper prototype** that helps you discuss or walk through a proposed flow.

### 2. Build the Structure: Low-Fidelity Wireframes

Once the rough direction makes sense, translate it into a digital wireframe using a tool such as [Figma](https://www.figma.com/).

A **wireframe** focuses on screen structure and information hierarchy: where the title, text, buttons, navigation, and content will go. Low-fidelity wireframes often use simple shapes and limited colors so that people can focus on layout and flow instead of visual polish.

A wireframe does **not** have to be strictly black and white. Its level of detail can vary depending on what you need to communicate or test. The important thing is that it should make the structure and purpose of each element understandable. Figma's guide explains the differences and common uses of [wireframes and mockups](https://www.figma.com/resource-library/wireframe-vs-mockup/).

### 3. Refine the Visuals: High-Fidelity Mockups

After the structure is clear, develop a **high-fidelity mockup**. This is a more polished visual representation of the intended interface, with colors, typography, icons, spacing, and more realistic content.

A mockup is usually a static visual design. It helps communicate what a screen should look like, but it does not automatically represent every interaction or technical behavior of the finished app. It is also not guaranteed to be pixel-for-pixel identical to the final implementation, because development may reveal constraints or require adjustments for different screen sizes and states.

### 4. Test the Flow: An Interactive Prototype (When Needed)

If you need to check how users move between screens, connect the mockups into an **interactive prototype**. It can simulate taps, navigation, and selected states without requiring a fully built app. This is useful for reviewing a flow before investing time in implementation. A prototype can be low- or high-fidelity depending on the question you want to answer. [Figma's prototyping guide](https://www.figma.com/resource-library/what-is-prototyping/) describes these different levels.

Here is how the Tasbih page in my app evolved through the design process:

![Evolution of UI UX design for Asmaul Husna app from Paper Prototype, Wireframe, to Mockup](../../assets/images/prototype-step.webp)

The three design snapshots show the progression:

- **Paper sketch:** I used rough boxes and crosses to indicate where the text and the tasbih tap area (the 0/1000 circle) might appear.
- **Wireframe:** The screen structure became clearer. I added the Arabic text (*Zul-Jalali wal-Ikram*) to check its space and proportion, while keeping most other elements simple.
- **Mockup:** I refined the visual treatment with a green palette, icons for sound, vibration, and reset, and a gray outline around the tasbih counter.

These images document my design process for this screen. They are an example of one way to work, not a universal sequence that every project must follow.

## A Solo Developer Case Study: Using Competitor Analysis to Shape UX

![Illustration of researching competitor apps and designing a cleaner app blueprint](../../assets/images/ilustrasi-riset-aplikasi-berantakan.webp)

Theory is useful, but a solo developer also has to work within real time and resource constraints.

At the end of 2023, a few weeks before I started working as a teacher, I gave myself a two-week deadline to develop and publish a religious app. I was working alone, so I had to choose a research approach that I could complete within that limited time.

### What I learned from reviewing competing apps

I did not have time to distribute a formal user survey during that sprint. Instead, I carried out an informal **competitor analysis**: I downloaded and reviewed several Asmaul Husna apps on Google Play, paying attention to their interfaces, navigation, performance as experienced on my device, and advertising placements.

In the apps I reviewed, I noticed interfaces that felt rigid, experiences that seemed heavy on my device, and advertising placements that I felt were disruptive or unsuitable for the context. These were **my observations from a limited review**, not the results of a representative market study or a performance benchmark. They should not be treated as proof that all competing apps have the same problems.

Competitor analysis can help a developer identify ideas and form hypotheses, but it cannot tell you exactly what all users need. Ideally, those assumptions should later be checked with people who represent the intended audience—for example, by asking them to complete a key task while you observe where they hesitate or get stuck.

### Turning those observations into product decisions

The project became **[Asmaul Husna Arti dan Makna](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna)**. I set several design priorities for it:

- **Offline access:** Core learning content should remain useful without requiring a continuous internet connection.
- **A simple interface:** Users should be able to find the Asmaul Husna content and its supporting features without navigating through unnecessary steps.
- **A restrained advertising experience:** I wanted ads not to interrupt the main reading, listening, and tasbih activities. The app is **not ad-free**; its Google Play listing labels it as “Contains ads.”
- **A calm visual direction:** I chose green as the main color because it supported the visual tone I wanted for this particular app. This is a design choice, not a universal rule that green is always the right color for religious apps.

The current Google Play listing describes learning content with Arabic text, transliteration, translations, explanations, audio, bookmarks, a tasbih feature, and a quiz or card game. It also currently displays **50K+ downloads**. That store figure indicates a download range; it should not be described as 50,000 active users or 50,000 unique people. [View the app on Google Play](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna).

### Designing for Android and implementing the interface

I used [Figma](https://www.figma.com/) to plan the screens. For the Android interface, I referred to selected patterns from [Material Design 3](https://m3.material.io/) and adapted them to the needs of the app rather than treating the design system as a template that had to be copied in full. Material Design 3 provides reusable guidance, components, and patterns for building interfaces; Android Developers also describes it as an adaptable design system for Android UI. [Android Developers: Material Components](https://developer.android.com/design/ui/mobile/guides/components/material-overview).

I then implemented the screens in Android Studio using XML layouts. Having a visual plan made it easier to translate the intended structure into code, although I still had to make implementation decisions as I worked.

One of the more challenging details was preparing the colors for light and dark themes. Green text that looked readable on a light background did not necessarily work on a dark surface. I had to adjust the color resources and check the contrast in both themes. This is more than a matter of personal taste: Material Design 3 uses color roles and accessible color pairings to help maintain legibility. [See the Material 3 color system](https://m3.material.io/styles/color/the-color-system).

## What the 50K+ Download Milestone Does—and Does Not—Tell Us

The project was later named a winner in the **IDCamp 2023 Challenge**, in the “Transformasi Teknologi Pendidikan Indonesia Emas 2045” category. The original article links to the [IDCamp announcement](https://idcamp.ioh.co.id/news/1257/selamat-kepada-pemenang-idcamp-2023-challenge-transformasi-teknologi-pendidikan-indonesia-emas-2045).

The app also passed the 50K+ download threshold shown on its Google Play listing. In my own AdMob account, it became the app that contributed the most revenue at the time I wrote this article. The revenue statement is based on my own account experience, not a publicly audited figure.

Those are meaningful outcomes for a solo project, but they need to be interpreted carefully. **Downloads and revenue do not, by themselves, prove that an app has good UX or that a particular design decision caused its growth.** They show reach and a business result. To evaluate UX more directly, I would also look at whether users can complete key tasks, where they encounter problems, what feedback they provide, and whether they continue using the features that matter to them.

The main lesson from this project is not that a two-week design process is an industry standard. It is that even a small amount of deliberate planning can help a solo developer make clearer decisions and avoid some unnecessary rework.

## A Practical UI/UX Checklist for Solo Developers

Before opening your code editor, use this short checklist:

1. **Define one primary user goal.** What should someone be able to do in the app?
2. **Map the essential steps.** Write down how the user gets from opening the app to completing that task.
3. **Sketch the key screens.** Use paper first; do not spend time choosing colors yet.
4. **Create a wireframe.** Check content hierarchy, navigation, spacing, and the placement of important actions.
5. **Review the visual design.** Check typography, contrast, touch targets, and how the screen adapts to different sizes.
6. **Walk through the flow.** Use a clickable prototype or a simple test build when interaction details matter.
7. **Observe someone using it.** Ask a person who resembles your intended user to complete a task. Watch where they hesitate instead of immediately explaining what to tap.
8. **Revise before expanding.** Fix the confusing parts before building more screens or features.

You do not need a large-company research process for every small project. You do need to be honest about what you have and have not tested. A competitor review is a useful starting point; feedback from intended users and observation of real tasks provide a stronger check on your assumptions.

## Frequently Asked Questions

### What does a UI/UX designer do?

A UI/UX designer helps shape both the interface and the overall experience of a digital product. UI work focuses on the elements people see and interact with, while UX work considers the wider journey, including users' needs, task flows, usability, and the context in which the product is used. The exact responsibilities vary between teams and organizations.

### What is the difference between a wireframe and a mockup?

A wireframe primarily communicates the structure and hierarchy of a screen. A mockup is a more polished visual representation, usually including color, typography, icons, and realistic content. A mockup is generally static; an interactive prototype is used when you need to demonstrate or test behavior between screens.

### Do solo developers need to create wireframes?

Not every project needs a detailed wireframe, but even a quick sketch can help clarify the main screen, content order, and user flow. The amount of planning should match the complexity and risk of the feature. For a small change, a rough sketch may be enough; for a new multi-screen app, a more complete flow can prevent avoidable rework.

## Conclusion: Design for the Person Using the App

A useful UI/UX process does not have to begin with expensive tools or a complicated research plan. Start by understanding the task someone wants to complete. Sketch the idea, clarify the screen structure with a wireframe, refine the visuals in a mockup, and test the flow when interaction details matter.

My experience building the Asmaul Husna app showed me that a solo developer can apply these principles on a small scale. The important part is not to copy a corporate workflow or rush through every stage. It is to make informed design decisions, recognize the limits of your assumptions, and improve the product based on how people actually use it.

Happy designing!

## References and Further Reading

- [Nielsen Norman Group: The Definition of User Experience (UX)](https://www.nngroup.com/articles/definition-user-experience/)
- [Figma: Wireframe vs. Mockup](https://www.figma.com/resource-library/wireframe-vs-mockup/)
- [Figma: What Is Prototyping?](https://www.figma.com/resource-library/what-is-prototyping/)
- [Android Developers: Material Components](https://developer.android.com/design/ui/mobile/guides/components/material-overview)
- [Material Design 3: Color System](https://m3.material.io/styles/color/the-color-system)
- [Asmaul Husna Arti dan Makna on Google Play](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna)
