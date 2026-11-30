import type { ListeningQuest } from "@/lib/listening";

/**
 * Listening Island · Quest 01 — an original IELTS-style Section 1 conversation
 * (booking a boat trip at a harbour). Written for IELTS Quest; not an official IELTS recording.
 */
export const HARBOR_QUEST: ListeningQuest = {
  id: "listening-island-01",
  title: "The Harbour Boat Trip",
  setting: "A customer phones Seabright Harbour Tours to book a boat trip for his family.",
  // Drop a recording at public/audio/listening/harbor-boat-trip.mp3 to use it instead of speech synthesis.
  audioSrc: "/audio/listening/harbor-boat-trip.mp3",
  speakers: [
    { id: "clerk", name: "Marina", role: "Harbour office clerk", voice: { pitch: 1.15, rate: 0.95, prefer: "female" } },
    { id: "customer", name: "Daniel", role: "Customer", voice: { pitch: 0.85, rate: 0.95, prefer: "male" } },
  ],
  script: [
    { speaker: "clerk", text: "Good morning, Seabright Harbour Tours. Marina speaking. How can I help you?" },
    { speaker: "customer", text: "Hi. I'd like to book a boat trip for this Saturday, please. I picked up one of your leaflets at the station." },
    { speaker: "clerk", text: "Of course. On Saturdays we run three trips. There's the Coastal Cruise, which takes about two hours, the Seal Watching trip, which is about three hours, and the Island Explorer, which lasts the whole day." },
    { speaker: "customer", text: "The Island Explorer sounds amazing, but I think a whole day would be too much for my children. They're only six and eight." },
    { speaker: "clerk", text: "In that case I'd recommend the Seal Watching trip. It's our most popular trip with families, and it's not too long." },
    { speaker: "customer", text: "Great, let's book that one, then." },
    { speaker: "clerk", text: "Lovely. Could I take a name for the booking?" },
    { speaker: "customer", text: "Yes. It's Daniel Whitfield. That's W, H, I, T, F, I, E, L, D." },
    { speaker: "clerk", text: "Thank you, Mr Whitfield. And how many people will be travelling?" },
    { speaker: "customer", text: "Two adults and two children." },
    { speaker: "clerk", text: "Right. Now, the boat usually leaves at ten fifteen, but this Saturday the tide is low in the morning, so we're leaving a little later, at ten forty-five." },
    { speaker: "customer", text: "Ten forty-five. Okay. Do we need to arrive early?" },
    { speaker: "clerk", text: "Yes, please check in at the ticket office at least twenty minutes before departure." },
    { speaker: "customer", text: "No problem. Is there anything we should bring with us?" },
    { speaker: "clerk", text: "It can get quite cold and windy out at sea, even in summer, so everyone should bring a warm jacket. You don't need to bring life jackets, though. We provide those on board." },
    { speaker: "customer", text: "Good to know. And where does the boat actually go?" },
    { speaker: "clerk", text: "First we sail past the old lighthouse, where you get a wonderful view of the cliffs. Then we stop for a while near Gull Rock. That's where the seals like to rest in the sun." },
    { speaker: "customer", text: "The children will love that." },
    { speaker: "clerk", text: "On the way back we go through Coral Bay. You can often see dolphins there if you're lucky. And finally we stop at Pine Island for half an hour. There's a little café there if you'd like a hot drink." },
    { speaker: "customer", text: "That sounds perfect. Thank you so much for your help." },
    { speaker: "clerk", text: "You're welcome. We'll see you on Saturday." },
  ],
  questions: [
    {
      id: "q1",
      type: "multiple-choice",
      typeLabel: "Multiple choice",
      instruction: "Choose the correct letter, A, B, C or D.",
      prompt: "Which trip does Daniel book?",
      options: ["Coastal Cruise", "Seal Watching trip", "Island Explorer", "Sunset Cruise"],
      answer: 1,
      explanation:
        "Daniel likes the Island Explorer but says a whole day is too long for his children. Marina recommends the Seal Watching trip and he replies “let's book that one”.",
    },
    {
      id: "q2",
      type: "form-completion",
      typeLabel: "Form completion",
      instruction: "Complete the booking form. Write ONE WORD ONLY.",
      before: "",
      after: "",
      fieldLabel: "Surname",
      context: [
        { label: "Trip", value: "Seal Watching" },
        { label: "First name", value: "Daniel" },
        { label: "Group", value: "2 adults, 2 children" },
      ],
      wordLimit: 1,
      allowNumber: false,
      accept: ["Whitfield"],
      display: "Whitfield",
      explanation: "Daniel spells his surname: W-H-I-T-F-I-E-L-D. In IELTS, a misspelled name is marked wrong.",
    },
    {
      id: "q3",
      type: "number-completion",
      typeLabel: "Number / time completion",
      instruction: "Write a NUMBER or TIME.",
      before: "This Saturday the boat leaves at",
      after: "",
      // Allows written-out times such as "a quarter to eleven".
      wordLimit: 4,
      allowNumber: true,
      accept: ["10:45", "10:45 am", "10.45", "10.45am", "quarter to eleven", "a quarter to eleven", "ten forty-five", "10 45"],
      display: "10:45 (a.m.)",
      explanation:
        "The usual time, 10:15, is a distractor. Marina explains that because of the low tide the boat leaves later, “at ten forty-five”.",
    },
    {
      id: "q4",
      type: "sentence-completion",
      typeLabel: "Sentence completion",
      instruction: "Complete the sentence. Write NO MORE THAN TWO WORDS.",
      before: "Every passenger should bring a",
      after: "because it can be cold and windy at sea.",
      wordLimit: 2,
      allowNumber: false,
      accept: ["warm jacket", "jacket"],
      display: "warm jacket",
      explanation:
        "Marina says “everyone should bring a warm jacket”. Life jackets are a distractor: they are provided on board, so passengers don't bring them.",
    },
    {
      id: "q5",
      type: "matching",
      typeLabel: "Matching information",
      instruction: "What can passengers see or do at each place? Choose the correct letter for each place. All three must be correct to score.",
      prompt: "Match each place to what passengers can see or do there.",
      options: ["get a view of the cliffs", "watch seals resting", "look for dolphins", "buy a hot drink"],
      items: [
        { id: "lighthouse", label: "The old lighthouse", answer: 0 },
        { id: "gull-rock", label: "Gull Rock", answer: 1 },
        { id: "coral-bay", label: "Coral Bay", answer: 2 },
      ],
      explanation:
        "Lighthouse: “a wonderful view of the cliffs”. Gull Rock: “where the seals like to rest”. Coral Bay: “you can often see dolphins”. The café (D) is on Pine Island, which is not one of the three places.",
    },
  ],
};
