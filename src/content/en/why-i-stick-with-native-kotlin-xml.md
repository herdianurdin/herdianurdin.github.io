---
title: "Why I Choose Native Kotlin + XML for Android Development"
description: "A solo Android developer explains why Kotlin and XML fit his mid-range laptop, comparing Compose, Flutter, app size, and offline-first development."
pubDate: 2026-10-16T10:00:00+07:00
coverImage: "../../assets/images/opini-native-kotlin-xml-vs-cross-platform.webp"
tags:
  [
    "android-development",
    "kotlin-android",
    "xml-layout",
    "jetpack-compose",
    "flutter-vs-react-native",
    "tech-opinion",
  ]
isDraft: false
idSlug: "opini-native-kotlin-xml-vs-cross-platform"
---

Scroll through developer communities and you will probably encounter strong opinions about the tools we should use: _Flutter is the future_, _React Native makes cross-platform development easier_, or _everyone should move from XML to Jetpack Compose_.

Those tools are worth learning. But choosing a development stack should not be a popularity contest. It should be a decision based on the project, the developer's experience, the maintenance burden, and—something that is easy to overlook—the hardware available for the job.

I am a solo Android developer who also works as a full-time teacher. I do not have a dedicated workstation with unlimited memory, storage, or processing power. My development experience has mostly involved mid-range laptops, so I pay attention to how an IDE, build system, emulator, and project dependencies behave on that kind of machine.

In this article, I will explain why I currently prefer **native Android development with Kotlin and XML layouts**. This is a personal workflow decision, not a claim that XML is objectively better than Jetpack Compose, Flutter, or React Native for every project.

## First, a Fair Comparison: Kotlin, XML, Compose, and Cross-Platform Frameworks

Before comparing performance, it is important to separate two things that are often mixed together.

- **Kotlin** is a programming language commonly used to develop native Android applications.
- **XML layouts** are one way to describe Android Views and their layout structure.
- **Jetpack Compose** is a modern declarative UI toolkit for Android. It also uses Kotlin, but describes the interface in code rather than in XML layout files.
- **Flutter** and **React Native** are frameworks for building applications that can target more than one platform, including Android and iOS.

Kotlin with XML and Kotlin with Compose are both native Android approaches. Choosing XML does not mean abandoning Kotlin, and choosing Compose does not mean leaving native Android development.

That distinction matters because the real decision is not simply _native versus modern_. It is which UI approach and toolchain make sense for a particular project and development environment.

## The Cross-Platform Trade-Off: Dependencies, Tooling, and App Size

![Illustration of a developer reviewing project dependencies and build errors](../../assets/images/ilustrasi-dependency-hell.webp)

Before focusing on native Android, I experimented with **[React Native](https://reactnative.dev/)** and **[Flutter](https://flutter.dev/)**. Their appeal is understandable: a team can share a substantial amount of application code across Android and iOS instead of maintaining two completely separate projects.

However, code sharing does not remove every platform-specific task. Both frameworks still have their own tooling, dependencies, build configuration, and integration concerns.

### 1. React Native: JavaScript Dependencies Are a Maintenance Responsibility

React Native projects use the JavaScript ecosystem alongside the Android toolchain. A typical local development setup includes Node.js, a package manager, a Java Development Kit, and Android tooling. Depending on the project setup, the dependency tree can take considerable disk space and may require maintenance when packages or build tools change.

I have personally experienced projects becoming difficult to maintain after being left untouched for months. Some third-party packages had changed, become outdated, or no longer worked with the versions in the project.

That is a real maintenance concern, but it needs to be described accurately: **a large `node_modules` folder is part of the development workspace; it is not a direct measurement of the APK size**. It also does not mean every React Native project will suffer from dependency conflicts. Native Android projects have dependencies and version compatibility issues too.

The practical lesson from my experience is to keep dependencies limited, document the versions used, and update the project regularly—regardless of the framework.

### 2. Flutter: The Engine Adds a Baseline, but App Size Is Not Fixed

Flutter uses Dart and includes its framework and rendering engine in the application package. The engine contributes a baseline size, while the final package also depends on the app's code, assets, fonts, packages, and target architecture.

That means a small Flutter app can have a larger starting footprint than a very minimal native Android app. However, it is inaccurate to say that every Flutter APK will be 20 MB or more. The final size varies by project and build configuration.

Flutter's own documentation explains that the engine adds a baseline footprint of a few megabytes when compressed. It also recommends using Android App Bundles for Google Play or split APKs when distributing APK files for particular CPU architectures. A single APK containing binaries for several architectures can be larger than an architecture-specific APK.

So, rather than judging Flutter by one APK-size example, compare release builds made for the same purpose and distribution method.

## My Experience with Jetpack Compose on Mid-Range Laptops

If cross-platform development adds complexity to my workflow, why not use **[Jetpack Compose](https://developer.android.com/compose)** for a fully native Android project?

Compose is Google's modern declarative UI toolkit for Android. It allows developers to describe UI with Kotlin functions and state, and it is actively developed. I do not consider it an inferior or unfinished technology.

My hesitation comes from my own development experience.

During an Android boot camp in 2022, I used a **Dell Latitude E5450 with an Intel Core i5 fifth-generation processor, 16 GB RAM, and a 256 GB SSD**. When I experimented with Compose previews, Android Studio sometimes became unresponsive and the laptop's cooling fan became noticeably louder.

In 2024, I tried again on a **Dell Latitude 5300 with an Intel Core i5 eighth-generation processor and Windows 11**. The experience was better in some respects, but I still found the preview and build workflow sluggish enough to interrupt my concentration on that particular setup.

These are observations from my machines and the software versions I used at the time. They are **not proof that Compose is inherently slow**, nor do they establish how Compose performs on current versions of Android Studio and the Compose toolchain.

In fact, Google's current guidance describes Compose performance as strong and provides benchmarking results comparing Compose with the traditional View system. Its published examples show Compose matching Views for scrolling jank in the tested workloads from Compose 1.9.0 onward. That does not guarantee identical performance in every app, but it is a good reason not to generalize from one older laptop experience.

It is also important to separate **app runtime performance** from **IDE preview and build performance**. A preview that takes a long time to refresh on a particular development machine does not automatically mean the application will run slowly on a user's phone. Android Studio, Gradle, project size, background processes, memory pressure, and the selected build configuration can all affect the development experience.

For that reason, I would now describe my decision more carefully: Compose did not fit my preferred workflow on the particular laptop and toolchain I used. Another developer with different hardware, versions, and project requirements may have a completely different result.

## Why I Still Prefer Native Kotlin with XML Layouts

![Illustration of a lightweight native Android app running offline](../../assets/images/ilustrasi-offline-first-app.webp)

After experimenting with different approaches, I returned to Kotlin with XML layouts. For my projects, the combination provides a familiar, direct, and manageable workflow.

Here are the reasons it continues to work well for me.

### 1. A Familiar View-Based Workflow

I am comfortable separating interface structure into XML layout files and application logic into Kotlin classes. That separation makes it straightforward for me to locate a view, inspect its layout attributes, and understand how the screen is assembled.

Android Studio also provides a Layout Editor for XML-based Views. It helps me inspect screen structure without writing every visual detail directly in Kotlin code.

I would not claim that XML previews are always instant or that Compose previews are always slow. Both depend on the IDE, project, and machine. The advantage for me is familiarity: I already understand the View system and can work with it without changing my development habits.

XML layouts also remain a supported part of Android development. Android does not require every existing View-based app to be rewritten in Compose. The two UI approaches can also interoperate, which makes gradual migration possible when there is a practical reason to do so.

### 2. Keeping the Release Package Small Through Measurement

One result I value in my own projects is a small release package. For **[Asmaul Husna Arti dan Makna](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna)**, the release APK I measured during development was **under 10 MB**.

That number describes a particular build artifact, not a universal size guarantee for Kotlin and XML applications. The final size of any Android app depends on its code, libraries, native binaries, images, audio, fonts, and build settings. A native project can also become large when it includes many dependencies or media assets.

Android provides tools such as **[R8](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)** to shrink and optimize release applications by removing unused code and applying other optimizations. These tools matter regardless of whether an app uses XML Views or Compose.

There is another measurement detail worth understanding: an APK file's size is not necessarily the same as the download size a user receives from Google Play. Google Play commonly uses Android App Bundles to deliver optimized APKs for each device configuration. For a fair comparison, check the same kind of artifact—such as release APK against release APK—or compare the Play download size for both apps.

The app's Google Play listing currently shows **50K+ downloads**. That is a useful public milestone, but it should not be confused with 50,000 active users or used as proof that the app's small size alone caused its downloads.

### 3. Building an Offline-First App with Room

A major requirement in some of my projects is that important features remain usable when an internet connection is unavailable. This is commonly described as an **offline-first** approach.

For local structured data in Android, I use **[Room](https://developer.android.com/training/data-storage/room)**, a persistence library from Android Jetpack that provides an abstraction layer over SQLite.

Room offers several practical benefits:

- It can verify SQL queries at compile time.
- It reduces repetitive database code through annotations.
- It provides tools for managing database migrations.

Room is useful for storing data on the device, but it is not a complete offline-first architecture by itself. Apps that need to synchronize data across devices or send changes to a server still need a synchronization strategy, background work, and a suitable backend.

I prefer Room because it is part of the Android ecosystem and fits my native Android workflow. However, it would be misleading to say that every database library in a cross-platform framework is abandoned or unreliable. Library maintenance should be evaluated individually, by checking its documentation, release history, compatibility, and community or vendor support. The same principle applies to the interface itself: the [UI/UX design process, wireframes, and mockups](/en/blog/what-is-ui-ux-designer-wireframe-mockup/) matter more to the user than the file format used to describe a screen.

## How I Decide Which Android UI Approach to Use

My preference for Kotlin and XML does not mean every developer should make the same choice. I would use the following questions before choosing a stack:

| Question                                     | What to consider                                                                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Is the app Android-only?                     | Native Android may be a straightforward fit. A cross-platform framework may be more attractive when Android and iOS are both important targets. |
| Does the team already know the View system?  | XML can reduce the learning and migration cost for an established View-based project.                                                           |
| Is the team comfortable with declarative UI? | Compose may provide a productive modern workflow, especially for new screens or projects.                                                       |
| What does the hardware handle comfortably?   | Test the actual IDE, Gradle build, previews, and emulator workload on the available machine.                                                    |
| How important is package size?               | Measure optimized release artifacts and assets instead of assuming a framework always produces a particular size.                               |
| What will the app need offline?              | Design local storage, synchronization, and conflict handling around the actual data requirements.                                               |

For developers using limited hardware, one additional practical option is to test on a physical Android phone instead of running an emulator locally. Android Studio supports deploying and testing on a physical device, which may reduce the resources consumed by the development setup.

## Conclusion: Choose the Tool That Helps You Ship and Maintain the App

I still choose **Native Kotlin with XML layouts** for many of my personal Android projects. It matches my experience, gives me a workflow I understand, and lets me focus on the application instead of repeatedly changing tools.

But I would not call XML the universal winner. Jetpack Compose is a capable, actively developed native UI toolkit. Flutter and React Native are valid choices when cross-platform development offers real value to the project. Each approach has trade-offs, and none automatically guarantees a smaller APK, fewer bugs, or faster development.

The most useful lesson I have learned is simple: **do not choose a technology only because the developer community says it is fashionable. Choose it because it fits the problem, your skills, your maintenance capacity, and the hardware you actually have.**

Build a small prototype, measure the build and runtime performance, compare the release artifacts, and then decide. Users do not care whether your interface was written in XML or Compose. They care whether the app is reliable, accessible, responsive, and genuinely useful.

Keep it practical, keep learning, and keep shipping.

## Frequently Asked Questions

### Is Kotlin with XML still suitable for modern Android development?

Yes. XML layouts and the Android View system remain supported. They are still a reasonable choice for existing View-based apps and for developers whose projects and workflows fit that approach. Jetpack Compose is Google's modern declarative UI toolkit, but that does not make XML layouts unusable.

### Is Jetpack Compose slower than XML layouts?

There is no universal answer. Runtime performance depends on the app, implementation, device, and workload. Google's published benchmarks show Compose matching Views for scrolling jank in the tested scenarios from Compose 1.9.0 onward. IDE preview responsiveness and app runtime performance are separate measurements.

### Does a native Kotlin app always have a smaller APK than Flutter?

No. A minimal native Android app can have a small baseline, while Flutter includes its engine and framework in the package. However, final size depends on application code, dependencies, assets, architecture targets, and release configuration. Compare optimized release artifacts built for equivalent distribution targets.

### Is Room enough to make an Android app offline-first?

Not by itself. Room can persist structured data locally, allowing an app to read stored information without a network connection. If the app must synchronize with a server or across devices, it also needs a synchronization design and supporting background or backend components.

## Further Reading and Technical References

- [Android Developers: Jetpack Compose performance](https://developer.android.com/develop/ui/compose/performance)
- [Android Developers: Preview your UI with composable previews](https://developer.android.com/develop/ui/compose/tooling/previews)
- [Android Developers: Install Android Studio and system requirements](https://developer.android.com/studio/install)
- [Android Developers: Save data in a local database using Room](https://developer.android.com/training/data-storage/room)
- [Android Developers: Enable app optimization with R8](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)
- [Flutter: FAQ](https://docs.flutter.dev/resources/faq)
- [Flutter: Build and release an Android app](https://docs.flutter.dev/deployment/android)
- [React Native: Set up your environment](https://reactnative.dev/docs/set-up-your-environment)
- [Google Search Central: SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
