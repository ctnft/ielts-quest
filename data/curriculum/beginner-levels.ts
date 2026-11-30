import { buildUnitReview, type Exercise, type Lesson, type LessonKind, type Unit } from "@/lib/curriculum-engine";

/**
 * WORLD 01 — STARTER MEADOW · Beginner English foundation (curriculum levels 1–10).
 * Original content written for IELTS Quest. Translations use Bahasa Indonesia.
 * Each level: 3 lessons × 5 exercises, an automatic review lesson (Level 10: a checkpoint) and a unit chest.
 */

type Draft = Exercise extends infer E ? (E extends Exercise ? Omit<E, "id"> : never) : never;

function lesson(unitId: string, n: number, title: string, objective: string, kind: LessonKind, exercises: Draft[], minutes = 3): Lesson {
  const id = `${unitId}-l${n}`;
  return { id, unitId, title, objective, kind, minutes, exercises: exercises.map((exercise, i) => ({ ...exercise, id: `${id}-${i + 1}` }) as Exercise) };
}

function unit(number: number, title: string, description: string, lessons: (unitId: string) => Lesson[], finale?: (unitId: string, lessons: Lesson[]) => Lesson): Unit {
  const id = `u${String(number).padStart(2, "0")}`;
  const authored = lessons(id);
  const last = finale ? finale(id, authored) : buildUnitReview({ id, title }, authored, `${id}-review`);
  return { id, number, title, description, lessons: [...authored, last], chest: true };
}

/* ───────── Shared passages ───────── */

const AVA_DIALOGUE = "Ava: Hi! I'm Ava. What's your name?\nBen: Hello, Ava. I'm Ben.\nAva: Where are you from, Ben?\nBen: I'm from Canada. And you?\nAva: I'm from Brazil. I'm a student here.";
const MILA_SCHEDULE = "MILA'S MONDAY\n6:30 — Wake up and have a shower\n7:15 — Breakfast with her brother\n8:00 — Take the bus to college\n12:30 — Lunch in the library café\n4:00 — Football practice\n9:30 — Read a book and go to bed";
const TOWN_NOTES = "TOWN MAP NOTES — Oak Street\nThe library is on Oak Street, next to the bank.\nThe café is opposite the library.\nThe park is behind the school.\nThe station is at the end of Oak Street, on the right.";
const CAFE_DIALOGUE = "Waiter: Good afternoon. What would you like?\nNina: A cheese sandwich and an orange juice, please.\nWaiter: Small or large juice?\nNina: Large, please. How much is that?\nWaiter: That's six pounds twenty.\nNina: Here you are.";
const CLUB_NOTICE = "ENGLISH CLUB\nWhen: Every Thursday, 3:30–5:00 p.m.\nWhere: Room 12, second floor\nWhat to bring: a notebook and a pen\nFree for all students. New members are welcome!";
const VILLAGES = "Ashford is a small, quiet village in the hills. There is one shop and there are two cafés. Brookton is bigger and noisier than Ashford. There are many shops, a cinema and a busy train station.";
const LIBRARY_TEXT = "Seabright Library opened in 1998. It has more than 20,000 books and a small café on the ground floor. Every Saturday, volunteers teach free computer classes for older people.";

export const BEGINNER_UNITS: Unit[] = [
  /* ───────── LEVEL 01 ───────── */
  unit(1, "First Words & Introductions", "Say hello, introduce yourself and use the verb “to be”.", (u) => [
    lesson(u, 1, "Hello, Adventurer!", "Greet people at different times of day.", "vocabulary", [
      { type: "multiple-choice", topic: "Greetings", skill: "vocabulary", prompt: "It's 8 a.m. You meet your teacher. What do you say?", options: ["Good morning!", "Good night!", "Goodbye!", "Good evening!"], answer: 0, hint: "Think about the time: 8 a.m. is in the morning.", explain: "We say “Good morning” before 12 p.m. “Good night” is only for going to bed." },
      { type: "match-pairs", topic: "Greetings", skill: "vocabulary", prompt: "Match the English to Bahasa Indonesia.", pairs: [["Good morning", "Selamat pagi"], ["Goodbye", "Selamat tinggal"], ["Thank you", "Terima kasih"], ["Nice to meet you", "Senang bertemu denganmu"]], explain: "These four phrases are the most useful first words in English." },
      { type: "listen-choose", topic: "Introductions", skill: "listening", prompt: "What is the speaker's name?", audio: "Hi, I'm Sara. Nice to meet you.", options: ["Sara", "Maria", "Lina", "Anna"], answer: 0, explain: "She says “I'm Sara” — “I'm” is the short form of “I am”." },
      { type: "translation", topic: "Greetings", skill: "vocabulary", english: "Nice to meet you.", options: ["Senang bertemu denganmu.", "Sampai jumpa besok.", "Apa kabar?", "Selamat malam."], answer: 0, explain: "We say “Nice to meet you” the first time we meet someone." },
      { type: "listen-repeat", topic: "Introductions", skill: "speaking", text: "Hello, my name is Alex.", explain: "Stress the name: my name is ALEX." },
    ]),
    lesson(u, 2, "I Am, You Are", "Use am, is and are correctly.", "sentence", [
      { type: "fill-blank", topic: "Verb to be", skill: "grammar", sentence: "I ___ a student.", options: ["am", "is", "are", "be"], answer: 0, hint: "I always goes with “am”.", explain: "I am · you are · he/she/it is · we/they are." },
      { type: "fill-blank", topic: "Verb to be", skill: "grammar", sentence: "She ___ from Indonesia.", options: ["am", "is", "are", "be"], answer: 1, explain: "He, she and it take “is”." },
      { type: "word-order", topic: "Verb to be", skill: "grammar", prompt: "Put the words in order.", answer: "They are my friends.", explain: "Subject (They) + verb (are) + the rest." },
      { type: "multiple-choice", topic: "Verb to be", skill: "grammar", prompt: "Which sentence is correct?", options: ["We is happy.", "We are happy.", "We am happy.", "We be happy."], answer: 1, explain: "We, you and they take “are”." },
      { type: "sentence-building", topic: "Verb to be", skill: "grammar", prompt: "Build: “Dia (laki-laki) adalah guru saya.”", answer: "He is my teacher.", distractors: ["She", "are", "am"], explain: "“Dia” for a man is “he”, and he takes “is”." },
    ]),
    lesson(u, 3, "Meet Ava", "Understand and give simple personal information.", "story", [
      { type: "reading-comprehension", topic: "Personal information", skill: "reading", passage: AVA_DIALOGUE, question: "Where is Ben from?", options: ["Brazil", "Canada", "England", "Japan"], answer: 1, explain: "Ben says “I'm from Canada.” Ava is from Brazil." },
      { type: "reading-comprehension", topic: "Personal information", skill: "reading", passage: AVA_DIALOGUE, question: "What does Ava do?", options: ["She is a teacher.", "She is a student.", "She is a doctor.", "It doesn't say."], answer: 1, explain: "Ava says “I'm a student here.”" },
      { type: "dictation", topic: "Personal information", skill: "listening", audio: "I am from Brazil.", accept: ["I am from Brazil", "I'm from Brazil"], explain: "Countries always start with a capital letter: Brazil." },
      { type: "speak-response", topic: "Introductions", skill: "speaking", question: "Introduce yourself: say your name and where you are from.", sample: "Hi, I'm Rina. I'm from Bandung, Indonesia.", checklist: ["I said my name.", "I said where I'm from.", "I used “I am” or “I'm”."], explain: "Two short sentences are perfect for a first introduction." },
      { type: "short-write", topic: "Introductions", skill: "writing", prompt: "Write one sentence about yourself using “I am” or “I'm”.", minWords: 4, anyOf: ["I am", "I'm"], sample: "I am a student from Jakarta.", explain: "Start with I am / I'm, then add one detail: your job, city or age." },
    ]),
  ]),

  /* ───────── LEVEL 02 ───────── */
  unit(2, "Numbers, Time & Dates", "Count, tell the time, and talk about days, months and dates.", (u) => [
    lesson(u, 1, "Count the Coins", "Hear and say numbers clearly.", "vocabulary", [
      { type: "listen-choose", topic: "Numbers", skill: "listening", prompt: "Which number do you hear?", audio: "Fifteen.", options: ["15", "50", "5", "51"], answer: 0, hint: "Listen for the ending: -teen or -ty?", explain: "Fif-TEEN (15) has stress at the end; FIF-ty (50) has stress at the start." },
      { type: "match-pairs", topic: "Numbers", skill: "vocabulary", prompt: "Match the numbers.", pairs: [["13", "thirteen"], ["30", "thirty"], ["19", "nineteen"], ["90", "ninety"]], explain: "-teen numbers are 13–19; -ty numbers are 20, 30, 40…" },
      { type: "multiple-choice", topic: "Numbers", skill: "vocabulary", prompt: "What is 4 + 7?", options: ["eleven", "twelve", "seven", "seventeen"], answer: 0, explain: "4 + 7 = 11, eleven." },
      { type: "dictation", topic: "Numbers", skill: "listening", audio: "Twenty-one.", accept: ["21", "twenty-one", "twenty one"], explain: "You can write numbers as digits or as words." },
      { type: "listen-repeat", topic: "Numbers", skill: "speaking", text: "I have thirteen coins.", explain: "Say thir-TEEN with a long ending." },
    ]),
    lesson(u, 2, "What Time Is It?", "Understand times in conversations.", "listening", [
      { type: "multiple-choice", topic: "Telling the time", skill: "vocabulary", prompt: "7:30 is…", options: ["half past seven", "seven past thirty", "half to seven", "thirty past six"], answer: 0, explain: "“Half past seven” = 30 minutes after seven." },
      { type: "listen-choose", topic: "Telling the time", skill: "listening", prompt: "When does the train leave?", audio: "The train leaves at a quarter to nine.", options: ["8:45", "9:15", "9:45", "8:15"], answer: 0, hint: "“A quarter to” = 15 minutes before.", explain: "A quarter to nine = 15 minutes before 9:00 = 8:45." },
      { type: "fill-blank", topic: "Prepositions of time", skill: "grammar", sentence: "The shop opens ___ 9 a.m.", options: ["at", "on", "in", "to"], answer: 0, explain: "Use “at” with clock times: at 9 a.m., at noon." },
      { type: "sentence-completion", topic: "Telling the time", skill: "vocabulary", before: "Twelve o'clock in the day is called", after: ".", accept: ["noon", "midday"], explain: "12:00 in the day is noon (or midday); at night it's midnight." },
      { type: "translation", topic: "Telling the time", skill: "vocabulary", english: "It's a quarter past ten.", options: ["Jam sepuluh lewat seperempat.", "Jam sepuluh kurang seperempat.", "Jam sebelas tepat.", "Jam setengah sepuluh."], answer: 0, explain: "“Past” = lewat; “to” = kurang. A quarter past ten = 10:15." },
    ]),
    lesson(u, 3, "Days, Months & Dates", "Use days, months and dates with the right preposition.", "vocabulary", [
      { type: "reading-comprehension", topic: "Days and months", skill: "reading", passage: "RIVERSIDE SPORTS CENTRE\nSwimming: Monday and Wednesday, 6 p.m.\nYoga: Tuesday and Friday, 7 a.m.\nThe centre is closed on 25 December.", question: "When are the yoga classes?", options: ["Tuesday and Friday at 7 a.m.", "Monday and Wednesday at 6 p.m.", "Every day at 7 a.m.", "On 25 December"], answer: 0, explain: "“Yoga: Tuesday and Friday, 7 a.m.” Swimming is on Monday and Wednesday." },
      { type: "fill-blank", topic: "Prepositions of time", skill: "grammar", sentence: "My birthday is ___ May.", options: ["in", "on", "at", "to"], answer: 0, explain: "Use “in” with months and years: in May, in 2026." },
      { type: "short-write", topic: "Prepositions of time", skill: "writing", prompt: "Write one sentence about your birthday. Use “in” + month or “on” + date.", minWords: 4, anyOf: ["in", "on"], sample: "My birthday is on the twelfth of August.", explain: "in + month (in August) · on + date (on 12 August)." },
      { type: "listen-choose", topic: "Spelling names", skill: "listening", prompt: "How is the surname spelled?", audio: "My surname is Patel. That's P, A, T, E, L.", options: ["PATEL", "PATTEL", "PETAL", "PATELL"], answer: 0, explain: "Spelling is common in IELTS Listening — write each letter as you hear it." },
      { type: "dictation", topic: "Dates", skill: "listening", audio: "The third of March.", accept: ["the third of March", "third of March", "3rd of March", "3 March", "March 3rd", "March 3", "the 3rd of March"], explain: "We say “the third of March” but can write 3 March." },
    ]),
  ]),

  /* ───────── LEVEL 03 ───────── */
  unit(3, "Daily Routines", "Talk about your day with the present simple and frequency words.", (u) => [
    lesson(u, 1, "Morning Quest", "Name everyday activities.", "vocabulary", [
      { type: "image-select", topic: "Daily activities", skill: "vocabulary", prompt: "Choose the picture for: have breakfast", options: [{ label: "A cup of coffee", icon: "Coffee" }, { label: "The moon at night", icon: "Moon" }, { label: "A bus", icon: "Bus" }, { label: "An open book", icon: "BookOpen" }], answer: 0, explain: "Breakfast is the first meal of the day — often with coffee or tea." },
      { type: "match-pairs", topic: "Daily activities", skill: "vocabulary", prompt: "Match the activities.", pairs: [["wake up", "bangun tidur"], ["have a shower", "mandi"], ["get dressed", "berpakaian"], ["go to work", "berangkat kerja"]], explain: "Many routines use “have”, “get” and “go”." },
      { type: "fill-blank", topic: "Present simple", skill: "grammar", sentence: "She ___ to work by bus.", options: ["go", "goes", "going", "gone"], answer: 1, hint: "He/she/it + verb + s/es.", explain: "With he, she or it, add -s or -es: she goes, he works." },
      { type: "word-order", topic: "Frequency adverbs", skill: "grammar", prompt: "Put the words in order.", answer: "I usually have lunch at one.", explain: "Frequency words go before the main verb: I usually have…" },
      { type: "listen-repeat", topic: "Daily activities", skill: "speaking", text: "I get up at six o'clock.", explain: "Link the words: get-up-at." },
    ]),
    lesson(u, 2, "Always, Usually, Never", "Say how often you do things.", "sentence", [
      { type: "multiple-choice", topic: "Frequency adverbs", skill: "grammar", prompt: "Which word means 100% of the time?", options: ["always", "usually", "sometimes", "never"], answer: 0, explain: "always (100%) → usually → often → sometimes → never (0%)." },
      { type: "sentence-building", topic: "Frequency adverbs", skill: "grammar", prompt: "Build: “Dia (perempuan) tidak pernah minum kopi.”", answer: "She never drinks coffee.", distractors: ["drink", "always"], explain: "never = tidak pernah. She + drinks (with -s)." },
      { type: "fill-blank", topic: "Present simple", skill: "grammar", sentence: "Do you ___ TV in the evening?", options: ["watch", "watches", "watching", "to watch"], answer: 0, explain: "After “do/does” use the base verb: Do you watch…?" },
      { type: "multiple-choice", topic: "Present simple", skill: "grammar", prompt: "Choose the correct sentence.", options: ["He don't like tea.", "He doesn't like tea.", "He not like tea.", "He doesn't likes tea."], answer: 1, explain: "He/she/it + doesn't + base verb: He doesn't like." },
      { type: "short-write", topic: "Frequency adverbs", skill: "writing", prompt: "Write one sentence about what you usually do in the morning. Use “usually”.", minWords: 4, mustInclude: ["usually"], sample: "I usually drink tea at seven o'clock.", explain: "Put “usually” before the main verb." },
    ]),
    lesson(u, 3, "Mila's Timetable", "Read a daily schedule and find times.", "reading", [
      { type: "reading-comprehension", topic: "Reading schedules", skill: "reading", passage: MILA_SCHEDULE, question: "What time does Mila have lunch?", options: ["12:30", "4:00", "8:00", "7:15"], answer: 0, explain: "12:30 — Lunch in the library café." },
      { type: "reading-comprehension", topic: "Reading schedules", skill: "reading", passage: MILA_SCHEDULE, question: "How does Mila go to college?", options: ["By bus", "By bike", "On foot", "By car"], answer: 0, explain: "8:00 — Take the bus to college." },
      { type: "read-match", topic: "Reading schedules", skill: "reading", prompt: "Match the time to Mila's activity.", pairs: [["6:30", "wake up"], ["8:00", "take the bus"], ["4:00", "football practice"], ["9:30", "go to bed"]], explain: "Scan the schedule for each time, then read the activity next to it." },
      { type: "listen-choose", topic: "Time expressions", skill: "listening", prompt: "When does Mila play football?", audio: "On Mondays, Mila plays football after college.", options: ["After college", "Before breakfast", "At lunchtime", "On Sundays"], answer: 0, explain: "“After college” — in the afternoon, at 4:00." },
      { type: "speak-response", topic: "Daily activities", skill: "speaking", question: "Describe your morning routine in two or three sentences.", sample: "I wake up at six. I have breakfast at seven, and then I go to school by bus.", checklist: ["I used the present simple.", "I said at least two activities.", "I used a time (e.g. at seven)."], explain: "Use time words to put your routine in order: first, then, after that." },
    ]),
  ]),

  /* ───────── LEVEL 04 ───────── */
  unit(4, "Places & Directions", "Find your way around town and read simple maps.", (u) => [
    lesson(u, 1, "Around Town", "Name places in a town and say where they are.", "vocabulary", [
      { type: "image-select", topic: "Places in town", skill: "vocabulary", prompt: "Where do you borrow books?", options: [{ label: "A library building", icon: "Library" }, { label: "A hospital", icon: "Hospital" }, { label: "A shopping cart", icon: "ShoppingCart" }, { label: "A museum building", icon: "Landmark" }], answer: 0, explain: "You borrow books from a library and buy them in a bookshop." },
      { type: "match-pairs", topic: "Places in town", skill: "vocabulary", prompt: "Match the place to what you do there.", pairs: [["pharmacy", "buy medicine"], ["post office", "send a parcel"], ["bakery", "buy bread"], ["station", "catch a train"]], explain: "Learning places with their activity helps you remember them." },
      { type: "translation", topic: "Prepositions of place", skill: "vocabulary", english: "The museum is next to the park.", options: ["Museum itu di sebelah taman.", "Museum itu di depan taman.", "Museum itu di belakang taman.", "Museum itu jauh dari taman."], answer: 0, explain: "next to = di sebelah · in front of = di depan · behind = di belakang." },
      { type: "fill-blank", topic: "Prepositions of place", skill: "grammar", sentence: "The cat is sleeping ___ the table.", options: ["under", "to", "at", "during"], answer: 0, explain: "under = di bawah. “To” shows movement, not position." },
      { type: "listen-repeat", topic: "Directions", skill: "speaking", text: "Excuse me, where is the station?", explain: "“Excuse me” is the polite way to start a question to a stranger." },
    ]),
    lesson(u, 2, "Which Way?", "Follow simple spoken directions.", "listening", [
      { type: "multiple-choice", topic: "Directions", skill: "vocabulary", prompt: "What does “turn left” mean?", options: ["belok kiri", "belok kanan", "jalan lurus", "putar balik"], answer: 0, explain: "turn left = belok kiri · turn right = belok kanan · go straight on = jalan lurus." },
      { type: "listen-choose", topic: "Directions", skill: "listening", prompt: "Where is the bank?", audio: "Go straight on, then take the second street on the right. The bank is opposite the café.", options: ["Opposite the café", "Next to the café", "Behind the café", "On the first street"], answer: 0, hint: "Listen for the last sentence.", explain: "“The bank is opposite the café” — opposite = di seberang." },
      { type: "word-order", topic: "Directions", skill: "grammar", prompt: "Put the words in order.", answer: "Turn right at the traffic lights.", explain: "Directions start with the verb: Turn…, Go…, Take…" },
      { type: "dictation", topic: "Prepositions of place", skill: "listening", audio: "It's between the bank and the bakery.", accept: ["It's between the bank and the bakery", "It is between the bank and the bakery"], explain: "between A and B = di antara A dan B." },
      { type: "fill-blank", topic: "Prepositions of place", skill: "grammar", sentence: "The taxi is waiting ___ front of the hotel.", options: ["in", "on", "at", "to"], answer: 0, explain: "The fixed phrase is “in front of”." },
    ]),
    lesson(u, 3, "The Village Map", "Read simple map notes and give directions.", "reading", [
      { type: "reading-comprehension", topic: "Reading maps", skill: "reading", passage: TOWN_NOTES, question: "What is opposite the library?", options: ["The café", "The bank", "The park", "The station"], answer: 0, explain: "“The café is opposite the library.” The bank is next to it." },
      { type: "reading-comprehension", topic: "Reading maps", skill: "reading", passage: TOWN_NOTES, question: "Where is the park?", options: ["Behind the school", "Next to the bank", "At the station", "Opposite the café"], answer: 0, explain: "“The park is behind the school.”" },
      { type: "sentence-completion", topic: "Reading maps", skill: "reading", before: "The library is next to the", after: ".", accept: ["bank", "the bank"], explain: "The notes say the library is next to the bank." },
      { type: "speak-response", topic: "Directions", skill: "speaking", question: "Tell a visitor how to get from your home to the nearest shop.", sample: "Go out of my house and turn left. Walk straight for two minutes. The shop is on the right, next to the mosque.", checklist: ["I used “turn left” or “turn right”.", "I used a place word (next to, opposite…).", "I gave the steps in order."], explain: "Give one step per sentence and finish with where the place is." },
      { type: "short-write", topic: "Prepositions of place", skill: "writing", prompt: "Where is your favourite place in your town? Write one sentence.", minWords: 6, anyOf: ["next to", "opposite", "near", "behind", "in front of", "between"], sample: "My favourite café is next to the big park.", explain: "Use a place preposition: next to, opposite, near, behind…" },
    ]),
  ]),

  /* ───────── LEVEL 05 ───────── */
  unit(5, "Food & Shopping", "Buy food, ask about prices and use countable and uncountable nouns.", (u) => [
    lesson(u, 1, "Market Day", "Name food and talk about quantities.", "vocabulary", [
      { type: "image-select", topic: "Food vocabulary", skill: "vocabulary", prompt: "Choose the picture for: an apple", options: [{ label: "A round red fruit", icon: "Apple" }, { label: "A long orange vegetable", icon: "Carrot" }, { label: "A fish", icon: "Fish" }, { label: "An egg", icon: "Egg" }], answer: 0, explain: "Use “an” before a vowel sound: an apple, an egg." },
      { type: "match-pairs", topic: "Quantities", skill: "vocabulary", prompt: "Match the container to the food.", pairs: [["a loaf of", "bread"], ["a bottle of", "water"], ["a bowl of", "rice"], ["a piece of", "cake"]], explain: "Uncountable food is counted with containers: a bottle of water." },
      { type: "multiple-choice", topic: "Countable and uncountable nouns", skill: "grammar", prompt: "Which noun is uncountable?", options: ["rice", "apple", "egg", "banana"], answer: 0, explain: "You can't count rice grain by grain: some rice, not “two rices”." },
      { type: "fill-blank", topic: "Countable and uncountable nouns", skill: "grammar", sentence: "How ___ sugar do you need?", options: ["much", "many", "a", "few"], answer: 0, explain: "much + uncountable (sugar) · many + countable (apples)." },
      { type: "listen-repeat", topic: "Shopping conversations", skill: "speaking", text: "Can I have two bananas, please?", explain: "“Can I have…, please?” is a polite way to ask for things." },
    ]),
    lesson(u, 2, "How Much Is It?", "Understand prices and ask for quantities.", "listening", [
      { type: "listen-choose", topic: "Prices", skill: "listening", prompt: "How much does it cost?", audio: "That's four pounds fifty, please.", options: ["£4.50", "£14.50", "£4.15", "£40.50"], answer: 0, explain: "“Four pounds fifty” = £4.50." },
      { type: "fill-blank", topic: "Countable and uncountable nouns", skill: "grammar", sentence: "How ___ apples would you like?", options: ["many", "much", "any", "lot"], answer: 0, explain: "Apples are countable, so we use “many”." },
      { type: "sentence-building", topic: "Countable and uncountable nouns", skill: "grammar", prompt: "Build: “Ada sedikit susu di kulkas.”", answer: "There is some milk in the fridge.", distractors: ["are", "many"], explain: "Milk is uncountable: there is some milk." },
      { type: "dictation", topic: "Quantities", skill: "listening", audio: "Twelve eggs, please.", accept: ["Twelve eggs please", "12 eggs please"], explain: "Twelve eggs = a dozen eggs." },
      { type: "multiple-choice", topic: "Shopping conversations", skill: "vocabulary", prompt: "The shop assistant asks, “Anything else?” What does it mean?", options: ["Do you want to buy something more?", "Do you want a bag?", "Can you pay now?", "Is that too expensive?"], answer: 0, explain: "“Anything else?” = Ada lagi? You can answer “No, that's all, thanks.”" },
    ]),
    lesson(u, 3, "At the Café", "Follow and use a café conversation.", "story", [
      { type: "reading-comprehension", topic: "Shopping conversations", skill: "reading", passage: CAFE_DIALOGUE, question: "What does Nina order to drink?", options: ["An orange juice", "An apple juice", "A coffee", "Water"], answer: 0, explain: "“A cheese sandwich and an orange juice, please.”" },
      { type: "reading-comprehension", topic: "Prices", skill: "reading", passage: CAFE_DIALOGUE, question: "How much does Nina pay?", options: ["£6.20", "£2.60", "£6.00", "£16.20"], answer: 0, explain: "“That's six pounds twenty” = £6.20." },
      { type: "translation", topic: "Shopping conversations", skill: "vocabulary", english: "What would you like?", options: ["Anda mau pesan apa?", "Anda suka apa?", "Di mana Anda tinggal?", "Berapa harganya?"], answer: 0, explain: "“What would you like?” is a polite way to ask what someone wants." },
      { type: "speak-response", topic: "Shopping conversations", skill: "speaking", question: "You are at a café. Order one food and one drink politely.", sample: "Can I have a chicken sandwich and a large tea, please?", checklist: ["I used “Can I have…” or “I'd like…”.", "I ordered a food and a drink.", "I said “please”."], explain: "“I'd like…” and “Can I have…?” both sound polite." },
      { type: "short-write", topic: "Quantities", skill: "writing", prompt: "Write a shopping list sentence using “some” and “a” or “an”.", minWords: 6, mustInclude: ["some"], sample: "I need some rice, an onion and a bottle of milk.", explain: "some + uncountable or plural · a/an + one countable thing." },
    ]),
  ]),

  /* ───────── LEVEL 06 ───────── */
  unit(6, "Study & Classroom", "Use classroom English and catch important details.", (u) => [
    lesson(u, 1, "The Guild Classroom", "Name subjects and use classroom expressions.", "vocabulary", [
      { type: "image-select", topic: "Education vocabulary", skill: "vocabulary", prompt: "Which picture means “graduate”?", options: [{ label: "A graduation cap", icon: "GraduationCap" }, { label: "An open book", icon: "BookOpen" }, { label: "A pencil", icon: "Pencil" }, { label: "A calculator", icon: "Calculator" }], answer: 0, explain: "To graduate = to finish university or school successfully." },
      { type: "match-pairs", topic: "School subjects", skill: "vocabulary", prompt: "Match the subject to its topic.", pairs: [["Maths", "numbers"], ["History", "the past"], ["Biology", "living things"], ["Geography", "countries and maps"]], explain: "Subjects don't use “the”: I study History." },
      { type: "multiple-choice", topic: "Classroom expressions", skill: "vocabulary", prompt: "You didn't hear the teacher. What do you say?", options: ["Could you repeat that, please?", "Be quiet, please.", "I'm finished.", "See you later."], answer: 0, explain: "“Could you repeat that, please?” is polite and very useful — also in the IELTS Speaking test." },
      { type: "translation", topic: "Classroom expressions", skill: "vocabulary", english: "How do you spell that?", options: ["Bagaimana mengejanya?", "Apa artinya?", "Bagaimana mengucapkannya?", "Kapan ujiannya?"], answer: 0, explain: "spell = mengeja · mean = berarti · pronounce = mengucapkan." },
      { type: "listen-repeat", topic: "Classroom expressions", skill: "speaking", text: "Could you say that again, please?", explain: "Say “could you” smoothly: /kʊdʒu/." },
    ]),
    lesson(u, 2, "Notice Board", "Read a short notice and find key details.", "reading", [
      { type: "reading-comprehension", topic: "Reading notices", skill: "reading", passage: CLUB_NOTICE, question: "Which day is the English Club?", options: ["Thursday", "Tuesday", "Saturday", "Every day"], answer: 0, explain: "“When: Every Thursday”." },
      { type: "reading-comprehension", topic: "Reading notices", skill: "reading", passage: CLUB_NOTICE, question: "Where is the club?", options: ["Room 12", "Room 20", "The library", "The first floor"], answer: 0, explain: "“Where: Room 12, second floor”." },
      { type: "sentence-completion", topic: "Reading notices", skill: "reading", before: "Students should bring a notebook and a", after: ".", accept: ["pen", "a pen"], explain: "“What to bring: a notebook and a pen”." },
      { type: "multiple-choice", topic: "Reading notices", skill: "reading", prompt: "How much does the English Club cost?", options: ["Nothing — it's free.", "£5", "£12", "The notice doesn't say."], answer: 0, explain: "“Free for all students.”" },
      { type: "short-write", topic: "Writing messages", skill: "writing", prompt: "Write a short message inviting a friend to the English Club. Include the day.", minWords: 8, anyOf: ["thursday"], sample: "Hi Dina! Do you want to come to the English Club on Thursday at 3:30?", explain: "A good invitation says what, when and where." },
    ]),
    lesson(u, 3, "Listen for Details", "Catch dates, places and objects in announcements.", "listening", [
      { type: "listen-choose", topic: "Listening for details", skill: "listening", prompt: "When is the exam?", audio: "The exam is on the fourteenth of June, in the main hall.", options: ["14 June", "4 June", "14 July", "24 June"], answer: 0, explain: "“The fourteenth of June” = 14 June." },
      { type: "listen-choose", topic: "Listening for details", skill: "listening", prompt: "Where is the exam?", audio: "The exam is on the fourteenth of June, in the main hall.", options: ["In the main hall", "In Room 14", "In the library", "Online"], answer: 0, explain: "“…in the main hall.”" },
      { type: "dictation", topic: "Listening for details", skill: "listening", audio: "Please bring two pencils and an eraser.", accept: ["Please bring two pencils and an eraser", "Please bring 2 pencils and an eraser"], explain: "Plural: two pencils. Singular: an eraser." },
      { type: "fill-blank", topic: "School subjects", skill: "grammar", sentence: "My favourite subject ___ science.", options: ["is", "are", "am", "be"], answer: 0, explain: "“My favourite subject” is one thing, so we use “is”." },
      { type: "speak-response", topic: "School subjects", skill: "speaking", question: "What is your favourite subject? Say why.", sample: "My favourite subject is English because I like talking to people from other countries.", checklist: ["I named a subject.", "I gave a reason with “because”."], explain: "Always add a reason — it makes your answer longer and clearer." },
    ]),
  ]),

  /* ───────── LEVEL 07 ───────── */
  unit(7, "Work & Jobs", "Talk about jobs, workplaces and the past.", (u) => [
    lesson(u, 1, "Guild of Jobs", "Name jobs and what people do.", "vocabulary", [
      { type: "image-select", topic: "Occupations", skill: "vocabulary", prompt: "Who works in a hospital and helps sick people?", options: [{ label: "A stethoscope", icon: "Stethoscope" }, { label: "A chef's hat", icon: "ChefHat" }, { label: "A hammer", icon: "Hammer" }, { label: "A laptop", icon: "Laptop" }], answer: 0, explain: "Doctors and nurses use a stethoscope." },
      { type: "match-pairs", topic: "Occupations", skill: "vocabulary", prompt: "Match the job to what the person does.", pairs: [["chef", "cooks food"], ["pilot", "flies planes"], ["farmer", "grows food"], ["engineer", "designs machines"]], explain: "Describe a job with “a person who + verb”." },
      { type: "fill-blank", topic: "Articles a/an", skill: "grammar", sentence: "She is ___ engineer.", options: ["a", "an", "the", "—"], answer: 1, explain: "Use “an” before a vowel sound: an engineer, an artist." },
      { type: "translation", topic: "Workplace vocabulary", skill: "vocabulary", english: "I work in an office.", options: ["Saya bekerja di kantor.", "Saya bekerja di rumah sakit.", "Saya pergi ke kantor.", "Saya punya kantor."], answer: 0, explain: "work in an office = bekerja di kantor." },
      { type: "listen-repeat", topic: "Occupations", skill: "speaking", text: "I'm a nurse. I work at night.", explain: "Use “a” before jobs: I'm a nurse." },
    ]),
    lesson(u, 2, "Yesterday at Work", "Start using the past simple.", "sentence", [
      { type: "multiple-choice", topic: "Past simple", skill: "grammar", prompt: "What is the past of “go”?", options: ["went", "goed", "gone", "going"], answer: 0, explain: "“Go” is irregular: go → went." },
      { type: "fill-blank", topic: "Past simple", skill: "grammar", sentence: "Yesterday I ___ a meeting with my boss.", options: ["had", "have", "has", "having"], answer: 0, explain: "“Yesterday” tells us it's the past: have → had." },
      { type: "word-order", topic: "Past simple", skill: "grammar", prompt: "Put the words in order.", answer: "She worked in a bank last year.", explain: "Regular verbs add -ed in the past: work → worked." },
      { type: "multiple-choice", topic: "Present and past", skill: "grammar", prompt: "Which sentence is about now?", options: ["He works in a hotel.", "He worked in a hotel.", "He was a waiter.", "He started in 2020."], answer: 0, explain: "“Works” is present simple; the others are past." },
      { type: "sentence-building", topic: "Past simple", skill: "grammar", prompt: "Build: “Mereka tidak bekerja kemarin.”", answer: "They didn't work yesterday.", distractors: ["don't", "worked"], explain: "Past negative: didn't + base verb (work, not worked)." },
    ]),
    lesson(u, 3, "A Day in the Life", "Understand people describing their jobs.", "listening", [
      { type: "listen-choose", topic: "Describing jobs", skill: "listening", prompt: "What is Omar's job?", audio: "Hi, I'm Omar. I'm a bus driver. I start work at six in the morning and finish at two.", options: ["Bus driver", "Taxi driver", "Pilot", "Mechanic"], answer: 0, explain: "“I'm a bus driver.”" },
      { type: "listen-choose", topic: "Listening for details", skill: "listening", prompt: "When does Omar finish work?", audio: "Hi, I'm Omar. I'm a bus driver. I start work at six in the morning and finish at two.", options: ["At two", "At six", "At twelve", "At ten"], answer: 0, explain: "He starts at six and finishes at two." },
      { type: "reading-comprehension", topic: "Describing jobs", skill: "reading", passage: "Leila is a vet. She looks after sick animals, mostly cats and dogs. She likes her job because she loves animals, but the hours are long. Last week she worked fifty hours!", question: "Why does Leila like her job?", options: ["She loves animals.", "The hours are short.", "It pays a lot.", "She works with children."], answer: 0, explain: "“She likes her job because she loves animals.” The hours are long, not short." },
      { type: "speak-response", topic: "Describing jobs", skill: "speaking", question: "Describe a job you would like to do. What does the person do?", sample: "I'd like to be a teacher. Teachers help students learn and plan lessons every day.", checklist: ["I named a job.", "I said what the person does.", "I used the present simple."], explain: "“I'd like to be…” talks about a future wish." },
      { type: "short-write", topic: "Describing jobs", skill: "writing", prompt: "Write two sentences about a job: what the person does and where they work.", minWords: 10, sample: "A chef cooks food for customers. He works in a restaurant kitchen.", explain: "Sentence 1: what they do. Sentence 2: where they work." },
    ]),
  ]),

  /* ───────── LEVEL 08 ───────── */
  unit(8, "People & Descriptions", "Describe people and places, and make comparisons.", (u) => [
    lesson(u, 1, "Heroes of the Realm", "Describe appearance and personality.", "vocabulary", [
      { type: "match-pairs", topic: "Adjectives", skill: "vocabulary", prompt: "Match the opposites.", pairs: [["tall", "short"], ["noisy", "quiet"], ["young", "old"], ["hard-working", "lazy"]], explain: "Learning adjectives in pairs of opposites helps you remember them." },
      { type: "multiple-choice", topic: "Personality", skill: "vocabulary", prompt: "Someone who always helps others is…", options: ["kind", "rude", "lazy", "shy"], answer: 0, explain: "kind = baik hati. rude = kasar." },
      { type: "fill-blank", topic: "Adjective order", skill: "grammar", sentence: "My brother has ___ hair.", options: ["short brown", "brown short", "shortly brown", "brown shortly"], answer: 0, explain: "Size comes before colour: short brown hair, a big red bag." },
      { type: "translation", topic: "Personality", skill: "vocabulary", english: "She is very patient.", options: ["Dia sangat sabar.", "Dia sangat pemalu.", "Dia sangat sibuk.", "Dia sangat lucu."], answer: 0, explain: "patient = sabar · shy = pemalu · busy = sibuk · funny = lucu." },
      { type: "listen-repeat", topic: "Adjectives", skill: "speaking", text: "He is tall and very friendly.", explain: "Stress the adjectives: TALL, FRIENDly." },
    ]),
    lesson(u, 2, "There Is, There Are", "Describe what is in a place and compare.", "sentence", [
      { type: "fill-blank", topic: "There is / There are", skill: "grammar", sentence: "There ___ two parks in my town.", options: ["are", "is", "am", "be"], answer: 0, explain: "There are + plural (two parks)." },
      { type: "fill-blank", topic: "There is / There are", skill: "grammar", sentence: "There ___ a big market near the river.", options: ["is", "are", "have", "be"], answer: 0, explain: "There is + one thing (a big market)." },
      { type: "sentence-building", topic: "There is / There are", skill: "grammar", prompt: "Build: “Ada banyak restoran di kota ini.”", answer: "There are many restaurants in this city.", distractors: ["is", "much"], explain: "many + plural countable nouns." },
      { type: "multiple-choice", topic: "Comparatives", skill: "grammar", prompt: "Choose the correct comparison.", options: ["Jakarta is bigger than Bandung.", "Jakarta is more big than Bandung.", "Jakarta is biggest than Bandung.", "Jakarta is big than Bandung."], answer: 0, explain: "Short adjectives: big → bigger than." },
      { type: "listen-choose", topic: "Comparatives", skill: "listening", prompt: "Who is older?", audio: "My sister is taller than me, but I'm older than her.", options: ["The speaker", "The sister", "They are the same age", "It doesn't say"], answer: 0, explain: "“I'm older than her” — the speaker is older; the sister is taller." },
    ]),
    lesson(u, 3, "Two Villages", "Read and compare descriptions of places.", "reading", [
      { type: "reading-comprehension", topic: "Describing places", skill: "reading", passage: VILLAGES, question: "Which village is quieter?", options: ["Ashford", "Brookton", "Both are the same", "The text doesn't say"], answer: 0, explain: "Brookton is “bigger and noisier than Ashford”, so Ashford is quieter." },
      { type: "reading-comprehension", topic: "Describing places", skill: "reading", passage: VILLAGES, question: "How many cafés are there in Ashford?", options: ["Two", "One", "Three", "Many"], answer: 0, explain: "“There is one shop and there are two cafés.”" },
      { type: "read-match", topic: "Describing places", skill: "reading", prompt: "Match each place to its description.", pairs: [["Ashford", "small and quiet"], ["Brookton", "has a cinema"], ["The train station", "is busy"]], explain: "Read each sentence and find the place it describes." },
      { type: "speak-response", topic: "Personality", skill: "speaking", question: "Describe your best friend: appearance and personality.", sample: "My best friend is tall with short black hair. She's funny and very kind.", checklist: ["I described appearance.", "I described personality.", "I used “and” or “but” to join ideas."], explain: "Appearance first, then personality, joined with “and” or “but”." },
      { type: "short-write", topic: "Comparatives", skill: "writing", prompt: "Compare two places you know in one sentence. Use a comparative (bigger, quieter, more modern…).", minWords: 6, anyOf: ["than"], sample: "Bali is warmer than Bandung, but Bandung is quieter.", explain: "Comparative + than: warmer than, more modern than." },
    ]),
  ]),

  /* ───────── LEVEL 09 ───────── */
  unit(9, "Build Better Sentences", "Put words in order, join ideas and say things another way.", (u) => [
    lesson(u, 1, "The Sentence Forge", "Use correct word order and subject–verb agreement.", "sentence", [
      { type: "word-order", topic: "Word order", skill: "grammar", prompt: "Put the words in order.", answer: "We often play football on Sundays.", explain: "Subject + frequency word + verb + object + time." },
      { type: "multiple-choice", topic: "Word order", skill: "grammar", prompt: "Which sentence has the correct word order?", options: ["She speaks English very well.", "She speaks very well English.", "She very well speaks English.", "English she speaks very well."], answer: 0, explain: "Don't put words between the verb and its object: speaks English very well." },
      { type: "fill-blank", topic: "Subject–verb agreement", skill: "grammar", sentence: "The students ___ in the library now.", options: ["are", "is", "am", "be"], answer: 0, explain: "“The students” is plural, so “are”." },
      { type: "fill-blank", topic: "Subject–verb agreement", skill: "grammar", sentence: "Everyone ___ a dictionary.", options: ["has", "have", "having", "are"], answer: 0, explain: "“Everyone” is singular: everyone has, everybody is." },
      { type: "sentence-building", topic: "Conjunctions", skill: "grammar", prompt: "Build: “Saya suka teh, tetapi saya tidak suka kopi.”", answer: "I like tea, but I don't like coffee.", distractors: ["because", "doesn't"], explain: "“But” joins two contrasting ideas." },
    ]),
    lesson(u, 2, "Join the Ideas", "Connect ideas with so, because, but and articles.", "writing", [
      { type: "fill-blank", topic: "Conjunctions", skill: "grammar", sentence: "It was raining, ___ we stayed at home.", options: ["so", "because", "but", "or"], answer: 0, explain: "so = result (jadi). because = reason (karena)." },
      { type: "fill-blank", topic: "Conjunctions", skill: "grammar", sentence: "I went to bed early ___ I was tired.", options: ["because", "so", "but", "and"], answer: 0, explain: "“I was tired” is the reason, so use “because”." },
      { type: "fill-blank", topic: "Articles a/an", skill: "grammar", sentence: "I saw ___ elephant at the zoo.", options: ["an", "a", "the", "—"], answer: 0, explain: "Elephant starts with a vowel sound: an elephant." },
      { type: "multiple-choice", topic: "Paraphrasing", skill: "reading", prompt: "Which sentence means the same as “The shop opens at nine”?", options: ["The shop starts business at nine.", "The shop closes at nine.", "The shop is nine years old.", "The shop has nine doors."], answer: 0, explain: "Paraphrasing = same meaning, different words. IELTS uses it in every section." },
      { type: "short-write", topic: "Conjunctions", skill: "writing", prompt: "Join these ideas into one sentence: “I study every day.” + “I want to pass the exam.”", minWords: 8, anyOf: ["because", "so", "and", "to"], sample: "I study every day because I want to pass the exam.", explain: "Use “because” for the reason or “so” for the result." },
    ]),
    lesson(u, 3, "Say It Another Way", "Recognise paraphrases — a key IELTS skill.", "reading", [
      { type: "multiple-choice", topic: "Paraphrasing", skill: "vocabulary", prompt: "“Many people” can also be…", options: ["a lot of people", "few people", "no people", "a person"], answer: 0, explain: "many = a lot of = lots of." },
      { type: "reading-comprehension", topic: "Paraphrasing", skill: "reading", passage: "The city library is open from 8 a.m. to 8 p.m. on weekdays, but it closes at noon on Saturdays and does not open on Sundays.", question: "Which statement is true?", options: ["You can visit on Saturday morning.", "It is open all day on Sunday.", "It opens at noon on weekdays.", "It closes at 8 p.m. on Saturdays."], answer: 0, explain: "It's open on Saturdays until noon, so you can visit in the morning." },
      { type: "sentence-completion", topic: "Paraphrasing", skill: "vocabulary", before: "“Begin” and “", after: "” have the same meaning.", accept: ["start"], explain: "begin = start. Others: finish = end, big = large." },
      { type: "dictation", topic: "Listening practice", skill: "listening", audio: "The weather is getting warmer every year.", accept: ["The weather is getting warmer every year"], explain: "“Getting warmer” shows a change over time." },
      { type: "listen-repeat", topic: "Conjunctions", skill: "speaking", text: "I don't agree, because it's too expensive.", explain: "Pause slightly before “because”." },
    ]),
  ]),

  /* ───────── LEVEL 10 ───────── */
  unit(
    10,
    "First IELTS Mission",
    "Try short IELTS-style Reading, Listening, Speaking and Writing tasks.",
    (u) => [
      lesson(u, 1, "Mission: Reading Scout", "Try True / False / Not Given on a short text.", "reading", [
        { type: "reading-comprehension", topic: "IELTS Reading: True/False/Not Given", skill: "reading", passage: LIBRARY_TEXT, question: "TRUE, FALSE or NOT GIVEN? “The library has a café.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "“…a small café on the ground floor.” The text agrees, so TRUE." },
        { type: "reading-comprehension", topic: "IELTS Reading: True/False/Not Given", skill: "reading", passage: LIBRARY_TEXT, question: "TRUE, FALSE or NOT GIVEN? “The computer classes are expensive.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "The classes are “free”, so the statement is FALSE." },
        { type: "reading-comprehension", topic: "IELTS Reading: True/False/Not Given", skill: "reading", passage: LIBRARY_TEXT, question: "TRUE, FALSE or NOT GIVEN? “The library is the oldest building in the town.”", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "The text doesn't compare the library with other buildings — NOT GIVEN." },
        { type: "multiple-choice", topic: "IELTS Reading strategy", skill: "reading", prompt: "In IELTS Reading, “NOT GIVEN” means…", options: ["The text doesn't say.", "The text says the opposite.", "The statement is true.", "You must guess."], answer: 0, explain: "FALSE = the text says the opposite. NOT GIVEN = there's no information." },
        { type: "sentence-completion", topic: "IELTS Reading: sentence completion", skill: "reading", before: "Volunteers teach computer classes every", after: ".", accept: ["Saturday"], explain: "“Every Saturday, volunteers teach…”" },
      ]),
      lesson(u, 2, "Mission: Listening Lookout", "Catch spellings, numbers and correct details.", "listening", [
        { type: "listen-choose", topic: "IELTS Listening: spelling", skill: "listening", prompt: "What is the man's surname?", audio: "Can I have your name, please? Yes, it's Tom Hughes. H, U, G, H, E, S.", options: ["Hughes", "Huges", "Hews", "Hugues"], answer: 0, explain: "Names are spelled out in IELTS Listening — write letter by letter." },
        { type: "dictation", topic: "IELTS Listening: numbers", skill: "listening", audio: "My phone number is oh seven seven, four six two, nine one eight.", accept: ["077 462 918", "077462918", "077-462-918", "0774 62918"], explain: "“Oh” means zero in phone numbers." },
        { type: "listen-choose", topic: "IELTS Listening: distractors", skill: "listening", prompt: "When does the course start?", audio: "The course starts on Monday the ninth of September — not the second, as it says on the website.", options: ["9 September", "2 September", "9 November", "Monday 2 September"], answer: 0, hint: "Speakers sometimes correct themselves.", explain: "The speaker corrects the date: the 9th, not the 2nd. Watch for corrections!" },
        { type: "match-pairs", topic: "IELTS vocabulary: synonyms", skill: "vocabulary", prompt: "IELTS often uses synonyms. Match the words with the same meaning.", pairs: [["purchase", "buy"], ["begin", "start"], ["large", "big"], ["reply", "answer"]], explain: "Questions and recordings often use different words with the same meaning — learn synonyms in pairs." },
        { type: "listen-choose", topic: "IELTS Listening: details", skill: "listening", prompt: "When can you return books?", audio: "The library is closed on Monday, but you can return books on Tuesday morning.", options: ["Tuesday morning", "Monday", "Monday morning", "Tuesday afternoon"], answer: 0, explain: "“…you can return books on Tuesday morning.”" },
      ]),
      lesson(u, 3, "Mission: Speak & Write", "Answer like IELTS Speaking Part 1 and write clear sentences.", "speaking", [
        { type: "speak-response", topic: "IELTS Speaking Part 1", skill: "speaking", question: "IELTS Speaking Part 1: Do you work or are you a student?", sample: "I'm a student. I'm studying accounting at a university in Surabaya, and I'm in my second year.", checklist: ["I answered the question directly.", "I added one extra detail.", "I spoke in full sentences."], explain: "Part 1 answers: a direct answer + one or two details." },
        { type: "speak-response", topic: "IELTS Speaking Part 1", skill: "speaking", question: "IELTS Speaking Part 1: What do you like to do at the weekend? Why?", sample: "At the weekend I like playing badminton with my friends because it's relaxing and good exercise.", checklist: ["I named an activity.", "I gave a reason with “because”."], explain: "Reasons make your answers longer and more natural." },
        { type: "multiple-choice", topic: "IELTS Speaking Part 1", skill: "speaking", prompt: "Question: “Do you like music?” Which answer is best for IELTS Speaking?", options: ["Yes, I love it, especially pop music, because it helps me relax.", "Yes.", "Music is sound.", "I don't know."], answer: 0, explain: "Extend your answer: yes/no + example + reason." },
        { type: "short-write", topic: "IELTS Writing: describing changes", skill: "writing", prompt: "Describe this change in one sentence: in 2020, 40% of students walked to school; in 2025, 25% did.", minWords: 10, anyOf: ["fell", "decreased", "dropped", "went down", "declined", "fall", "decrease"], sample: "The percentage of students who walked to school fell from 40% in 2020 to 25% in 2025.", explain: "Use a change verb (fell, decreased) with from … to …" },
        { type: "short-write", topic: "IELTS Writing: giving opinions", skill: "writing", prompt: "Give your opinion in one sentence: should children learn English at primary school? Use “because”.", minWords: 10, mustInclude: ["because"], sample: "I think children should learn English at primary school because young children learn languages quickly.", explain: "Opinion + because + reason: the core of every Task 2 paragraph." },
      ]),
    ],
    (u) =>
      lesson(u, 4, "Checkpoint: The Meadow Gate", "Show what you've learned in World 01 — every skill in one challenge.", "checkpoint", [
        { type: "listen-choose", topic: "Describing jobs", skill: "listening", prompt: "What is Rosa's job?", audio: "Good evening. My name is Rosa, and I'm a doctor at the city hospital.", options: ["Doctor", "Nurse", "Teacher", "Driver"], answer: 0, explain: "“I'm a doctor at the city hospital.”" },
        { type: "fill-blank", topic: "Present simple", skill: "grammar", sentence: "He usually ___ to work at eight.", options: ["goes", "go", "going", "went"], answer: 0, explain: "He + usually + verb-s: he usually goes." },
        { type: "reading-comprehension", topic: "Reading notices", skill: "reading", passage: "The museum is open every day except Monday. Tickets cost £8 for adults and £4 for children.", question: "How much is a child's ticket?", options: ["£4", "£8", "£12", "It's free"], answer: 0, explain: "“…£4 for children.”" },
        { type: "sentence-building", topic: "There is / There are", skill: "grammar", prompt: "Build: “Ada dua kafe di dekat stasiun.”", answer: "There are two cafés near the station.", distractors: ["is", "at"], explain: "There are + plural; near = di dekat." },
        { type: "short-write", topic: "Introductions", skill: "writing", prompt: "Introduce yourself to a new English class in two sentences: your name, where you're from and one hobby.", minWords: 12, sample: "Hello, I'm Dimas and I'm from Malang. In my free time I like playing football with my friends.", explain: "Name + hometown + hobby: a complete short introduction." },
      ], 4),
  ),
];
