<div align="center">

<img src="img/readme/cover.jpg" alt="À lố: a rental alley in Vietnam at golden hour, with Linh at the iced-tea table and a small dog named Abi" width="100%">

# À lố

**A 3D web game about the phone scams that target students in Vietnam.**

### [▶ Play in your browser](https://hinastique07.github.io/a-lo/)

Pick **English**, then **Quick game**. It takes about 5 minutes, with nothing to install.

[Tiếng Việt](README.vi.md) · Made for Cosmo Hacks

</div>

You are a first-year student living in a small rental alley. You pick a part-time job, you have rent to pay, and your phone keeps asking for help. Every request comes down to two questions:

> **Is this really the person you know? And is the story true?**

"À lố" is roughly "Hellooo?", what you say when you pick up the phone.

| ![A chat with Linh, who asks to borrow 1.5 million đồng](img/readme/chat.jpg) | ![A fake police captain sends a misspelled summons during a call](img/readme/police-call.jpg) |
|:---:|:---:|
| A friend asks for money. Or someone using Linh's account does. | A "police captain" from District Three and a Half. |
| ![A gift stall promoter asks for your phone and a face scan](img/readme/gift-stall.jpg) | ![The rental alley in the afternoon](img/readme/alley.jpg) |
| Free teddy bear. They only need your phone and your face. | Home. Abi, the dog, is real. |
| ![The street at night in the rain](img/readme/rain.jpg) | ![Colourful houses along the canal](img/readme/canal.jpg) |
| The street changes with the time of day and the weather. | The end of the alley. |

## How it plays

1. **Talk.** Ask up to three questions. After that they lose patience.
2. **Check.** Ask someone outside the chat. Each check costs a half-day, and you only have a few.
3. **Decide.** Send the money, or say why not.

Refusing everyone doesn't work. Some friends really are in trouble, and turning them away costs you too.

| | The story is true | The story is false |
|---|---|---|
| **It is really them** | A friend in need | A friend who is being scammed too |
| **It is someone else** | A real story, borrowed by a stranger | Fake from start to finish |

## Worth a look

- **First, find a room.** The nine-month game opens at a bus station with two suitcases and nowhere to sleep. Visit four real rooms, meet the owners, check what the photos hide, then sign. A fifth listing is a deposit scam. Your choice sets your rent and your free time for the year.
- **The scammer learns.** The final call reuses the trick you fell for earlier. Question him back until he hangs up, or simply hang up.
- **Four part-time jobs, four stories.** Make coffee, deliver parcels, run the till at a corner shop, or tutor a ten-year-old. Each job plays differently, meets its own kind of scam, and has its own three-chapter story. No job, no wages.
- **Twelve endings.** The last chapter of your job's story can go three ways. Evidence you kept from earlier chapters makes the best one easier to reach.
- **Eight side quests.** Find a lost sandal, tear down loan shark flyers, teach the dog. All optional, all paid.
- **Two sides of a canal.** Cross the footbridge or take the bus to North Bank: a walking street, a dorm, an apartment block, a bus station, and 12 neighbors who each have a story to check. In the 9-month game it pays to go there: buy a used bike, carry fruit crates off the boats, collect a parcel from home, join a study group, or pawn a watch.
- **Under the viaduct.** Through the school gate there is a parcel depot, a tutoring house, a vegetable patch and a ring for marbles.
- **Surprise messages.** A scholarship abroad, a tutoring job, easy work from home, a bubble tea voucher, a ward officer, a relief fund, a power cut, a new friend. Each one can be real or fake. Stay silent and they chase you; report the fake ones and they never come back. The quick game includes the scholarship one.
- **A police station and a neighborhood office.** Walk over and ask in person, and it costs no half-day. You can also help out there: take hotline calls, sort real letters from fake ones, or read a warning over the alley loudspeaker.
- **A first year with a shape.** The nine months are split into five chapters, and each one builds to a big event that plays differently: race down the alley at night peeling fake QR stickers, check tickets at the gate of a charity concert, go home for Tết and teach your grandmother to hang up, then save your friends while someone messages them from your stolen account. The last chapter is the 9 PM call. Three small jobs in each chapter give you an edge when the event comes.
- **One park, nine events.** Every month something new opens by the canal: a club fair, a job fair, a Tết ticket stall. Bảy Màu keeps coming back in a new outfit. Ask around, find the one clue that proves it, and call him out in front of everyone. Three of the events are honest, so accusing blindly backfires. The quick game includes the first one.
- **Classes you actually attend.** Behind the clock tower there is a back campus with a lotus pond, a computer lab, a basketball court, an auditorium, a music room and club corners. Each week mixes a lecture with roll call, a lab where you point out what is wrong on a screen, and either a basketball test or a presentation with questions from the audience.
- **The replay.** At the end you see each case again, with the person who could have told you the truth.
- **The before-and-after check.** Five messages before the game and five after. It scores spotting risky messages and trusting normal ones separately, and scores stay on your device.
- **Twenty-six small games.** Marbles, table tennis, hopscotch, a skateboard, a piano and more, each with its own controls and your best score.
- **The family card.** Pick a secret question only your family can answer, and send it to them.
- **Everything is made in code.** Every 3D model, texture and sound is generated by the game. There are no model files and no audio files.

## Is checking really the best strategy?

`test/simulate.js` lets simple bots play the 9-month game, 1,500 times each:

| Strategy | Games won |
|---|---:|
| Believe everyone | 0% |
| Refuse everyone | 1% |
| Guess | 15% |
| Check, then judge right 75% of the time | 71% |
| Check, then judge right 90% of the time | 91% |

## Controls

| | Computer | Phone |
|---|---|---|
| Walk, run | `W` `A` `S` `D`, hold `Shift` | Left stick |
| Look | Mouse | Swipe |
| Talk, use things | `E` | On-screen button |
| Open the phone | `F` | Phone icon |
| Jump, sit | `Space`, `Ctrl` | Buttons on the right |
| Call Abi | `Q` | Paw button |
| Help, pause | `H`, `Esc` | Button at the top left |

You can install the game like an app from the browser menu, and it works offline after the first visit. If your device can't run 3D, it switches to a phone-only version.

## Good to know

- The Quick game is fully in English. In the 9-month game, many later messages and scenes are still in Vietnamese, and so are the signs in the alley.
- Fake police officers pressure you in two calls, one of them only in the 9-month game. Both calls have a skip button.

## Run it yourself

Download the code and open `index.html`. There is no build step. The checks need Node.js:

```
node test/rules.test.js    # game rules
node test/simulate.js      # balance, the table above
node test/en.test.js       # missing English lines
```

Plain HTML, CSS and JavaScript, with three.js for 3D:

```
index.html     the only page
js/content/    requests, messages, dialogue, the English dictionary
js/game/       rules, phone, classes, jobs and quests, sound
js/world/      the 3D neighbourhood and everyone in it
css/  img/     interface and images
lib/           three.js
test/          rule checks and the simulation
sw.js          offline play
```

A file-by-file guide is in the [Vietnamese README](README.vi.md#code-gồm-những-gì).

## Credits

- [three.js](https://threejs.org) r160, MIT licence.
- **AI tools used:** Claude (Anthropic) helped with ideas and rule design, wrote most of the code, built the 3D scenes and drafted most of the dialogue.
- The alley and its characters are fictional. The football and esports shirts are fan drawings made for fun. Names, logos and crests belong to their owners, and the game is not affiliated with any club, team or brand.
