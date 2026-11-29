---
title: "The Reality of Being a Programmer: Why Reading Code is Far More Important Than Writing It"
description: "A survival guide for aspiring software engineers: from the illusion of generative AI speed, the importance of algorithmic foundations, reading technical documentation, to the value of internships."
pubDate: 2026-10-05T10:00:00Z
updatedDate: 2026-11-29
coverImage: "../../assets/images/the-reality-of-being-a-programmer.webp"
tags: ["journal", "software-engineer", "opinion", "mindset", "beginner"]
isDraft: false
idSlug: "realitas-menjadi-programmer"
---

If you plan to dive into the world of _software engineering_, prepare yourself to face a technical reality that is rarely discussed: you must build the mental endurance to read.

Based on my experience—from my early days of learning to code (2019-2022) to operating fully as a _solo developer_ (2023-present)—the daily grind of a _programmer_ is not 100% typing syntax in front of a screen. In my rough personal estimate, **around 60-80% of my time is spent reading and understanding code, tracing _stack trace errors_, and dissecting documentation.** This is not a measured industry-wide statistic; the ratio can differ significantly depending on the role, project, and stage of development. The remaining time is used for writing and changing code. Even over the last three years, where my routine has focused more on the _maintenance_ and dependency updates of my Play Store apps, reading has taken up an even larger share of my work.

## The Instant Syndrome in the Generative AI Era

There is a rather concerning phenomenon when observing the learning trends of aspiring _programmers_ today. The era of artificial intelligence and generative _tools_ can encourage an instant-gratification mentality. Speeding up workflows using AI is indeed efficient, but sacrificing the process of deep understanding just to get a line of code that "simply works" is a ticking time bomb for the system you are building.

I started my career during a transition period. The internet was adequate, but solutions still existed as scattered _puzzle_ pieces across StackOverflow, official documentation, and open forums. Manually piecing these fragments together taught the fundamental essence of this profession: **absolute patience and high-level meticulousness.**

Let's look at two simplified patterns: code copied from an AI response without understanding or verification, compared with code that has been checked against documentation and designed with the system architecture in mind. This is an illustration of the habits I want to contrast, not proof that all AI-generated code is wrong or that manually written code is automatically correct:

```kotlin
// ❌ SYNCHRONOUS EXAMPLE (AI Copy-Paste Without Review):
// The request blocks the calling thread. On Android, calling this on the
// main thread can freeze the UI or trigger NetworkOnMainThreadException.
fun fetchUserData() {
    val url = URL("https://api.example.com/user")
    val connection = url.openConnection() as HttpURLConnection
    if (connection.responseCode == 200) {
        val result = connection.inputStream.bufferedReader().readText()
        println(result) // Manual parsing that is prone to crashing
    }
}

// ✅ STRUCTURED EXAMPLE (After Reading & Understanding the Concepts):
// Assumes apiService.getUser() is a Retrofit-style suspend endpoint
// returning Response<User>. The service/client handles the network call.
// A suspend modifier alone does not move blocking work off the main thread.
suspend fun fetchUserData(apiService: ApiService): Result<User> {
    return try {
        val response = apiService.getUser()
        val user = response.body()
        if (response.isSuccessful && user != null) {
            Result.success(user)
        } else {
            Result.failure(IllegalStateException("Failed to fetch data: ${response.code()}"))
        }
    } catch (e: kotlinx.coroutines.CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.failure(e)
    }
}
```

The first example performs a synchronous network request. In an Android application, network operations must not run on the main UI thread. The second example assumes that the service implementation already provides a main-safe suspending call, as networking libraries such as Retrofit can do. When working with a blocking API instead, you must move that operation to an appropriate dispatcher, commonly `Dispatchers.IO`, rather than relying on the `suspend` keyword by itself. See the Android guidance on [network operations](https://developer.android.com/develop/connectivity/network-ops/connecting?hl=en) and [coroutine dispatchers](https://developer.android.com/kotlin/coroutines/coroutines-adv?authuser=54). The example uses Kotlin's standard `Result.success()` and `Result.failure()` functions; coroutine cancellation is rethrown instead of being converted into an ordinary failure. See the Kotlin [Result API](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-result/) and Android's [coroutine best practices](https://developer.android.com/kotlin/coroutines/coroutines-best-practices).

> **Case Study: The Augmented Reality Project Crisis**
> When ChatGPT first _boomed_, a narrative emerged that _coding_ would become fully automated. During that time, I was working on my final Kampus Merdeka project. My team became dysfunctional and nearly failed due to unpreparedness, forcing me to take over almost the entire development process.
>
> The biggest challenge was resolving _errors_ in the _Augmented Reality_ (AR) implementation on _smartphones_. The AI tools I tried at the time repeatedly produced code that did not match the library's actual API and would not even _compile_. This describes my experience with that project, not a claim that every AI tool always behaves this way. With only one week left before the deadline, I spent **days solely reading raw documentation and tracking down the root cause (_debugging_)**. The module was finally executed successfully not because of instant _copy-paste_ code, but due to the meticulousness of manually dissecting the _library_'s workflow.

## A Logical Roadmap for Beginners

In a lightning-fast tech ecosystem, the pressure to know every single update is high. However, you are not required to master all of them. Simply knowing that a technology exists is often enough to build your insight. If you are just starting out, apply the following structured steps:

### 1. Build a Logical Foundation Without _Libraries_

Start with **Algorithms and Basic Programming**. Choose one solid programming language (like Kotlin, Java, or Python) that supports procedural and Object-Oriented Programming (OOP) paradigms. **As a starting learning strategy, avoid relying on modern _frameworks_ in this phase.** The goal is to understand the language and core problem-solving concepts first; this is not a universal ban on frameworks. Once the fundamentals are clearer, you can use a framework to build projects while continuing to strengthen those foundations.

Focus on solving raw logical problems. The effects may not change your life overnight, but regular practice can help develop _Computational Thinking_ and make your problem-solving process more structured.

### 2. Pick One Battlefield (Avoid FOMO)

Once your algorithmic foundation is solid, map out the existing technologies: _Web Apps_, _Mobile Apps_, _Game Development_, or _Artificial Intelligence_.

In various discussions with fellow students and developers, the advice I always emphasize is: **Pick one field as your primary focus and give it sustained attention.** Don't fall victim to FOMO (_Fear of Missing Out_) by jumping between programming languages (_tech stack switching_) just because of a fleeting trend. Explore other areas when you have a reason to compare them, but build enough depth in one field to produce real, useful work. Developing expertise in one domain is more valuable than knowing a little bit about everything but being unable to build anything.

### 3. Master the Software Ecosystem (Non-Coding)

Writing code is only a fraction of _software engineering_. You must start reading and understanding the system development lifecycle:

- _Software Development Life Cycle_ (SDLC)
- Development Methodologies (Agile/Scrum)
- Software Architecture (e.g., Clean Architecture)
- Relational Database Design

### 4. Seek Real-World Experience (Internships)

Aside from formal training, an internship can be one of the most valuable ways to gain experience by diving directly into the industry. This is where you can acquire new knowledge and a picture of the working world that is difficult to get just from classes or tutorials. Try to discuss things more often with _senior developers_ at your internship and use that momentum to build your network.

Of course, the reality of internships isn't always pretty. It's entirely possible that you'll be placed in a company that expects grueling or exploitative work. If you find yourself in this situation, **do not assume you must endure it silently**. Keep a clear record of what is happening, discuss the situation with your campus internship coordinator, supervisor, or a trusted mentor, and ask about options such as intervention or a different placement. Prioritize your safety and well-being. Whether to stay briefly while seeking a solution is a personal decision, not a rule that every intern should follow. This happened to a friend of mine who had a terrible internship at Company X, before eventually securing a great internship and a full-time position at Company Y.

To be honest, I am a bit embarrassed discussing this part because I personally never reached the stage of interning at an IT company. Time constraints and past financial conditions forced me to take any job available, which ultimately led me to become a teacher while simultaneously working independently as an _indie developer_. However, for those of you who have the opportunity and time, the internship route is worth considering. It can be a valuable way to learn how a team and a real workplace operate, although it is not the only way to gain practical experience.

## Debunking Myths: Mathematics and English

**"Does a programmer have to be good at math?"**
The answer is **not necessarily, especially when "good at math" means mastering advanced mathematics**. The amount and depth of mathematics depend on the field and the work you do. _Machine Learning_ and _Data Science_ often use areas such as statistics, linear algebra, and calculus, but the exact requirements differ between roles and projects. Other fields, including game physics, computer graphics, scientific computing, and cryptography, can also involve substantial mathematics.

For many everyday software engineering tasks, practical arithmetic, comparisons, and logical reasoning may be enough to get started. However, saying that programming requires only **logic** would be too simplistic. [As I previously discussed in my journal about the impact of coding on life](/en/blog/the-impact-of-coding-on-life/), computers can perform calculations once we define the instructions and rules, but we still need enough mathematical understanding to model the problem correctly and check whether the result makes sense.

**"Does a programmer have to be fluent in English?"**
You do not necessarily have to be fluent in spoken English, but **technical reading comprehension is a very useful skill**.

Much of the widely used technical documentation is written in English, and many Stack Overflow discussions and SDK release notes are written in English too, although not every resource is. It must be understood that general conversational English is different from _Technical English_. I do not claim to be an English expert myself, but the habit of constantly reading technical documentation has made me more accustomed to understanding its context and instructions. Translation tools can help when you get stuck, but being able to read technical material directly will make learning and troubleshooting easier.

## Conclusion

Becoming a _programmer_ is a declaration to become a lifelong learner. After building your foundations and gaining practical experience—through an internship, independent projects, or work—the decision is in your hands: whether you want to continue a career in an IT company or build your own products as an _indie developer_. Whichever path you choose, keep learning, discuss often, maintain good relationships with fellow developers, and most importantly, never be too lazy to read.
