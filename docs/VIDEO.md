# Team video: storyboard, 3 minutes, team of 3
**What the mission document asks (seen in search summaries of the 2027 document on Dec 25, 2026; we could not open the full text):** an mp4 of at most 3 minutes and 50 MB that presents **the team, not the idea**, answers 5 questions, with every member on screen answering at least one. The idea goes in the 3 slides. We saw four of the 2027 questions: Judgment, Ambition, Empathy and Learning Agility. **Resilience is the fifth in the 2025 document; confirm it on your country's challenge page before filming.**

**Be straight about the help:** the code and the tests in this repo were made with an AI assistant. Say "with AI help" if you talk about building it, and film only what each of you can explain without notes.

Aim for 2:45. In English. Film sideways, by a window, phone microphone close. **Lines in [brackets] are yours to tell. Do not film an invented story.** The facts marked "in the repo" are true and can be shown.

| Time | Picture | Who | Say |
| --- | --- | --- | --- |
| 0:00–0:12 | The three of you around one phone. It shows day 3, someone taps "What if tomorrow is worse?" and it turns red. | All | "We are [names]. We build REBOUND, for the days after a skin procedure. Three people, three ways of seeing it." |
| 0:12–0:44 **Judgment** | A at the table, two printed sheets with different dates. Cut to the screen with a blank date. | A | "We thought two AIs reading a clinic's sheet would be safer than one. We tested 60 sheets. They made the same mistake 17 times out of 18. So we took the second AI out and let fixed rules decide." *(in the repo: nvidia/MEDIDO.md)* Then: [what each of you argued, and how you settled it] |
| 0:44–1:16 **Resilience** (check the wording) | B holds the phone with the skin tone table. Zoom on 0%. | B | "Our photo check worked, on average. Then we looked one skin tone at a time. On the deepest one it saw nothing. We fixed it, and we show the failure on the first page." *(in the repo: eval/photo-tones.mjs; drawn patches, not people)* Then: [how that day felt] |
| 1:16–1:46 **Ambition** | C outside a pharmacy or clinic, no logos, no strangers' faces. | C | "We want nobody to go home with a sheet of paper and a bottle they are afraid to open." Then: [where you want this to be in three years, and why it matters to you] |
| 1:46–2:14 **Empathy** | The three of you working, real footage from these weeks. | A and B | [One real moment when one of you helped another. Say what happened, not "we are a great team"] |
| 2:14–2:36 **Learning agility** | C with notes and the terminal with the 16 real runs. | C | "None of us had used NVIDIA FLARE." [Say this only if it is true.] "We ran it, broke it, and learned that a good average can leave people behind." |
| 2:36–2:45 | Back to the three. The phone shows "Contact my clinic". | All | "Your clinic decides. We help you get through the nights in between." |

## Shots of the product (record once, 40 seconds in total)
1. `/` on a phone: day 3, press "What if tomorrow is worse?", press "Contact the clinic".
2. The bottle: Maya "Not yet", Jordan "Yes".
3. `#/maya/9/today`: Same, None, Save. Three taps, no cut.
4. The skin tone table, zoom on VI.

## Who does what
| | A | B | C |
| --- | --- | --- | --- |
| Before | Writes the bracketed parts with each person | Records the 4 product shots | Finds the places, asks permission |
| Filming | On screen, then camera | On screen, then sound | On screen, then clock |
| After | Checks every number against the repo | Edits, English captions | Exports under 50 MB, watches it on a phone without sound |

## Before sending
- [ ] Everyone answers at least one question
- [ ] More time on the team than on the product
- [ ] Nothing says "tested by patients" or "approved by dermatologists" unless it happened
- [ ] No brand logos, no patient photos, music you may use
- [ ] A person who does not know you can say who each one is
