---
title: "From Pirate to Developer: Understanding the Value of Work and Software Ethics"
description: "A reflection on leaving the misguided justification for software piracy, discovering open-source alternatives, and navigating monetization as an indie developer."
pubDate: 2026-10-06T10:00:00Z
updatedDate: 2026-11-29
coverImage: "../../assets/images/software-ethics-and-piracy.webp"
tags: ["journal", "opinion", "open-source", "indie-developer", "mindset"]
isDraft: false
idSlug: "etika-software-dan-pembajakan"
---

Becoming a _software engineer_ didn't just overhaul how I think logically; it also shattered my old paradigm regarding intellectual property.

Back then, as a college student from a lower-middle-class economic background, using pirated software was the norm. From the operating system to the supporting apps for college assignments on my old Dell Latitude E5450 laptop, everything was a _crack_. At that time, I felt "entitled" to pirate due to financial limitations, completely unaware of the ethical and legal implications of those actions.

## Misguided Doctrine and the Escape to Linux

My justification for piracy was worsened by the doctrine of a high school IT teacher. He was a genius but an arrogant figure. One of his most misguided doctrines was, _"Copyright doesn't exist, because all knowledge and creations fundamentally come from God."_

That absurd statement fooled me for years. The first turning point happened not because of a moral realization, but out of technical frustration. The Windows operating system at that time felt extremely heavy, messy, and unoptimized for an old laptop. I finally decided to migrate to Linux.

It was in this Linux ecosystem that my eyes were opened. I began interacting with _Open Source Software_ (OSS), reading documentation, and examining code that developers had made available under open-source licenses. I also began to understand that "open source" describes the permissions and conditions provided by a license. The [Open Source Initiative's definition](https://opensource.org/osd) allows open-source software to be sold, and the license still sets conditions that users and distributors must follow.

When I tried to build my first Android application—a [simple MP3 Player modified from public _source code_](https://github.com/herdianurdin/mp-simple-music-player-2021)—I finally realized how complicated, exhausting, and mind-boggling it is to build software. From there, my respect for a _developer_'s hard work began to grow.

In Indonesia, computer programs are protected works under **[Law No. 28 of 2014 on Copyright](https://peraturan.bpk.go.id/Download/28018/UU%20Nomor%2028%20Tahun%202014.pdf)**. The law grants copyright owners economic rights over acts such as reproduction and distribution, subject to the law's limitations and exceptions. For example, Article 45 allows a lawful user to make one copy or adaptation of a computer program for specified research and development or archival purposes. This is one reason it is important to distinguish a valid license or statutory exception from simply copying software without permission.

## The Halal-Haram Dialogue: Advice That Changed My Direction

That technical awareness was later reinforced by a moral conversation with one of my lecturers. He shared his past experience when he was actively working as a graphic designer using unlicensed copies of Photoshop and CorelDraw.

He said his business was running very smoothly and generated an income that supported his family. However, he described an invisible price to pay: he felt a sense of emptiness and his family lacked peace. He also mentioned that his children frequently fell ill during that period. After introspecting, he came to believe that using unlicensed software to earn a living was ethically and religiously wrong, and that the income did not feel blessed (_haram_) to him. The health problems he described are part of his personal story; they do not establish that software piracy caused his children's illnesses.

From that day on, my lecturer switched to no-cost design tools such as **Krita**, **GIMP**, and **Inkscape**, and gradually purchased commercial licenses as his finances improved. These tools are available under open-source licenses, whose terms still need to be respected.

> **New Principle:** If you cannot afford proprietary software, look for lawful no-cost alternatives. Open-source software is one option, but always read and follow its license. Using or distributing software without permission can infringe copyright; calling it "theft" here expresses my moral judgment, not a substitute for the legal definition of a specific offense.

## Current Reality: The Cost of Software Can Rival Hardware

Armed with this awareness, I committed to "migrating". When I started earning an income from teaching at a vocational high school and developing apps, I strictly set aside money to buy _software_ licenses.

Today, I make a deliberate effort to use properly licensed or legally obtained software across my laptop and smartphone. This includes **Office Home 2024**, **PDFelement**, and **Filmora 14**, along with _games_ I legally purchased on **Steam** and premium apps and _games_ for my phone. One licensing detail is worth noting: Microsoft lists [Office Home 2024](https://www.microsoft.com/en-us/microsoft-365/p/office-home-2024/cfq7ttc0pqvj) for home and school use on one PC or Mac and specifies non-commercial use, so the product name alone should not be read as a license for every kind of commercial activity.

If I compare my spending on software with the cost of my hardware, there is a rather interesting financial reality:

| Component                    | Specification / Details                                  | Approximate Cost (IDR)       |
| :--------------------------- | :------------------------------------------------------- | :--------------------------- |
| **Hardware (Laptop)**        | Dell Latitude 5300 (Core i5 Gen 8, RAM 16GB, SSD 256GB)  | 2,999,000                    |
| **Windows 11 OS**            | Original OEM license included with the device            | Included in laptop           |
| **Software & Game Licenses** | Office Home 2024, Filmora 14, PDFelement, Steam, mobile apps | **Nearly 3,000,000 in cumulative spending** |

My cumulative spending on software, games, and mobile apps has come close to the purchase price of the laptop. This is not a like-for-like valuation: the figure combines purchases and licenses across several devices, while the laptop figure is the price of one piece of hardware.

I once expected genuine software to run much faster than pirated versions. In my own use, the performance difference between the same applications was not significant. A legitimate license is not a performance upgrade by itself; its value for me is using software within its terms, receiving the updates and support included with the product, and having greater peace of mind. There is one thing that cannot be hacked: **peace of mind and pride.**

## The Other Side of the Developer (Indie Dev)

As a _developer_ whose apps are used by many people on the Play Store, I deeply understand the importance of user appreciation. I also believe that if I respect other people's work, my work will eventually be respected too.

If my pure intention was solely for charity, I wouldn't place ads. But the reality is, my financial condition and salary as a contract teacher have their limits. Ad _revenue_ (AdMob) is the lifeline for my operations.

I am fully aware of user complaints regarding apps that sometimes slow down. Looking at the stack traces and ANR reports in my developer tools led me to investigate ad initialization and loading in some cases. However, I should not claim that most of my apps' ANRs come from an ad-loading queue blocking the _UI Thread_ unless the individual ANR clusters and traces support that conclusion. Android can report an ANR when the main thread is blocked for too long ([Android ANR guidance](https://developer.android.com/topic/performance/anrs/diagnose-and-fix-anrs)). Google also documents that Mobile Ads SDK initialization or ad-loading work can contribute to ANRs if it is handled poorly, and provides [optimization guidance](https://developers.google.com/admob/android/optimize-initialization) for moving time-consuming work away from the main thread.

So, why don't I make a paid version (_Premium/Pay-Once_) without ads?

1. **Accessibility:** I want my apps (like exam simulations and educational tools) to remain freely accessible to anyone, especially those in the same situation I was in the past.
2. **Readiness:** At the time, I was not prepared to manage the payment setup and administrative responsibilities that I associated with selling apps. That was my personal readiness concern, not a claim that every paid app universally requires complex legal documents or cross-border tax arrangements.

Respecting the hard work of _developers_ is the first step to becoming part of a healthy tech ecosystem. Developers are also human beings who need to eat. If you can't afford to buy their work, look for a lawful alternative. Do not use or distribute software without permission, because doing so can disregard rights that belong to the people who created it.
