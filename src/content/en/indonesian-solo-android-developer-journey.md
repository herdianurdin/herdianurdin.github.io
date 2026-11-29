---
title: "The Reality of a Solo Android Developer: Surviving the Google Play Console Ecosystem"
description: "A true story of a journey from a beginner blogger, through account bans, to building sustainable digital assets while working as a full-time teacher."
pubDate: 2026-10-01T09:56:00Z
updatedDate: 2026-11-29
coverImage: "../../assets/images/indonesian-solo-android-developer-journey.webp"
tags: ["solo-developer", "android", "google-play", "journal", "kotlin"]
isDraft: false
idSlug: "perjalanan-android-developer-indonesia"
---

Surviving as a _solo developer_ in the Google Play ecosystem is not about who can build the most advanced application overnight. It is a game of endurance, consistent code maintenance, and the ability to swallow your ego when faced with algorithmic rejections.

Long before I understood Kotlin-based application architecture or App Store Optimization (ASO), this journey began from a much messier place.

## The Phase of Confusion and Tech Stagnation

In 2015, I started everything as an insecure middle school _blogger_. I built a blog, watched its traffic grow, lost my confidence, and then deleted it. This destructive cycle kept repeating. In that era, I had never touched a single line of code. My technical understanding was strictly limited to reinstalling operating systems, cleaning friends' PCs, and experimenting with Linux Ubuntu.

Entering high school (2016-2019), my technological exploration practically died. There were no relevant tech subjects, my hardware was severely limited, and my family's financial struggles completely blocked my access to tinkering with tech. This phase was filled with a series of academic rejections—from failing the national university entrance exams (SNMPTN and SBMPTN) to official academy tests yielding zero results. I eventually enrolled in an Informatics Engineering major at a private university in Cianjur, driven more by my family's demand for a bachelor's degree than my own personal ambition.

## Bitter Lessons from My First Console Account

The year 2020 was a turning point. Amid a financial crisis and the COVID-19 pandemic, I started taking various free courses on Dicoding—exploring everything from _Machine Learning_ and _Web Development_ to _Android_.

Desperate for direction, I opened my very first Google Play Console account. Blind to copyright rules and Google's strict policies, I released a _Flappy Bird_ clone using the original assets and characters. The result? A bug-ridden app, copyright complaints and policy notices, and ultimately, termination of that account.

> **First Technical Lesson:** This experience forced me to understand that _development_ is not just about writing code that compiles; it also requires respect for originality, licensing, and Google Play's policies.

For a broader reflection on licensing, piracy, and respecting developers' work, read [From Pirate to Developer](/en/blog/software-ethics-and-piracy/).

## The Pivot to Native Kotlin and Kampus Merdeka

Refusing to give up, I joined the Jabar Coding Camp Batch 1 for a React Native class and graduated as the top student. However, trying to learn _cross-platform frameworks_ like Flutter and React Native at the same time only caused more confusion. Ultimately, I made the most crucial architectural decision: **returning purely to Android Native development using Kotlin.**

This decision was solidified when I was accepted into the Kampus Merdeka program for Android Development by Dicoding. Going through this intensive program alongside my regular university workload, mandatory community service (KKN), and thesis proposal preparation—without any schedule compensation from my university—was the most physically and mentally draining period of my life. Yet, I managed to survive and once again graduated as one of the top students.

## Publishing My First App and Survival Strategies

Feeling a strong sense of responsibility to utilize the knowledge I had gained, I created a new Play Console account. The very first application I released was **[Buku Algoritma dan Pemrograman](https://play.google.com/store/apps/details?id=buku.belajar.algoritmapemrograman)**.

Lacking a mentor left me completely lost regarding monetization and promotion, until I joined a mobile programming masterclass with Mr. Rysa Sahrial, the _founder_ of Aliendroid. From there, my understanding of _App Store Optimization_ (ASO), keyword research, production cycles, and ad placement strategies (AdMob) finally took shape.

| Application Name                                                                                                                     | Category  | Achievements & Status                      | Release Year |
| :----------------------------------------------------------------------------------------------------------------------------------- | :-------: | :----------------------------------------- | :----------: |
| [Buku Algoritma & Pemrograman](https://play.google.com/store/apps/details?id=buku.belajar.algoritmapemrograman)                      | Education | First release post-mentoring.              |     2023     |
| [Asmaul Husna Arti dan Makna](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna) | Religion  | Gained stable organic traction.            |     2024     |
| [Simulasi CPNS](https://play.google.com/store/apps/details?id=tescpnsasn.simulasicatcpns.bimbelcpnsjadiasn)                          | Education | Top 7 Event (2024), Peak _revenue_.        |     2024     |
| [Tes Potensi Akademik](https://play.google.com/store/apps/details?id=psikotes.tespotensiakademikbappenas.ujiantpa)                   | Education | Supplementary portfolio and passive asset. |     2024     |

The **[Simulasi CPNS](https://play.google.com/store/apps/details?id=tescpnsasn.simulasicatcpns.bimbelcpnsjadiasn)** app became my breakthrough. In 2024, this application reached the _Top 7_ in a major event and generated my first Rp7.5 million within 3 months. That number gradually stabilized between Rp600,000 to Rp1 million per month in the following years (2025-2026).

To corporate _developers_, these figures might seem minuscule. However, considering my starting salary as a contract teacher was only Rp500,000 per month (before rising to Rp1.9 million in 2026 after certification), the ad revenue from my Play Store apps was a literal lifeline.

## Why Do My Apps Keep Surviving?

Many beginner _developers_ ride the initial _hype_ only to disappear when their apps are _suspended_ by Google. So, why have my applications remained available for years without massive new feature rollouts? A major part of my answer is **routine technical maintenance**. Maintenance does not guarantee immunity from enforcement or future compatibility problems, but it helps keep an app working and gives me a chance to respond to platform changes.

The following is an illustrative dependency block using Gradle version-catalog aliases. The aliases must already be defined in the project's `gradle/libs.versions.toml`; this is not a complete, copy-and-paste build file. I avoid hard-coding versions here because AndroidX libraries and Google Mobile Ads have separate release and migration schedules.

```kotlin
// Example dependency declarations in build.gradle.kts
dependencies {
    // AndroidX Core KTX utilities. This does not set the app's target API level.
    implementation(libs.androidx.core.ktx)

    // Use the Google Mobile Ads SDK generation selected for the project.
    implementation(libs.google.mobile.ads.next.gen)

    // Room provides a persistence layer over SQLite.
    implementation(libs.androidx.room.runtime)
    ksp(libs.androidx.room.compiler)
}
```

The fixed versions in my earlier project snapshot—Core KTX 1.13.1, Google Mobile Ads 23.0.0, and Room 2.6.1—should not be treated as current recommendations. Google deprecated the legacy Mobile Ads SDK v23 line in February 2026 and identified its **Google Mobile Ads Next-Gen SDK** as the preferred SDK for new Android integrations in July 2026. Next-Gen uses a different Gradle artifact from the legacy `play-services-ads` dependency; it is not just a version-number update. Its setup guide currently lists `minSdk` 24 or higher, `compileSdk` 35 or higher, and Kotlin 1.9 or higher. The legacy SDK follows a separate migration schedule; for example, legacy v25.5.0 also raises the minimum Android API level to 24. Before changing versions, check the official [Next-Gen setup guide](https://developers.google.com/admob/android/next-gen/quick-start), its [migration guide](https://developers.google.com/admob/android/next-gen/migration), and your app's compatibility requirements.

I routinely execute the following:

1. Reviewing Google Play's target API requirements and updating the app's `targetSdk` when required. As of **August 31, 2026**, new mobile apps and app updates submitted to Google Play must target Android 16 (API level 36) or higher. Existing mobile apps generally need to target Android 15 (API level 35) or higher to remain available to new users on newer Android versions. Exceptions and extensions can apply, so check the current [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878). The `targetSdk` setting is configured in the app module; updating Core KTX does not change it.
2. Reviewing and updating key dependencies, including the Google Mobile Ads SDK and User Messaging Platform (UMP), according to their release notes, compatibility requirements, and applicable privacy and consent requirements. GDPR is one relevant framework, not the only privacy requirement.
3. Reviewing Play Console policy notices and making the code, permissions, disclosures, and app behavior changes actually required by the relevant policy. A routine refactor alone does not establish policy compliance.

## Resolutions for the End of 2026

Today, I frequently receive offers in my inbox from people willing to buy this Developer Console account for $1,000 to $2,000. I always decline those offers. These offers should not be treated as permission to sell credentials or transfer an account privately: Google requires eligible ownership changes to use its formal [Play Console account-transfer process](https://support.google.com/googleplay/android-developer/answer/10788890), and prohibits account sales or purchases through third-party marketplaces or other illegitimate means.

Currently, my daily life from Monday to Saturday is consumed by my responsibilities as a teacher and school IT operator. My software and hardware are becoming outdated, my storage is full, and component prices keep climbing. Nevertheless, the technical foundation and digital assets I have established are tangible proof of my past hard work.

Hopefully, by the end of 2026, I can allocate the time and _budget_ to upgrade my "weapons" (_devices_), deepen my knowledge once more, and dive fully back in as a full-time _Software Developer_.
