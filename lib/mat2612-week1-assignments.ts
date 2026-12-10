import type { Assessment } from "./dummy-data"

// MAT2612 Introduction to Discrete Mathematics: one assignment per Week 1 part, then a mixed review.
// They follow the Week 1 notes (lib/mat2612-week1-notes.ts). Only Part 1 is visible to students to
// start with; a tutor shows the rest from the course's assessments page. Every answer was checked by
// script. Questions avoid the Oct/Nov 2024 and Jan 2025 papers, which are kept back as mock exams.

const part1: Assessment = {
  id: "mat2612-week1-part1",
  courseId: "11",
  title: "Week 1 Part 1: Mathematical Induction",
  description:
    "Set up induction proofs: the basis step, the inductive hypothesis, the inductive step and the traps that lose marks. 9 questions, 16 marks.",
  type: "assignment",
  createdAt: "2026-12-10T08:00:00Z",
  questions: [
    {
      id: "mat-w1p1-q1",
      type: "multiple-choice",
      question: "You must prove that $1 + 2n < 3^n$ for all $n \\ge 2$. What is the basis step?",
      points: 1,
      options: [
        "Show that $1 + 2(1) < 3^1$",
        "Show that $1 + 2(2) < 3^2$",
        "Assume that $1 + 2k < 3^k$ for some $k \\ge 2$",
        "Show that $1 + 2(k+1) < 3^{k+1}$",
      ],
      correctAnswer: 1,
      explanation:
        "The basis step checks the first value in the statement, $n = 2$: $5 < 9$. At $n = 1$ the inequality would read $3 < 3$, which is false, and the question does not ask about $n = 1$ (Oct/Nov 2020 Q1).",
    },
    {
      id: "mat-w1p1-q2",
      type: "multiple-choice",
      question:
        "You are proving $1 + 2 + 2^2 + \\cdots + 2^n = 2^{n+1} - 1$ and have assumed it for $n = k$. Which line correctly starts the inductive step?",
      points: 1,
      options: [
        "$1 + \\cdots + 2^k + 2^{k+1} = \\left(2^{k} - 1\\right) + 2^{k+1}$",
        "$1 + \\cdots + 2^{k+1} = 2^{k+2} - 1$, so $2^{k+2} - 1 = 2^{k+2} - 1$",
        "$1 + \\cdots + 2^k + 2^{k+1} = \\left(2^{k+1} - 1\\right) + 2^{k+1}$",
        "$1 + \\cdots + 2^k + 2^{k+1} = \\left(2^{k+1} - 1\\right) + 2^{k+2}$",
      ],
      correctAnswer: 2,
      explanation:
        "Split off the last term, $2^{k+1}$, and replace $1 + 2 + \\cdots + 2^k$ by $2^{k+1} - 1$ using the hypothesis. Then $2 \\cdot 2^{k+1} - 1 = 2^{k+2} - 1$. The second option assumes what it is meant to prove (Oct/Nov 2022 Q1).",
    },
    {
      id: "mat-w1p1-q3",
      type: "multiple-choice",
      question:
        "Let $P(n)$ be $1^3 + 2^3 + \\cdots + n^3 = \\frac{n^2(n+1)^2 + 4}{4}$. You can show that $P(k)$ implies $P(k+1)$. Is $P(n)$ true for all $n \\ge 1$?",
      points: 2,
      options: [
        "Yes: the inductive step proves it",
        "Only for $n \\ge 2$",
        "Yes, but only for even $n$",
        "No: $P(1)$ says $1 = 2$, so the induction never starts. In fact $P(n)$ is false for every $n$",
      ],
      correctAnswer: 3,
      explanation:
        "Both steps are needed. $P(1)$ gives $1 = \\frac{4 + 4}{4} = 2$, which is false. The true sum is $\\frac{n^2(n+1)^2}{4}$, always $1$ less than the right side, so $P(n)$ is never true (Jan/Feb 2022 Q1).",
    },
    {
      id: "mat-w1p1-q4",
      type: "matching",
      question: "Put the parts of an induction proof in order: drag each part onto 1st to 5th.",
      points: 5,
      matchPrompts: ["1st", "2nd", "3rd", "4th", "5th"],
      options: [
        "Assume that $P(k)$ is true for some $k \\ge n_0$",
        "Conclude: by the principle of mathematical induction, $P(n)$ is true for all $n \\ge n_0$",
        "Write down $P(n)$ and the starting value $n_0$",
        "Show that $P(k+1)$ follows, using the assumption",
        "Show that $P(n_0)$ is true",
      ],
      correctMatches: [2, 4, 0, 3, 1],
      explanation:
        "State what you are proving, check the first case (basis step), assume $P(k)$ for some $k$ (inductive hypothesis), use it to prove $P(k+1)$ (inductive step), and finish with the conclusion sentence.",
    },
    {
      id: "mat-w1p1-q5",
      type: "multiple-choice",
      question:
        "In the inductive step for $a + ar + \\cdots + ar^{n-1} = \\frac{a(1 - r^n)}{1 - r}$, you add the next term $ar^k$ to $\\frac{a(1 - r^k)}{1 - r}$. What do you get?",
      points: 1,
      options: [
        "$\\frac{a(1 - r^{k})}{1 - r}$",
        "$\\frac{a(1 - r^{k+1})}{1 - r}$",
        "$\\frac{a(1 + r^{k+1})}{1 - r}$",
        "$\\frac{ar^{k+1}}{1 - r}$",
      ],
      correctAnswer: 1,
      explanation:
        "Put everything over $1 - r$: $\\frac{a - ar^k + ar^k(1 - r)}{1 - r} = \\frac{a - ar^{k+1}}{1 - r}$, which is the right side of $P(k+1)$ (Oct/Nov 2023 Q1).",
    },
    {
      id: "mat-w1p1-q6",
      type: "multiple-choice",
      question: "What is the smallest $n_0$ such that $2^n > n^2$ for every integer $n \\ge n_0$?",
      points: 1,
      options: ["$n_0 = 1$", "$n_0 = 3$", "$n_0 = 4$", "$n_0 = 5$"],
      correctAnswer: 3,
      explanation:
        "$2^n > n^2$ holds at $n = 1$ ($2 > 1$) but fails at $n = 2$, $3$ and $4$ ($4 = 4$, $8 < 9$, $16 = 16$). From $n = 5$ on ($32 > 25$) it always holds, so an induction proof must start at $n_0 = 5$.",
    },
    {
      id: "mat-w1p1-q7",
      type: "multi-select",
      question: "Which of these lose marks in an induction proof?",
      points: 3,
      options: [
        "Assuming that $P(k)$ is true for all $k$",
        "Writing out $P(k+1)$ before starting the inductive step",
        "Checking the basis at $n = 1$ when the statement is for $n \\ge 2$",
        "Pointing out the line where the inductive hypothesis is used",
        "Starting from $P(k+1)$ and working on both sides until you reach a true statement",
        "Ending with \"by the principle of mathematical induction\"",
      ],
      correctOptions: [0, 2, 4],
      explanation:
        "Assume $P(k)$ for some $k \\ge n_0$, not for all $k$: that is what you are proving. The basis must be the first value in the statement. Working on both sides of $P(k+1)$ assumes it is true. The other three are good practice.",
    },
    {
      id: "mat-w1p1-q8",
      type: "multiple-choice",
      question: "You have assumed that $1 + 2k < 3^k$ for some $k \\ge 2$. Which line uses this assumption correctly?",
      points: 1,
      options: [
        "$1 + 2(k+1) < 3^{k+1}$, so $1 + 2k < 3^k$",
        "$1 + 2(k+1) = (1 + 2k) + 2 < 3^k + 2$",
        "$1 + 2(k+1) = 3^{k+1}$",
        "$3^k + 2 = 3^{k+1}$",
      ],
      correctAnswer: 1,
      explanation:
        "Group the first terms as $1 + 2k$ and replace them by the bigger number $3^k$. The first option starts from what you want to prove.",
    },
    {
      id: "mat-w1p1-q9",
      type: "multiple-choice",
      question: "To finish that proof you need $3^k + 2 < 3^{k+1}$. Why is this true for $k \\ge 2$?",
      points: 1,
      options: [
        "Because $2 < 3$",
        "Because $3^{k+1} = 3^k + 3$",
        "Because $2 < 2 \\cdot 3^k$, and $3^{k+1} = 3^k + 2 \\cdot 3^k$",
        "It is not true for $k = 2$",
      ],
      correctAnswer: 2,
      explanation:
        "$3^{k+1} = 3 \\cdot 3^k = 3^k + 2 \\cdot 3^k$, and $2 < 2 \\cdot 3^k$ because $3^k \\ge 9$. So $3^k + 2 < 3^{k+1}$. (At $k = 2$: $11 < 27$.)",
    },
  ],
}

const part2: Assessment = {
  id: "mat2612-week1-part2",
  courseId: "11",
  title: "Week 1 Part 2: Counting Sequences and Permutations",
  description:
    "The multiplication principle, sequences with repeats, permutations, alternating rows and blocks that must stay together. 9 questions, 12 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T08:10:00Z",
  questions: [
    {
      id: "mat-w1p2-q1",
      type: "multiple-choice",
      question: "A bank password is two letters of the English alphabet followed by two digits. How many passwords are there?",
      points: 1,
      options: ["$58\\,500$", "$67\\,600$", "$1\\,296$", "$2\\,704$"],
      correctAnswer: 1,
      explanation:
        "Repeats are allowed, so $26 \\cdot 26 \\cdot 10 \\cdot 10 = 67\\,600$. $58\\,500 = 26 \\cdot 25 \\cdot 10 \\cdot 9$ forbids repeats (Jan/Feb 2022 Q2(a)).",
    },
    {
      id: "mat-w1p2-q2",
      type: "multiple-choice",
      question: "Five men and five women sit in a row so that men and women alternate. In how many ways can they sit?",
      points: 1,
      options: ["$5! \\cdot 5! = 14\\,400$", "$10! = 3\\,628\\,800$", "$2 \\cdot 5! \\cdot 5! = 28\\,800$", "$2 \\cdot 10!$"],
      correctAnswer: 2,
      explanation:
        "The row is MWMW… or WMWM…, so there are 2 patterns. In each, the men fill their seats in $5!$ ways and the women in $5!$ ways: $2 \\cdot 120 \\cdot 120 = 28\\,800$.",
    },
    {
      id: "mat-w1p2-q3",
      type: "multiple-choice",
      question: "Five girls and four boys sit in a row so that girls and boys alternate. In how many ways can they sit?",
      points: 1,
      options: ["$2\\,880$", "$5\\,760$", "$362\\,880$", "$1\\,440$"],
      correctAnswer: 0,
      explanation:
        "There are more girls, so the row must be GBGBGBGBG: only 1 pattern. $5! \\cdot 4! = 120 \\cdot 24 = 2\\,880$. Doubling to $5\\,760$ is the trap.",
    },
    {
      id: "mat-w1p2-q4",
      type: "multiple-choice",
      question: "Six different books go on a shelf, and two particular books must be next to each other. In how many ways can the books be arranged?",
      points: 1,
      options: ["$120$", "$720$", "$480$", "$240$"],
      correctAnswer: 3,
      explanation:
        "Glue the two books into one block: $5!$ arrangements of 5 objects, times $2!$ for the order inside the block. $120 \\cdot 2 = 240$.",
    },
    {
      id: "mat-w1p2-q5",
      type: "multiple-choice",
      question: "The same six books, but now the two particular books must not be next to each other. In how many ways?",
      points: 1,
      options: ["$480$", "$240$", "$600$", "$360$"],
      correctAnswer: 0,
      explanation: "All arrangements minus those with the two together: $6! - 240 = 720 - 240 = 480$.",
    },
    {
      id: "mat-w1p2-q6",
      type: "multiple-choice",
      question: "A chairperson, a secretary and a treasurer are chosen from 10 people, and nobody holds two posts. In how many ways?",
      points: 1,
      options: ["$120$", "$720$", "$1\\,000$", "$30$"],
      correctAnswer: 1,
      explanation:
        "The posts are different, so order matters: ${}_{10}P_3 = 10 \\cdot 9 \\cdot 8 = 720$. $120 = \\binom{10}{3}$ ignores which post each person gets, and $1\\,000 = 10^3$ lets one person hold several posts.",
    },
    {
      id: "mat-w1p2-q7",
      type: "multiple-choice",
      question: "How many 3-digit codes (digits 0–9, a leading 0 allowed) have at least one repeated digit?",
      points: 1,
      options: ["$720$", "$1\\,000$", "$270$", "$280$"],
      correctAnswer: 3,
      explanation: "All codes minus those with no repeat: $10^3 - 10 \\cdot 9 \\cdot 8 = 1\\,000 - 720 = 280$.",
    },
    {
      id: "mat-w1p2-q8",
      type: "multiple-choice",
      question: "How many strings of length 9 can be made from the digits 0 and 1?",
      points: 1,
      options: ["$18$", "$81$", "$512$", "$256$"],
      correctAnswer: 2,
      explanation: "Each of the 9 positions has 2 choices: $2^9 = 512$ (Oct/Nov 2023 Q2(b)(i)).",
    },
    {
      id: "mat-w1p2-q9",
      type: "matching",
      question: "Match each situation to its count.",
      points: 4,
      matchPrompts: [
        "Arrange $n$ different objects in a row",
        "An ordered list of $r$ different objects chosen from $n$",
        "Fill $r$ positions from $n$ symbols, repeats allowed",
        "Two groups of $n$ different people alternate in a row",
      ],
      options: ["$n^r$", "$2 \\cdot n! \\cdot n!$", "$n!$", "$\\frac{n!}{(n-r)!}$"],
      correctMatches: [2, 3, 0, 1],
      explanation:
        "A row of all $n$ objects: $n!$. An ordered list without repeats: ${}_nP_r = \\frac{n!}{(n-r)!}$. With repeats: $n^r$. Two equal alternating groups: 2 patterns, each $n! \\cdot n!$.",
    },
  ],
}

const part3: Assessment = {
  id: "mat2612-week1-part3",
  courseId: "11",
  title: "Week 1 Part 3: Arrangements with Repeated Letters",
  description:
    "Distinguishable arrangements of words and digits with repeats, with letters that must or must not be together. 8 questions, 12 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T08:20:00Z",
  questions: [
    {
      id: "mat-w1p3-q1",
      type: "multiple-choice",
      question: "How many distinguishable arrangements of the letters of BANANA are there?",
      points: 1,
      options: ["$720$", "$60$", "$120$", "$30$"],
      correctAnswer: 1,
      explanation: "6 letters, with A three times and N twice: $\\frac{6!}{3!\\,2!} = \\frac{720}{12} = 60$.",
    },
    {
      id: "mat-w1p3-q2",
      type: "multiple-choice",
      question: "How many different numbers can be made by arranging the digits of $1123345$?",
      points: 1,
      options: ["$5\\,040$", "$2\\,520$", "$1\\,260$", "$630$"],
      correctAnswer: 2,
      explanation: "7 digits, with 1 twice and 3 twice: $\\frac{7!}{2!\\,2!} = \\frac{5\\,040}{4} = 1\\,260$.",
    },
    {
      id: "mat-w1p3-q3",
      type: "multiple-choice",
      question: "How many of the numbers made from the digits of $1123345$ have the two 3s not next to each other?",
      points: 2,
      options: ["$360$", "$900$", "$1\\,260$", "$720$"],
      correctAnswer: 1,
      explanation:
        "Glue 33 into one block: 6 objects, with 1 still twice, so $\\frac{6!}{2!} = 360$ have the 3s together. Apart: $1\\,260 - 360 = 900$ (the method of Oct/Nov 2022 Q2(c)).",
    },
    {
      id: "mat-w1p3-q4",
      type: "multiple-choice",
      question: "How many distinguishable arrangements of the letters of COMBINATION are there?",
      points: 1,
      options: ["$39\\,916\\,800$", "$9\\,979\\,200$", "$6\\,652\\,800$", "$4\\,989\\,600$"],
      correctAnswer: 3,
      explanation:
        "11 letters, with O, I and N twice each: $\\frac{11!}{2!\\,2!\\,2!} = \\frac{39\\,916\\,800}{8} = 4\\,989\\,600$.",
    },
    {
      id: "mat-w1p3-q5",
      type: "multiple-choice",
      question: "How many arrangements of COMBINATION have C immediately followed by B?",
      points: 2,
      options: ["$453\\,600$", "$907\\,200$", "$3\\,628\\,800$", "$4\\,989\\,600$"],
      correctAnswer: 0,
      explanation:
        "Glue CB (in that order) into one block. That leaves 10 objects, with O, I and N twice each: $\\frac{10!}{2!\\,2!\\,2!} = 453\\,600$. Do not multiply by 2: the order inside the block is fixed.",
    },
    {
      id: "mat-w1p3-q6",
      type: "multiple-choice",
      question: "How many arrangements of PEPPER have all three Ps together?",
      points: 1,
      options: ["$72$", "$60$", "$12$", "$24$"],
      correctAnswer: 2,
      explanation:
        "Glue PPP into one block. The objects are PPP, E, E and R: 4 objects with E twice, so $\\frac{4!}{2!} = 12$. A block of identical letters has only 1 arrangement inside.",
    },
    {
      id: "mat-w1p3-q7",
      type: "multiple-choice",
      question:
        "In MATHEMATICS, you glue TH into one block. How many objects are left to arrange, and which letters are still repeated?",
      points: 1,
      options: [
        "10 objects, with M, A and T twice each",
        "11 objects, with M and A twice each",
        "10 objects, with M and A twice each",
        "9 objects, with M and A twice each",
      ],
      correctAnswer: 2,
      explanation:
        "The block uses one T and the H, so only one T is left outside it. The objects are TH, M, M, A, A, T, E, I, C and S, giving $\\frac{10!}{2!\\,2!}$ arrangements (Oct/Nov 2020 Q2(b)).",
    },
    {
      id: "mat-w1p3-q8",
      type: "matching",
      question:
        "Put the steps for counting arrangements where two given letters are NOT next to each other in order: drag each step onto 1st to 3rd.",
      points: 3,
      matchPrompts: ["1st", "2nd", "3rd"],
      options: [
        "Glue the two letters into a block, tally again, and count those arrangements",
        "Subtract the second count from the first",
        "Count all arrangements with $\\frac{n!}{k_1!\\,k_2!\\cdots k_t!}$",
      ],
      correctMatches: [2, 0, 1],
      explanation: "Not together = all arrangements minus the arrangements with the two letters together.",
    },
  ],
}

const part4: Assessment = {
  id: "mat2612-week1-part4",
  courseId: "11",
  title: "Week 1 Part 4: Combinations",
  description:
    "Choosing without order: committees, exactly k of a symbol in a string, at least, not both, and the overcounting trap. 8 questions, 12 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T08:30:00Z",
  questions: [
    {
      id: "mat-w1p4-q1",
      type: "multiple-choice",
      question: "In how many ways can a committee of 3 be chosen from 10 people?",
      points: 1,
      options: ["$720$", "$30$", "$1\\,000$", "$120$"],
      correctAnswer: 3,
      explanation: "Order does not matter: $\\binom{10}{3} = \\frac{10 \\cdot 9 \\cdot 8}{3!} = 120$.",
    },
    {
      id: "mat-w1p4-q2",
      type: "multiple-choice",
      question: "How many strings of eight 0s and 1s contain exactly three 1s?",
      points: 1,
      options: ["$56$", "$336$", "$256$", "$24$"],
      correctAnswer: 0,
      explanation: "Choose the 3 positions of the 1s: $\\binom{8}{3} = 56$. $336 = {}_8P_3$ treats the 1s as different.",
    },
    {
      id: "mat-w1p4-q3",
      type: "multiple-choice",
      question: "How many strings of length 6 over $\\{a, b, c\\}$ contain exactly two a's?",
      points: 1,
      options: ["$15$", "$240$", "$60$", "$480$"],
      correctAnswer: 1,
      explanation:
        "Choose the 2 positions of the a's, $\\binom{6}{2} = 15$, then fill the other 4 positions with b or c, $2^4 = 16$. $15 \\cdot 16 = 240$ (the method of Oct/Nov 2020 Q2(c)(i)).",
    },
    {
      id: "mat-w1p4-q4",
      type: "multiple-choice",
      question: "How many strings of nine 0s and 1s contain exactly four 1s, all next to each other?",
      points: 1,
      options: ["$126$", "$5$", "$6$", "$9$"],
      correctAnswer: 2,
      explanation:
        "The block 1111 fills positions 1–4, 2–5, …, or 6–9, and every other position is 0. That is $6$ strings (Oct/Nov 2023 Q2(b)(iii)).",
    },
    {
      id: "mat-w1p4-q5",
      type: "multiple-choice",
      question: "A committee of 5 is chosen from 6 men and 5 women. How many committees have at least 3 women?",
      points: 2,
      options: ["$150$", "$462$", "$281$", "$181$"],
      correctAnswer: 3,
      explanation:
        "Cases by the number of women: $\\binom{5}{3}\\binom{6}{2} + \\binom{5}{4}\\binom{6}{1} + \\binom{5}{5} = 150 + 30 + 1 = 181$. $150$ is only the 3-women case.",
    },
    {
      id: "mat-w1p4-q6",
      type: "multiple-choice",
      question: "Three letters are chosen from $\\{a, b, c, d, e, f, g, h\\}$, but not both $a$ and $b$. In how many ways?",
      points: 2,
      options: ["$56$", "$50$", "$20$", "$6$"],
      correctAnswer: 1,
      explanation:
        "All choices: $\\binom{8}{3} = 56$. Choices with both $a$ and $b$: the third letter is one of the other 6. So $56 - 6 = 50$ (the method of Oct/Nov 2023 Q2(c)).",
    },
    {
      id: "mat-w1p4-q7",
      type: "multiple-choice",
      question:
        "A committee of 4 is chosen from 5 men and 6 women, with at least one woman. Why is \"pick a woman in 6 ways, then any 3 of the other 10 people, $6\\binom{10}{3}$\" wrong?",
      points: 1,
      options: [
        "It should be $6\\binom{11}{3}$",
        "It counts a committee with two or more women more than once",
        "It forgets to arrange the committee members",
        "It is correct",
      ],
      correctAnswer: 1,
      explanation:
        "A committee with women X and Y is counted once with X picked first and again with Y picked first. Correct: $\\binom{11}{4} - \\binom{5}{4} = 330 - 5 = 325$.",
    },
    {
      id: "mat-w1p4-q8",
      type: "matching",
      question: "Match each situation to its count.",
      points: 3,
      matchPrompts: [
        "Choose a team of 5 from 12 players",
        "Award gold, silver and bronze to 3 of 12 runners",
        "Fill 5 positions from 12 symbols, repeats allowed",
      ],
      options: ["$12^5$", "$\\binom{12}{5}$", "$12 \\cdot 11 \\cdot 10$"],
      correctMatches: [1, 2, 0],
      explanation:
        "A team is a set, so order does not matter: $\\binom{12}{5}$. Medals are different, so order matters: ${}_{12}P_3$. Repeats allowed in a sequence: $12^5$.",
    },
  ],
}

const part5: Assessment = {
  id: "mat2612-week1-part5",
  courseId: "11",
  title: "Week 1 Part 5: Selections with Repetition and Probability",
  description:
    "Choosing with repeats allowed (at least one of each, at most), and probability by counting. 8 questions, 11 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T08:40:00Z",
  questions: [
    {
      id: "mat-w1p5-q1",
      type: "multiple-choice",
      question: "In how many ways can you choose 8 ice creams from 3 flavours, if order does not matter and flavours may repeat?",
      points: 1,
      options: ["$3^8$", "$45$", "$\\binom{8}{3} = 56$", "$165$"],
      correctAnswer: 1,
      explanation: "$n = 3$ types and $k = 8$ items: $\\binom{3 + 8 - 1}{8} = \\binom{10}{8} = 45$.",
    },
    {
      id: "mat-w1p5-q2",
      type: "multiple-choice",
      question: "In how many ways can you choose 6 cooldrinks from 4 types?",
      points: 1,
      options: ["$15$", "$4\\,096$", "$210$", "$84$"],
      correctAnswer: 3,
      explanation:
        "$n = 4$ types and $k = 6$ items: $\\binom{4 + 6 - 1}{6} = \\binom{9}{6} = 84$. $210 = \\binom{10}{6}$ uses $n + k$ instead of $n + k - 1$.",
    },
    {
      id: "mat-w1p5-q3",
      type: "multiple-choice",
      question: "In how many ways can you choose 10 doughnuts from 3 types, with at least one of each type?",
      points: 2,
      options: ["$36$", "$66$", "$84$", "$120$"],
      correctAnswer: 0,
      explanation:
        "Put one of each type in first. That leaves 7 to choose freely from 3 types: $\\binom{3 + 7 - 1}{7} = \\binom{9}{7} = 36$. $66 = \\binom{12}{10}$ ignores the condition (Oct/Nov 2022 Q4 uses the same method).",
    },
    {
      id: "mat-w1p5-q4",
      type: "multiple-choice",
      question: "Choose 10 balls from unlimited red, green and blue balls, with at most 2 blue. In how many ways?",
      points: 2,
      options: ["$66$", "$36$", "$30$", "$11$"],
      correctAnswer: 2,
      explanation:
        "By the number of blue balls (0, 1 or 2), the rest from 2 colours: $\\binom{11}{10} + \\binom{10}{9} + \\binom{9}{8} = 11 + 10 + 9 = 30$. Check: $\\binom{12}{10} - \\binom{9}{7} = 66 - 36 = 30$.",
    },
    {
      id: "mat-w1p5-q5",
      type: "multiple-choice",
      question: "How many solutions does $x_1 + x_2 + x_3 + x_4 = 10$ have in non-negative integers?",
      points: 1,
      options: ["$84$", "$286$", "$220$", "$10\\,000$"],
      correctAnswer: 1,
      explanation:
        "A solution says how many of 10 units go to each of 4 variables, like choosing 10 items from 4 types: $\\binom{4 + 10 - 1}{10} = \\binom{13}{3} = 286$.",
    },
    {
      id: "mat-w1p5-q6",
      type: "multiple-choice",
      question: "A string of five 0s and 1s is chosen at random. What is the probability that it has exactly two 1s?",
      points: 1,
      options: ["$\\frac{2}{5}$", "$\\frac{1}{16}$", "$\\frac{5}{16}$", "$\\frac{1}{4}$"],
      correctAnswer: 2,
      explanation: "$\\binom{5}{2} = 10$ of the $2^5 = 32$ strings, so $\\frac{10}{32} = \\frac{5}{16}$.",
    },
    {
      id: "mat-w1p5-q7",
      type: "multiple-choice",
      question: "What fraction of the 6-digit numbers made from the digits 1, 2 and 3 use each digit exactly twice?",
      points: 2,
      options: ["$\\frac{1}{27}$", "$\\frac{10}{81}$", "$\\frac{1}{3}$", "$\\frac{90}{216}$"],
      correctAnswer: 1,
      explanation:
        "All such numbers: $3^6 = 729$. Those with each digit twice: $\\frac{6!}{2!\\,2!\\,2!} = 90$. $\\frac{90}{729} = \\frac{10}{81}$ (the method of Oct/Nov 2022 Q3).",
    },
    {
      id: "mat-w1p5-q8",
      type: "multiple-choice",
      question: "A string of length 4 over $\\{a, b, c, d\\}$ is chosen at random. What is the probability that it contains at least one d?",
      points: 1,
      options: ["$\\frac{81}{256}$", "$\\frac{1}{4}$", "$\\frac{3}{4}$", "$\\frac{175}{256}$"],
      correctAnswer: 3,
      explanation:
        "Complement: no d means each position is a, b or c, so $3^4 = 81$ of the $4^4 = 256$ strings. $P = 1 - \\frac{81}{256} = \\frac{175}{256}$.",
    },
  ],
}

const part6: Assessment = {
  id: "mat2612-week1-part6",
  courseId: "11",
  title: "Week 1 Part 6: The Pigeonhole Principle",
  description:
    "Name the pigeons and pigeonholes, use the extended principle, and work out how many pigeons you need. 7 questions, 10 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T08:50:00Z",
  questions: [
    {
      id: "mat-w1p6-q1",
      type: "multiple-choice",
      question: "Thirteen people are in a room. To show that two of them share a birth month, what are the pigeons and the pigeonholes?",
      points: 1,
      options: [
        "Pigeons: the 12 months. Pigeonholes: the 13 people",
        "Pigeons: the 13 people. Pigeonholes: the 12 months",
        "Pigeons: the 13 people. Pigeonholes: the 365 days",
        "Pigeons: the pairs of people. Pigeonholes: the months",
      ],
      correctAnswer: 1,
      explanation: "Each person (pigeon) goes into the hole for their birth month. $13 > 12$, so some month holds two people.",
    },
    {
      id: "mat-w1p6-q2",
      type: "multiple-choice",
      question: "50 bicycles are painted using 7 colours. What does the extended pigeonhole principle guarantee?",
      points: 1,
      options: [
        "At least 7 bicycles are the same colour",
        "At least 9 bicycles are the same colour",
        "Every colour is used at least 7 times",
        "At least 8 bicycles are the same colour",
      ],
      correctAnswer: 3,
      explanation: "$\\left\\lfloor \\frac{49}{7} \\right\\rfloor + 1 = 7 + 1 = 8$. It says nothing about every colour being used.",
    },
    {
      id: "mat-w1p6-q3",
      type: "multiple-choice",
      question:
        "160 learners write a quiz marked out of 20, and every learner scores at least 1 (whole marks only). At least how many learners must get the same mark?",
      points: 2,
      options: ["$8$", "$9$", "$7$", "$20$"],
      correctAnswer: 0,
      explanation:
        "Pigeonholes: the marks $1, 2, \\dots, 20$, so $m = 20$. $\\left\\lfloor \\frac{159}{20} \\right\\rfloor + 1 = 7 + 1 = 8$. Counting only 19 marks gives the wrong answer 9.",
    },
    {
      id: "mat-w1p6-q4",
      type: "multiple-choice",
      question: "How many people must be in a room to be sure that at least 4 of them share a birth month?",
      points: 1,
      options: ["$36$", "$37$", "$48$", "$49$"],
      correctAnswer: 1,
      explanation:
        "$(4 - 1) \\cdot 12 + 1 = 37$. With 36 people there could be exactly 3 in every month.",
    },
    {
      id: "mat-w1p6-q5",
      type: "multiple-choice",
      question: "30 learners each choose 2 of 5 clubs. At least how many learners must choose the same two clubs?",
      points: 2,
      options: ["$2$", "$3$", "$4$", "$6$"],
      correctAnswer: 1,
      explanation:
        "Pigeonholes: the pairs of clubs, $\\binom{5}{2} = 10$ (order does not matter). $\\left\\lfloor \\frac{29}{10} \\right\\rfloor + 1 = 2 + 1 = 3$ (the method of Oct/Nov 2023 Q3). Using $5 \\cdot 4 = 20$ ordered pairs gives the wrong answer 2.",
    },
    {
      id: "mat-w1p6-q6",
      type: "multiple-choice",
      question: "Numbers are chosen from $\\{1, 2, \\dots, 10\\}$. How many must be chosen to be sure that two of them add up to 11?",
      points: 1,
      options: ["$5$", "$11$", "$6$", "$7$"],
      correctAnswer: 2,
      explanation:
        "The pigeonholes are the 5 pairs $\\{1, 10\\}, \\{2, 9\\}, \\{3, 8\\}, \\{4, 7\\}, \\{5, 6\\}$. With 6 numbers, two fall in the same pair. With 5 you could take one from each pair (1, 2, 3, 4, 5) and no two add up to 11.",
    },
    {
      id: "mat-w1p6-q7",
      type: "multiple-choice",
      question:
        "Each choice of 3 different numbers from $\\{1, 2, \\dots, 10\\}$ has a sum. At least how many choices does the extended pigeonhole principle guarantee have the same sum?",
      points: 2,
      options: ["$5$", "$6$", "$7$", "$22$"],
      correctAnswer: 1,
      explanation:
        "Pigeons: the $\\binom{10}{3} = 120$ choices. Pigeonholes: the sums from $1 + 2 + 3 = 6$ to $8 + 9 + 10 = 27$, which is $22$ sums. $\\left\\lfloor \\frac{119}{22} \\right\\rfloor + 1 = 5 + 1 = 6$.",
    },
  ],
}

const review: Assessment = {
  id: "mat2612-week1-review",
  courseId: "11",
  title: "Week 1 Review: Choose the Method",
  description:
    "Mixed questions from all of Week 1: decide which method fits, then count. Do it after Part 6. 9 questions, 17 marks.",
  type: "assignment",
  hidden: true,
  createdAt: "2026-12-10T09:00:00Z",
  questions: [
    {
      id: "mat-w1r-q1",
      type: "matching",
      question: "Match each question to the count that answers it.",
      points: 4,
      matchPrompts: [
        "How many ways to choose 10 sweets from 4 flavours?",
        "How many arrangements of the letters of LETTER?",
        "How many ways to choose 3 of 9 people for a committee?",
        "How many 5-letter strings from 26 letters, repeats allowed?",
      ],
      options: ["$\\binom{9}{3}$", "$26^5$", "$\\binom{13}{10}$", "$\\frac{6!}{2!\\,2!}$"],
      correctMatches: [2, 3, 0, 1],
      explanation:
        "Sweets: repeats allowed, no order, $\\binom{4 + 10 - 1}{10}$. LETTER: E and T twice each. Committee: no order, no repeats. Strings: order and repeats, $n^r$.",
    },
    {
      id: "mat-w1r-q2",
      type: "multiple-choice",
      question: "You are proving $P(n)$ for all $n \\ge 3$ by induction. What is the inductive hypothesis?",
      points: 1,
      options: [
        "Assume that $P(k)$ is true for all $k \\ge 3$",
        "Assume that $P(k)$ is true for some $k \\ge 3$",
        "Assume that $P(k+1)$ is true",
        "Show that $P(3)$ is true",
      ],
      correctAnswer: 1,
      explanation:
        "You assume $P(k)$ for one (arbitrary) $k \\ge 3$ and prove $P(k+1)$. Assuming it for all $k$ assumes the result. Showing $P(3)$ is the basis step.",
    },
    {
      id: "mat-w1r-q3",
      type: "multiple-choice",
      question: "How many distinguishable arrangements of the letters of ALABAMA are there?",
      points: 1,
      options: ["$5\\,040$", "$840$", "$210$", "$35$"],
      correctAnswer: 2,
      explanation: "7 letters with A four times: $\\frac{7!}{4!} = 7 \\cdot 6 \\cdot 5 = 210$.",
    },
    {
      id: "mat-w1r-q4",
      type: "multiple-choice",
      question:
        "Six different maths books and four different English books go on a shelf, with all the English books together. In how many ways?",
      points: 2,
      options: ["$5\\,040$", "$3\\,628\\,800$", "$17\\,280$", "$120\\,960$"],
      correctAnswer: 3,
      explanation:
        "Glue the English books into one block: 7 objects in $7!$ ways, times $4!$ inside the block. $5\\,040 \\cdot 24 = 120\\,960$.",
    },
    {
      id: "mat-w1r-q5",
      type: "multiple-choice",
      question: "A hand of 5 cards is dealt from a 52-card deck. How many hands contain exactly 2 aces?",
      points: 2,
      options: [
        "$\\binom{4}{2}\\binom{48}{3}$",
        "$\\binom{4}{2}\\binom{50}{3}$",
        "$\\binom{52}{5} - \\binom{48}{5}$",
        "$\\binom{4}{2} + \\binom{48}{3}$",
      ],
      correctAnswer: 0,
      explanation:
        "Choose 2 of the 4 aces and 3 of the 48 other cards, and multiply. $\\binom{50}{3}$ could add more aces, and $\\binom{52}{5} - \\binom{48}{5}$ counts hands with at least one ace.",
    },
    {
      id: "mat-w1r-q6",
      type: "multiple-choice",
      question: "Choose 15 pieces of fruit from apples, bananas, oranges and pears, with at least 2 of each. In how many ways?",
      points: 2,
      options: ["$816$", "$120$", "$35$", "$330$"],
      correctAnswer: 1,
      explanation:
        "Put 2 of each in first (8 pieces). Choose the other 7 freely from 4 types: $\\binom{4 + 7 - 1}{7} = \\binom{10}{7} = 120$. $816 = \\binom{18}{15}$ ignores the condition.",
    },
    {
      id: "mat-w1r-q7",
      type: "multiple-choice",
      question: "What is the probability that a random 3-letter string over $\\{a, b, c, d, e\\}$ has no repeated letter?",
      points: 1,
      options: ["$\\frac{2}{5}$", "$\\frac{12}{25}$", "$\\frac{3}{5}$", "$\\frac{1}{125}$"],
      correctAnswer: 1,
      explanation: "$\\frac{5 \\cdot 4 \\cdot 3}{5^3} = \\frac{60}{125} = \\frac{12}{25}$.",
    },
    {
      id: "mat-w1r-q8",
      type: "multiple-choice",
      question: "There are 36 people in a room. At least how many of them are guaranteed to share a birth month?",
      points: 2,
      options: ["$4$", "$3$", "$2$", "$12$"],
      correctAnswer: 1,
      explanation:
        "$\\left\\lfloor \\frac{35}{12} \\right\\rfloor + 1 = 2 + 1 = 3$. The answer is not $\\frac{36}{12} + 1 = 4$: 36 people can be spread exactly 3 to a month.",
    },
    {
      id: "mat-w1r-q9",
      type: "multiple-choice",
      question: "A committee of 3 is chosen from 4 men and 5 women. How many committees contain at least one man?",
      points: 2,
      options: ["$84$", "$4\\binom{8}{2} = 112$", "$10$", "$74$"],
      correctAnswer: 3,
      explanation:
        "All committees minus those with no men: $\\binom{9}{3} - \\binom{5}{3} = 84 - 10 = 74$. $4\\binom{8}{2}$ is the overcounting trap.",
    },
  ],
}

export const mat2612Week1Assignments: Assessment[] = [part1, part2, part3, part4, part5, part6, review]
