import type { WritingExercise } from "@/lib/writing";

const SUMMARISE = "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.";
const MIN_150 = ["You should spend about 20 minutes on this task.", "Write at least 150 words."];

/**
 * Academic Writing Task 1 — original practice tasks. All places are fictional and every
 * number in the prompt is the number drawn in the visual (one source of data).
 */
export const ACADEMIC_TASK_1: WritingExercise[] = [
  {
    id: "writing-ac1-line-graph",
    task: "academic-task-1",
    typeLabel: "Line graph",
    title: "Water Use in Three Cities",
    prompt: [
      "The graph below shows the average amount of water used per person per day in three cities between 2000 and 2020.",
      SUMMARISE,
    ],
    instructions: MIN_150,
    visual: {
      kind: "line",
      title: "Average daily water use per person, 2000–2020",
      unit: "litres",
      categories: ["2000", "2005", "2010", "2015", "2020"],
      yMax: 250,
      yStep: 50,
      series: [
        { name: "Riverton", values: [210, 195, 180, 160, 150] },
        { name: "Hillcrest", values: [150, 165, 175, 190, 205] },
        { name: "Port Aldon", values: [120, 125, 140, 140, 135] },
      ],
    },
    tips: [
      "Start with an overview: which city went up, which went down, which stayed fairly stable?",
      "Point out where two lines cross.",
      "Use the start and end figures, not every single value.",
    ],
  },
  {
    id: "writing-ac1-bar-chart",
    task: "academic-task-1",
    typeLabel: "Bar chart",
    title: "Cycling to Work",
    prompt: [
      "The chart below shows the percentage of adults who cycled to work at least once a week in four countries in 2010 and 2020.",
      SUMMARISE,
    ],
    instructions: MIN_150,
    visual: {
      kind: "bar",
      title: "Adults cycling to work at least once a week",
      unit: "%",
      categories: ["Norland", "Estavia", "Grenmark", "Valoria"],
      yMax: 40,
      yStep: 10,
      series: [
        { name: "2010", values: [18, 9, 31, 12] },
        { name: "2020", values: [27, 21, 34, 10] },
      ],
    },
    tips: [
      "Group countries with similar changes instead of describing them one by one.",
      "Notice the one country that went down.",
      "Compare the highest and lowest figures in each year.",
    ],
  },
  {
    id: "writing-ac1-pie-chart",
    task: "academic-task-1",
    typeLabel: "Pie chart",
    title: "Household Waste in Marlow",
    prompt: [
      "The pie charts below show how household waste was managed in the city of Marlow in 2005 and 2025.",
      SUMMARISE,
    ],
    instructions: MIN_150,
    visual: {
      kind: "pie",
      title: "How household waste was managed in Marlow",
      unit: "%",
      charts: [
        {
          label: "2005",
          slices: [
            { name: "Landfill", value: 62 },
            { name: "Recycling", value: 18 },
            { name: "Incineration", value: 15 },
            { name: "Composting", value: 5 },
          ],
        },
        {
          label: "2025",
          slices: [
            { name: "Landfill", value: 24 },
            { name: "Recycling", value: 41 },
            { name: "Incineration", value: 20 },
            { name: "Composting", value: 15 },
          ],
        },
      ],
    },
    tips: [
      "Say which method was the largest in each year — it changed.",
      "Use fractions and proportions: “almost two thirds”, “roughly a quarter”.",
      "Incineration changed the least (15% to 20%), so one short sentence is enough for it.",
    ],
  },
  {
    id: "writing-ac1-table",
    task: "academic-task-1",
    typeLabel: "Table",
    title: "Museum Visitors in Kestrel City",
    prompt: [
      "The table below shows the number of visitors to four museums in Kestrel City in 2019, 2021 and 2023.",
      SUMMARISE,
    ],
    instructions: MIN_150,
    visual: {
      kind: "table",
      title: "Visitors to four museums in Kestrel City",
      unit: "thousands",
      columns: ["2019", "2021", "2023"],
      rows: [
        { label: "Science Museum", values: [820, 410, 905] },
        { label: "Art Gallery", values: [640, 290, 610] },
        { label: "History Museum", values: [455, 260, 520] },
        { label: "Maritime Museum", values: [210, 150, 330] },
      ],
    },
    tips: [
      "All four museums share one pattern between 2019 and 2021 — describe it once.",
      "Then show which museums recovered fully by 2023 and which did not.",
      "Don't list every number; choose the ones that support your comparison.",
    ],
  },
  {
    id: "writing-ac1-process",
    task: "academic-task-1",
    typeLabel: "Process diagram",
    title: "Recycling Glass Bottles",
    prompt: ["The diagram below shows how used glass bottles are recycled into new bottles.", "Summarise the information by selecting and reporting the main features."],
    instructions: MIN_150,
    visual: {
      kind: "process",
      title: "Recycling glass bottles",
      steps: [
        { title: "Collection", detail: "Used bottles are left at bottle banks." },
        { title: "Transport", detail: "Lorries take them to a recycling plant." },
        { title: "Sorting", detail: "Bottles are sorted by colour." },
        { title: "Washing", detail: "Labels and dirt are removed." },
        { title: "Crushing", detail: "Glass is crushed into small pieces." },
        { title: "Melting", detail: "Pieces are melted in a furnace at about 1,500°C." },
        { title: "Moulding", detail: "Liquid glass is shaped into new bottles." },
        { title: "Delivery", detail: "New bottles are filled and sent to shops." },
      ],
    },
    tips: [
      "Say how many stages there are and where the process starts and ends.",
      "Use the passive: “the bottles are collected”, “the glass is melted”.",
      "Link stages with sequencers: first, after that, once, finally.",
    ],
  },
  {
    id: "writing-ac1-map",
    task: "academic-task-1",
    typeLabel: "Map comparison",
    title: "Seabrook Village, 1995 and Today",
    prompt: ["The maps below show the village of Seabrook in 1995 and today.", SUMMARISE],
    instructions: MIN_150,
    visual: {
      kind: "map",
      title: "Seabrook village",
      cols: 12,
      rows: 8,
      maps: [
        {
          label: "1995",
          features: [
            { name: "Woodland", kind: "trees", x: 0, y: 0, w: 4, h: 3 },
            { name: "Farmland", kind: "field", x: 4, y: 0, w: 5, h: 3 },
            { name: "Main road", kind: "road", x: 0, y: 3, w: 9, h: 1 },
            { name: "Houses", kind: "houses", x: 1, y: 4, w: 3, h: 2 },
            { name: "School", kind: "school", x: 5, y: 4, w: 2, h: 2 },
            { name: "Beach", kind: "beach", x: 0, y: 6, w: 9, h: 2 },
            { name: "Sea", kind: "sea", x: 9, y: 0, w: 3, h: 8 },
            { name: "Fishing harbour", kind: "harbour", x: 9, y: 3, w: 2, h: 2 },
          ],
        },
        {
          label: "Today",
          features: [
            { name: "Woodland", kind: "trees", x: 0, y: 0, w: 2, h: 3 },
            { name: "Car park", kind: "car-park", x: 2, y: 0, w: 2, h: 3 },
            { name: "Hotel", kind: "hotel", x: 4, y: 0, w: 5, h: 3 },
            { name: "Main road", kind: "road", x: 0, y: 3, w: 9, h: 1 },
            { name: "Houses", kind: "houses", x: 1, y: 4, w: 3, h: 2 },
            { name: "New houses", kind: "houses", x: 7, y: 4, w: 2, h: 2 },
            { name: "School", kind: "school", x: 5, y: 4, w: 2, h: 2 },
            { name: "Beach", kind: "beach", x: 0, y: 6, w: 9, h: 2 },
            { name: "Sea", kind: "sea", x: 9, y: 0, w: 3, h: 8 },
            { name: "Marina", kind: "harbour", x: 9, y: 3, w: 2, h: 2 },
          ],
        },
      ],
    },
    tips: [
      "Overview first: the village has become more of a tourist area.",
      "Describe changes by area (north, south, east) rather than in a random order.",
      "Useful verbs: was replaced by, was converted into, was built, remained unchanged.",
    ],
  },
];
