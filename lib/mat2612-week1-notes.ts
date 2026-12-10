import type { Note } from "./dummy-data"

// MAT2612 Introduction to Discrete Mathematics: Week 1 study notes, one per part, to read before each
// part's assignment. Page numbers are Kolman, Busby & Ross, Discrete Mathematical Structures, 6th ed.
// (printed page = PDF page - 5). Past-paper examples come from Oct/Nov 2020 to Jan/Feb 2024; the
// Oct/Nov 2024 and Jan 2025 papers are kept back as Week 4 mock exams. Every number was checked by script.
// Written with String.raw so LaTeX backslashes stay as typed. Rows of a multi-line block end in \\[10pt].

const part1 = String.raw`These notes go with Part 1 of Week 1 (Kolman, Busby and Ross, *Discrete Mathematical Structures*, 6th edition, Section 2.4, p. 76). Each part gives the method, worked past-paper examples, the traps that cost marks, and a "Try it" with the answer folded underneath.

**The four-week plan**

- **Week 1:** induction, counting and the pigeonhole principle (Sections 2.4 and 3.1–3.4). These are worth 25 to 40 of the 100 marks on every paper.
- **Week 2:** relations, equivalence relations, functions, big-O and permutations (Sections 4.1–4.5 and 5.1–5.4).
- **Week 3:** partial orders, Hasse diagrams, lattices, Boolean algebras and Karnaugh maps (Sections 6.1–6.6).
- **Week 4:** the Oct/Nov 2024 and Jan 2025 papers as timed mock exams, then revision. They are left out of the weekly notes so they stay unseen.

No calculator is allowed in the exam, and all working must be shown.

## Question 1 is always induction

Every paper opens with "Use mathematical induction to show that …" for 7 marks. The proof always has the same shape, so learn the shape.

To prove that $P(n)$ is true for all $n \ge n_0$:

1. **Basis step.** Show that $P(n_0)$ is true. Work out the left side and the right side separately and show they agree.
2. **Inductive hypothesis.** Assume that $P(k)$ is true for some $k \ge n_0$. Write $P(k)$ out in full.
3. **Inductive step.** Write out $P(k+1)$, the statement you want. Start from its left side, split off the last term, replace the rest using the hypothesis, and simplify until you reach its right side.
4. **Conclusion.** "By the principle of mathematical induction, $P(n)$ is true for all $n \ge n_0$."

## Worked example: a sum (Oct/Nov 2022 Q1, 7 marks)

Show that for all $n \ge 1$:

$$
1 + 2 + 2^2 + \cdots + 2^n = 2^{n+1} - 1
$$

**Basis step** ($n = 1$). The left side is $1 + 2 = 3$ and the right side is $2^2 - 1 = 3$. They agree, so $P(1)$ is true.

**Inductive hypothesis.** Assume that for some $k \ge 1$:

$$
1 + 2 + \cdots + 2^k = 2^{k+1} - 1
$$

**Inductive step.** We must show that $1 + 2 + \cdots + 2^{k+1} = 2^{k+2} - 1$.

$$
\begin{aligned}
&1 + 2 + \cdots + 2^k + 2^{k+1} \\[10pt]
&= \left(2^{k+1} - 1\right) + 2^{k+1} \\[10pt]
&= 2 \cdot 2^{k+1} - 1 \\[10pt]
&= 2^{k+2} - 1
\end{aligned}
$$

The second line uses the hypothesis. So $P(k+1)$ is true.

**Conclusion.** By the principle of mathematical induction, $P(n)$ is true for all $n \ge 1$.

## Worked example: an inequality (Oct/Nov 2020 Q1, 7 marks)

Show that $1 + 2n < 3^n$ for all $n \ge 2$.

**Basis step** ($n = 2$, not $n = 1$). $1 + 4 = 5$ and $3^2 = 9$, and $5 < 9$.

**Inductive hypothesis.** Assume that $1 + 2k < 3^k$ for some $k \ge 2$.

**Inductive step.** We must show that $1 + 2(k+1) < 3^{k+1}$.

$$
\begin{aligned}
1 + 2(k+1) &= (1 + 2k) + 2 \\[10pt]
&< 3^k + 2 \\[10pt]
&< 3^k + 2 \cdot 3^k \\[10pt]
&= 3^{k+1}
\end{aligned}
$$

The second line uses the hypothesis. The third uses $2 < 2 \cdot 3^k$, which is true because $3^k \ge 9$.

**Conclusion.** By the principle of mathematical induction, $1 + 2n < 3^n$ for all $n \ge 2$.

For inequalities, the trick is to replace a piece by something bigger (or smaller) that brings you closer to the right side, and to say why that is allowed. Usually the reason is $k \ge n_0$.

## Why the basis step matters (Jan/Feb 2022 Q1, 9 marks)

Let $P(n)$ be the statement

$$
1^3 + 2^3 + \cdots + n^3 = \frac{n^2(n+1)^2 + 4}{4}
$$

(a) The inductive step works. Assume $P(k)$ and add the next term, $(k+1)^3$:

$$
\begin{aligned}
&\frac{k^2(k+1)^2 + 4}{4} + (k+1)^3 \\[10pt]
&= \frac{(k+1)^2\left(k^2 + 4k + 4\right) + 4}{4} \\[10pt]
&= \frac{(k+1)^2(k+2)^2 + 4}{4}
\end{aligned}
$$

which is $P(k+1)$.

(b) But $P(1)$ says $1 = \frac{1 \cdot 4 + 4}{4} = 2$, which is false. The basis step fails, so the induction proves nothing. In fact $P(n)$ is false for every $n$: the true sum is $\frac{n^2(n+1)^2}{4}$, which is always $1$ less than the right side.

## Traps

- Assuming $P(k)$ "for all $k$". That assumes what you are proving. Say "for some $k \ge n_0$".
- Starting at $n = 1$ when the question says $n \ge 2$ (or $n \ge 0$).
- Working on both sides of $P(k+1)$ until you reach something true. Start from one side and end at the other.
- Not showing where the hypothesis is used. Point to that line: it earns marks.
- Leaving out the conclusion sentence.

## Try it (Oct/Nov 2023 Q1, 7 marks)

Show that for $r \ne 1$ and all $n \ge 1$:

$$
a + ar + \cdots + ar^{n-1} = \frac{a(1 - r^n)}{1 - r}
$$

~~~answer
**Basis** ($n = 1$): the left side is $a$ and the right side is $\frac{a(1 - r)}{1 - r} = a$.

**Hypothesis:** assume $a + ar + \cdots + ar^{k-1} = \frac{a(1 - r^k)}{1 - r}$ for some $k \ge 1$.

**Step:** add the next term, $ar^k$:

$$
\begin{aligned}
&\frac{a(1 - r^k)}{1 - r} + ar^k \\[10pt]
&= \frac{a - ar^k + ar^k - ar^{k+1}}{1 - r} \\[10pt]
&= \frac{a(1 - r^{k+1})}{1 - r}
\end{aligned}
$$

which is $P(k+1)$. By the principle of mathematical induction, the formula holds for all $n \ge 1$.
~~~

## Try it (Jan/Feb 2024 Q1, 7 marks)

Show that for all integers $n \ge 0$:

$$
-1 - 2 - 2^2 - \cdots - 2^n = 1 - 2^{n+1}
$$

~~~answer
**Basis** ($n = 0$): the left side has one term, $-2^0 = -1$. The right side is $1 - 2 = -1$.

**Hypothesis:** assume $-1 - 2 - \cdots - 2^k = 1 - 2^{k+1}$ for some $k \ge 0$.

**Step:**

$$
\begin{aligned}
&-1 - 2 - \cdots - 2^k - 2^{k+1} \\[10pt]
&= \left(1 - 2^{k+1}\right) - 2^{k+1} \\[10pt]
&= 1 - 2 \cdot 2^{k+1} \\[10pt]
&= 1 - 2^{k+2}
\end{aligned}
$$

which is $P(k+1)$. By the principle of mathematical induction, the statement holds for all $n \ge 0$.
~~~

When you have worked through these notes, do the Week 1 Part 1 assignment.
`

const part2 = String.raw`These notes go with Part 2 of Week 1 (Section 3.1, p. 106). Counting is worth 15 to 27 marks on every paper. No calculator is allowed, so leave large answers in factorial form, such as $2 \cdot 9! \cdot 9!$.

## The multiplication principle

If a job is done in steps, and step 1 can be done in $n_1$ ways, step 2 in $n_2$ ways, and so on, then the whole job can be done in $n_1 \cdot n_2 \cdots n_k$ ways (Theorems 1 and 2, p. 106).

Three formulas follow from it:

- **Sequences with repeats allowed** (Theorem 3, p. 107): fill $r$ positions from $n$ symbols in $n^r$ ways.
- **All $n$ different objects in a row:** $n!$ ways.
- **Permutations** (Theorem 4, p. 108): an ordered list of $r$ different objects chosen from $n$:

$$
{}_nP_r = n(n-1)\cdots(n-r+1) = \frac{n!}{(n-r)!}
$$

Example (Jan/Feb 2022 Q2(a), 4 marks): a bank password is two letters followed by two digits. Repeats are allowed, so there are $26 \cdot 26 \cdot 10 \cdot 10 = 67\,600$ passwords.

## Rows with conditions

**Alternating groups.** Arrange each group in its own seats, then multiply.

- Two groups of the same size $n$: either group can go first, so $2 \cdot n! \cdot n!$.
- Groups of sizes $n + 1$ and $n$: the bigger group must start and end, so $(n+1)! \cdot n!$.

**Objects that must be together.** Glue them into one block. Arrange the block with the other objects, then multiply by the ways to arrange the inside of the block.

**Objects that must not be together.** Count all arrangements, then subtract those where they are together.

**At least one.** Count everything, then subtract the arrangements with none.

## Worked example (Oct/Nov 2020 Q2(a), 6 marks)

Six men and six women sit in a row.

(i) Anyone may sit next to anyone: $12$ different people in $12$ seats, so $12!$ ways.

(ii) Men and women alternate. The pattern is MWMW… or WMWM…, so there are 2 patterns. In each, the men fill their 6 seats in $6!$ ways and the women fill theirs in $6!$ ways:

$$
2 \cdot 6! \cdot 6! = 2 \cdot 720 \cdot 720 = 1\,036\,800
$$

Oct/Nov 2023 Q2(a) and Jan/Feb 2024 Q2(a) are the same question with 9 different bottles of water and 9 of juice: $18!$, and $2 \cdot 9! \cdot 9!$ when they alternate.

## Worked example: keeping people together

Five boys and three girls stand in a row. In how many ways can they stand if the three girls must stand together?

Glue the girls into one block. Now arrange 6 objects (the 5 boys and the block) in $6!$ ways, and the girls inside the block in $3!$ ways:

$$
6! \cdot 3! = 720 \cdot 6 = 4\,320
$$

If the three girls must **not** all stand together, subtract from all $8!$ arrangements: $40\,320 - 4\,320 = 36\,000$.

## Traps

- Forgetting the factor 2 for alternating groups of the same size, or using it when the sizes differ.
- Forgetting to arrange the inside of a block.
- Using $\vphantom{P}_nP_r$ when repeats are allowed (use $n^r$), or $n^r$ when they are not.

## Try it

(a) How many 4-digit PIN codes (digits 0–9, a leading 0 allowed) have at least one repeated digit?

(b) Four women and three men sit in a row, with women and men alternating. In how many ways can they sit?

~~~answer
(a) All PINs: $10^4 = 10\,000$. PINs with no repeated digit: $10 \cdot 9 \cdot 8 \cdot 7 = 5\,040$. So $10\,000 - 5\,040 = 4\,960$ have a repeated digit.

(b) There are more women, so the pattern must be WMWMWMW. The women fill their 4 seats in $4!$ ways and the men theirs in $3!$ ways: $4! \cdot 3! = 144$.
~~~

When you have worked through these notes, do the Week 1 Part 2 assignment.
`

const part3 = String.raw`These notes go with Part 3 of Week 1 (Section 3.1, Theorem 5, p. 109).

When some objects are identical, swapping two identical objects does not give a new arrangement. If there are $n$ objects, the first kind appearing $k_1$ times, the second $k_2$ times, and so on, the number of distinguishable arrangements is

$$
\frac{n!}{k_1!\,k_2!\cdots k_t!}
$$

## Method

1. Tally the letters (or digits): write each one with its count, and check that the counts add up to $n$.
2. Put $n!$ on top and the factorial of each repeated count underneath. Counts of 1 can be left out, since $1! = 1$.
3. For "together", glue the block, **then tally again**: the glued letters have left the pool.
4. For "not together", subtract the "together" count from the total.

Example (p. 109): MISSISSIPPI has 11 letters: M once, I four times, S four times and P twice.

$$
\frac{11!}{4!\,4!\,2!} = 34\,650
$$

## Worked example (Oct/Nov 2022 Q2, 9 marks)

How many different numbers can you make by arranging the digits of

(a) $1234567$: seven different digits, so $7! = 5\,040$.

(b) $1222345667$: ten digits, with 2 three times and 6 twice:

$$
\frac{10!}{3!\,2!} = \frac{3\,628\,800}{12} = 302\,400
$$

(c) $1222345667$ with the two 6s **not** next to each other. Glue 66 into one block. That leaves 9 objects, with 2 still appearing three times:

$$
\frac{9!}{3!} = \frac{362\,880}{6} = 60\,480
$$

So $302\,400 - 60\,480 = 241\,920$ numbers have the 6s apart.

## Worked example (Oct/Nov 2020 Q2(b), 7 marks)

MATHEMATICS has 11 letters: M, A and T twice each, and H, E, I, C and S once each.

(i) TH together. Glue TH into one block. The objects are now TH, M, M, A, A, T, E, I, C and S: 10 objects, with M and A twice each. Only one T is left outside the block.

$$
\frac{10!}{2!\,2!} = 907\,200
$$

(ii) TH together, but not THE. Count the arrangements with the block THE: 9 objects (THE, M, M, A, A, T, I, C, S), with M and A twice each, so $\frac{9!}{2!\,2!} = 90\,720$. Subtract:

$$
907\,200 - 90\,720 = 816\,480
$$

## Traps

- Miscounting letters. Tally first, and check that the counts add up to the length of the word.
- Forgetting that glued letters leave the pool, so a repeat count can drop (T in MATHEMATICS goes from 2 to 1).
- A block of identical letters (such as LLL) has only 1 arrangement inside. So does a block with a fixed order (such as TH).
- A number cannot start with 0. None of the past papers used a 0, but if one appears, subtract the arrangements that start with it.

## Try it

(a) How many arrangements of MISSISSIPPI have all four S's together?

(b) How many arrangements of STATISTICS are there?

~~~answer
(a) Glue SSSS into one block. The objects are SSSS, M, I, I, I, I, P and P: 8 objects, with I four times and P twice:

$$
\frac{8!}{4!\,2!} = \frac{40\,320}{48} = 840
$$

(b) STATISTICS has 10 letters: S three times, T three times, I twice, and A and C once each:

$$
\frac{10!}{3!\,3!\,2!} = \frac{3\,628\,800}{72} = 50\,400
$$
~~~

When you have worked through these notes, do the Week 1 Part 3 assignment.
`

const part4 = String.raw`These notes go with Part 4 of Week 1 (Section 3.2, p. 110).

A **combination** is a choice where order does not matter: a committee, a hand of cards, a set of positions. The number of ways to choose $r$ objects from $n$ different objects is (Theorem 1, p. 111)

$$
{}_nC_r = \binom{n}{r} = \frac{n!}{r!\,(n-r)!}
$$

Useful values: $\binom{n}{0} = \binom{n}{n} = 1$, $\binom{n}{1} = n$, and $\binom{n}{r} = \binom{n}{n-r}$.

## Does order matter?

- Order matters (posts, ranks, positions in a sequence): use $n^r$ or $\vphantom{P}_nP_r$.
- Order does not matter (groups, sets, which positions get something): use $\binom{n}{r}$.

## Exactly $k$ of a symbol in a string

Choose **where** the symbol goes, then fill the other positions.

Oct/Nov 2023 Q2(b): nine-digit binary numbers. Read these as strings of nine 0s and 1s (a leading 0 allowed), and say so in your answer.

- (i) All of them: $2^9 = 512$.
- (ii) Exactly four 1s: choose the 4 positions of the 1s, $\binom{9}{4} = 126$.
- (iii) Exactly four 1s, all next to each other: the block 1111 can start at position 1, 2, … or 6, so there are $6$.

Oct/Nov 2020 Q2(c)(i): strings of length 10 over $\{a, b, c, d\}$ with exactly 5 b's. Choose the 5 positions of the b's, then fill each of the other 5 positions with a, c or d:

$$
\binom{10}{5} \cdot 3^5 = 252 \cdot 243 = 61\,236
$$

## At least: add up the cases

Jan/Feb 2022 Q2(b): a container has 8 red and 7 black balls. In how many ways can 5 balls be chosen with at least 3 black? Split into cases by the number of black balls (3, 4 or 5):

$$
\begin{aligned}
&\binom{7}{3}\binom{8}{2} + \binom{7}{4}\binom{8}{1} + \binom{7}{5}\binom{8}{0} \\[16pt]
&= 35 \cdot 28 + 35 \cdot 8 + 21 \cdot 1 \\[10pt]
&= 980 + 280 + 21 = 1\,281
\end{aligned}
$$

When there are many cases, use the complement instead: all choices minus the choices that fail.

## Not both: subtract the bad choices

Oct/Nov 2023 Q2(c) and Jan/Feb 2024 Q2(c): choose 2 lowercase letters from $\{a, b, c, d, e, f, g\}$ and 2 uppercase letters from $\{A, B, C\}$, but not both $a$ and $A$.

- All choices: $\binom{7}{2}\binom{3}{2} = 21 \cdot 3 = 63$.
- Choices with both $a$ and $A$: one more lowercase letter from the other 6, and one more uppercase letter from the other 2, so $6 \cdot 2 = 12$.
- Answer: $63 - 12 = 51$.

## The overcounting trap

A committee of 4 is chosen from 5 men and 6 women, with at least one woman. A tempting wrong answer is "pick a woman first in 6 ways, then any 3 of the other 10 people", which gives $6\binom{10}{3} = 720$. It counts a committee with two women twice (once for each woman picked "first"), and so on. The correct count is all committees minus those with no women:

$$
\binom{11}{4} - \binom{5}{4} = 330 - 5 = 325
$$

## Traps

- Using $\binom{n}{r}$ when order matters, or $\vphantom{P}_nP_r$ when it does not.
- "Choose the required person first, then the rest from everyone left" counts some groups more than once. Use cases or the complement.
- Missing a case in an "at least" question (such as all 5 balls black).

## Try it

A committee of 4 is chosen from 5 men and 4 women. In how many ways can it be chosen if it must contain at least 2 women?

~~~answer
Cases by the number of women (2, 3 or 4):

$$
\begin{aligned}
&\binom{4}{2}\binom{5}{2} + \binom{4}{3}\binom{5}{1} + \binom{4}{4}\binom{5}{0} \\[16pt]
&= 60 + 20 + 1 = 81
\end{aligned}
$$

Check with the complement: $\binom{9}{4} - \binom{5}{4} - \binom{4}{1}\binom{5}{3} = 126 - 5 - 40 = 81$.
~~~

When you have worked through these notes, do the Week 1 Part 4 assignment.
`

const part5 = String.raw`These notes go with Part 5 of Week 1 (Section 3.2, Theorem 2, p. 112, and Section 3.4, p. 118).

## Choosing with repeats allowed

To choose $k$ items from $n$ **types**, where order does not matter and you may take several of the same type (Theorem 2, p. 112):

$$
\binom{n + k - 1}{k}
$$

Here $n$ is the number of types and $k$ is the number of items you take. Think of $k$ stars split into $n$ groups by $n - 1$ bars: you choose which $k$ of the $n + k - 1$ places hold stars.

- Oct/Nov 2020 Q2(d): 20 cooldrinks from 5 types: $\binom{24}{20} = \binom{24}{4} = 10\,626$.
- Jan/Feb 2022 Q2(c): 10 chocolates from 6 types: $\binom{15}{10} = \binom{15}{5} = 3\,003$.

## At least one of each

Oct/Nov 2022 Q4: fill a box with 12 doughnuts from 5 types, with at least one of each type. Put one of each type in first. That uses 5 doughnuts and leaves 7 to choose freely from the 5 types:

$$
\binom{5 + 7 - 1}{7} = \binom{11}{7} = 330
$$

## At most

Oct/Nov 2023 Q2(d): choose 20 balls from unlimited blue, red, green and yellow balls, with at most 2 yellow. Split by the number of yellow balls (0, 1 or 2); the rest come from the other 3 colours:

$$
\begin{aligned}
&\binom{22}{20} + \binom{21}{19} + \binom{20}{18} \\[16pt]
&= 231 + 210 + 190 = 631
\end{aligned}
$$

Check with the complement: all choices, $\binom{23}{20} = 1\,771$, minus those with at least 3 yellow. For those, put 3 yellow in first and choose the other 17 freely from 4 colours: $\binom{20}{17} = 1\,140$. And $1\,771 - 1\,140 = 631$.

## Probability

When all outcomes are equally likely, the probability of an event $E$ in the sample space $S$ is

$$
P(E) = \frac{|E|}{|S|}
$$

Count $E$ and $S$ the same way (both ordered, or both unordered). For "at least", the complement is often quicker: $P(E) = 1 - P(\text{not } E)$.

## Worked example (Oct/Nov 2020 Q2(c)(ii), 6 marks)

What is the probability that a string of length 10 over $\{a, b, c, d\}$ contains at least two c's?

All strings: $|S| = 4^{10}$. The complement is "no c" or "exactly one c":

- No c: each position is a, b or d, so $3^{10}$ strings.
- Exactly one c: choose its position in 10 ways, then fill the rest, so $10 \cdot 3^9$ strings.

$$
\begin{aligned}
P &= 1 - \frac{3^{10} + 10 \cdot 3^9}{4^{10}} \\[10pt]
&= 1 - \frac{13 \cdot 3^9}{4^{10}} \\[10pt]
&= 1 - \frac{255\,879}{1\,048\,576} \\[10pt]
&= \frac{792\,697}{1\,048\,576} \approx 0.756
\end{aligned}
$$

Without a calculator, $1 - \frac{13 \cdot 3^9}{4^{10}}$ is a sensible place to stop.

## Worked example (Oct/Nov 2022 Q3, 6 marks)

(a) 8-digit numbers using only the digits 3, 5 and 7: each digit has 3 choices, so $3^8 = 6\,561$.

(b) Those with three 3s, two 5s and three 7s are the arrangements of 33355777:

$$
\frac{8!}{3!\,2!\,3!} = \frac{40\,320}{72} = 560
$$

so the fraction is $\frac{560}{6\,561}$.

## Traps

- Swapping $n$ and $k$ in $\binom{n+k-1}{k}$. Here $n$ is the number of **types**.
- For "at least one of each", forgetting to take away the items you placed first.
- Counting $S$ with order and $E$ without (or the other way round).

## Try it

(a) How many ways are there to choose 12 doughnuts from 4 types, with at least one of each type?

(b) A 6-letter string over $\{a, b, c\}$ is chosen at random. What is the probability that it contains at least one a?

~~~answer
(a) Put one of each type in first, then choose the other 8 freely from 4 types: $\binom{4 + 8 - 1}{8} = \binom{11}{8} = 165$.

(b) The complement is "no a": $2^6 = 64$ of the $3^6 = 729$ strings. So $P = 1 - \frac{64}{729} = \frac{665}{729}$.
~~~

When you have worked through these notes, do the Week 1 Part 5 assignment.
`

const part6 = String.raw`These notes go with Part 6 of Week 1 (Section 3.3, p. 114). A pigeonhole question worth 6 to 10 marks is on almost every paper, and the marks go to naming the pigeons and the pigeonholes as much as to the arithmetic.

## The principle

**Pigeonhole principle** (Theorem 1, p. 114): if $n$ pigeons are put into $m$ pigeonholes and $n > m$, then at least one pigeonhole holds 2 or more pigeons.

**Extended pigeonhole principle** (Theorem 2, p. 116): if $n$ pigeons are put into $m$ pigeonholes, then at least one pigeonhole holds at least

$$
\left\lfloor \frac{n - 1}{m} \right\rfloor + 1
$$

pigeons. Here $\lfloor x \rfloor$ means "round down", so $\lfloor 3.9 \rfloor = 3$.

## How to write the answer

1. **Pigeons:** say what they are and how many there are ($n$).
2. **Pigeonholes:** say what they are and how many there are ($m$). Show how you counted them.
3. **Assignment:** say which hole each pigeon goes into ("each student goes into the hole for their mark").
4. **Apply** the principle and work out the number.
5. **Conclude** in the words of the question.

## Worked example (Oct/Nov 2020 Q3, 6 marks)

95 students got their tests back. The test was out of 40 and nobody got less than 10. Show that at least 4 students got the same mark.

- Pigeons: the $n = 95$ students.
- Pigeonholes: the possible marks $10, 11, \dots, 40$. There are $40 - 10 + 1 = 31$ of them, so $m = 31$.
- Each student goes into the hole for their mark.
- By the extended principle, some hole holds at least $\left\lfloor \frac{94}{31} \right\rfloor + 1 = 3 + 1 = 4$ students.

So at least 4 students got the same mark.

## Worked example (Jan/Feb 2022 Q3, 6 marks)

46 people each choose a cooldrink from 5 types and a chocolate from 9 types. Show that at least two choose the same cooldrink and chocolate.

- Pigeons: the 46 people.
- Pigeonholes: the (cooldrink, chocolate) pairs. By the multiplication principle there are $5 \cdot 9 = 45$.
- Each person goes into the hole for the pair they chose.
- $46 > 45$, so by the pigeonhole principle two people are in the same hole: they chose the same cooldrink and the same chocolate.

## Worked example (Oct/Nov 2023 Q3, 6 marks)

Each of 50 learners chooses 2 tasks from 6. Show that at least 4 learners choose the same two tasks.

- Pigeons: the 50 learners.
- Pigeonholes: the pairs of tasks. Order does not matter, so there are $\binom{6}{2} = 15$.
- Some hole holds at least $\left\lfloor \frac{49}{15} \right\rfloor + 1 = 3 + 1 = 4$ learners, who chose the same two tasks.

## When the holes are pairs

Show that if seven integers from 1 to 12 are chosen, two of them add up to 13 (Exercise 2, p. 117).

- Pigeonholes: the 6 pairs that add up to 13: $\{1, 12\}$, $\{2, 11\}$, $\{3, 10\}$, $\{4, 9\}$, $\{5, 8\}$ and $\{6, 7\}$. Every number from 1 to 12 is in exactly one pair.
- Pigeons: the 7 chosen numbers. Each goes into the pair that contains it.
- $7 > 6$, so two chosen numbers are in the same pair, and they add up to 13.

## How many do you need?

To be sure that some hole holds at least $r$ pigeons, you need $n = (r - 1)m + 1$ pigeons. With one fewer, the pigeons could be spread exactly $r - 1$ to a hole.

Example: to be sure that 5 friends share a birth month, you need $4 \cdot 12 + 1 = 49$ friends.

## Traps

- Not naming the pigeons and pigeonholes, or not saying how many there are.
- Miscounting the holes: the marks from 10 to 40 are 31 values, not 30.
- Check the number in the question. Oct/Nov 2022 Q5 asks you to show that at least 23 choices of 3 numbers from $\{1, 2, \dots, 20\}$ have the same sum. There are $\binom{20}{3} = 1\,140$ choices and $57 - 6 + 1 = 52$ possible sums, and the principle gives $\left\lfloor \frac{1\,139}{52} \right\rfloor + 1 = 22$, not 23. If this happens, show the working, state the number you get, and point out the difference.

## Try it

Show that if 100 students write a test with whole marks from 0 to 20, at least 5 of them get the same mark.

~~~answer
- Pigeons: the 100 students.
- Pigeonholes: the marks $0, 1, \dots, 20$, so $m = 21$.
- Each student goes into the hole for their mark.
- Some hole holds at least $\left\lfloor \frac{99}{21} \right\rfloor + 1 = 4 + 1 = 5$ students, so at least 5 get the same mark.
~~~

When you have worked through these notes, do the Week 1 Part 6 assignment, then the Week 1 Review.
`

// Only Part 1 is visible to students at first; a tutor shows the others from the course's notes page.
const note = (part: number, title: string, content: string): Note => {
  const time = `2026-12-10T07:${String(part * 5).padStart(2, "0")}:00Z`
  return {
    id: `mat2612-week1-part${part}-notes`,
    courseId: "11",
    title,
    content,
    hidden: part > 1 ? true : undefined,
    createdAt: time,
    updatedAt: time,
  }
}

export const mat2612Week1Notes: Note[] = [
  note(1, "Week 1 Part 1: Mathematical Induction", part1),
  note(2, "Week 1 Part 2: Counting Sequences and Permutations", part2),
  note(3, "Week 1 Part 3: Arrangements with Repeated Letters", part3),
  note(4, "Week 1 Part 4: Combinations", part4),
  note(5, "Week 1 Part 5: Selections with Repetition and Probability", part5),
  note(6, "Week 1 Part 6: The Pigeonhole Principle", part6),
]
