import type { Note } from "./dummy-data"

// APM2611 Differential Equations: Week 1 study notes, one per part, to read before each part's quiz.
// Written with String.raw so LaTeX backslashes stay as typed. Equations are $…$ and $$…$$ blocks;
// ~~~answer blocks fold a worked answer under "Show answer". Rows of a multi-line block end in \\[10pt]
// so fractions on neighbouring rows do not touch. Every answer was checked by substitution.

const day1 = String.raw`**Video resources**

- [Separable First-Order Differential Equations](https://www.youtube.com/watch?v=lbAX_LDjV5o) (Professor Dave Explains)
- [Separable Differential Equation (introduction & example)](https://www.youtube.com/watch?v=aS-IBd3wffo) (blackpenredpen)
- [Separable First Order Differential Equations - Basic Introduction](https://www.youtube.com/watch?v=C7nuJcJriWM) (The Organic Chemistry Tutor)

These notes go with Part 1 of Week 1 (Zill & Wright 2.2). Each part gives the method, a fully worked exam-style example and the traps that cost marks. Answers to the odd-numbered textbook exercises are at the back of Zill & Wright.

An equation is **separable** when its right-hand side splits into a function of $x$ times a function of $y$:

$$
\frac{dy}{dx} = g(x)\,h(y)
$$

## Method

1. Find the constant solutions first. Every root of $h(y) = 0$ gives a solution $y = \text{constant}$. Write these down *before* dividing by $h(y)$.
2. For $h(y) \ne 0$, separate the variables and integrate both sides (formula below).
3. Solve for $y$ if you can (an explicit solution). Otherwise leave the answer implicit.
4. Check whether each constant solution from step 1 is in the family for some value of $c$. If no value of $c$ gives it, it is a **singular solution**. Say so.
5. If there is an initial condition, find $c$. Then state the **interval of definition**: the largest interval containing $x_0$ on which the solution is defined.

$$
\int \frac{dy}{h(y)} = \int g(x)\,dx + c
$$

## Existence and uniqueness (Theorem 1.2.1, p. 16)

For the initial-value problem $\frac{dy}{dx} = f(x, y)$, $y(x_0) = y_0$: if $f$ and $\partial f/\partial y$ are continuous on a rectangle around $(x_0, y_0)$, then exactly one solution passes through that point, on some interval around $x_0$.

$$
\begin{gathered}
f\ \text{and}\ \frac{\partial f}{\partial y}\ \text{continuous near}\ (x_0, y_0) \\[10pt]
\Longrightarrow\ \text{exactly one solution through}\ (x_0, y_0)
\end{gathered}
$$

To answer "is the solution unique?", compute $\partial f/\partial y$, check that $f$ and $\partial f/\partial y$ are both continuous at the point, and quote the theorem. If one of them is not continuous, the theorem gives no answer. It does *not* prove there are two solutions. To show non-uniqueness, find two solutions through the point.

## Worked example (2020 Q2.1 and 2022 Q1.1, 10 marks)

Solve the equation below. Give an interval of validity for (a) $y(0) = 0$ and (b) $y(\pi) = \pi$.

$$
\frac{dy}{dx} = (y - \pi)\sec^2 x
$$

Constant solution first: $y - \pi = 0$ gives $y = \pi$. For $y \ne \pi$, separate and integrate:

$$
\begin{aligned}
\int \frac{dy}{y - \pi} &= \int \sec^2 x\,dx \\[10pt]
\ln|y - \pi| &= \tan x + c \\[10pt]
y &= \pi + Ce^{\tan x}, \qquad C = \pm e^{c}
\end{aligned}
$$

Putting $C = 0$ gives back $y = \pi$, so this one family contains every solution.

(a) With $y(0) = 0$: $0 = \pi + Ce^{0}$, so $C = -\pi$ and

$$
y = \pi\left(1 - e^{\tan x}\right)
$$

$\tan x$ is undefined at $x = \pm\pi/2$, so the largest interval containing $x = 0$ is $(-\pi/2, \pi/2)$.

(b) With $y(\pi) = \pi$: since $\tan \pi = 0$, we get $\pi = \pi + C$, so $C = 0$ and $y = \pi$. A constant function is defined everywhere, so the interval is $(-\infty, \infty)$.

## Example: a singular solution and non-uniqueness

Take $\frac{dy}{dx} = x\sqrt{y}$. Separating gives

$$
\begin{aligned}
y^{-1/2}\,dy &= x\,dx \\[10pt]
2\sqrt{y} &= \frac{x^2}{2} + c_1 \\[10pt]
y &= \left(\frac{x^2}{4} + c\right)^2
\end{aligned}
$$

But $y = 0$ also solves the equation, and no value of $c$ gives $y = 0$ for every $x$. So $y = 0$ is a singular solution. Uniqueness also fails at $(0, 0)$: $\partial f/\partial y = x/(2\sqrt{y})$ is not continuous at $y = 0$, and both $y = 0$ and $y = x^4/16$ ($c = 0$) pass through $(0, 0)$.

## Traps

- Dividing by $h(y)$ without first writing down the constant solutions. The 2022 memo gives a mark for stating $y = \pi$.
- Dropping the absolute value in $\ln|y - \pi|$. Keep it, then write $C = \pm e^{c}$.
- Giving an interval that does not contain $x_0$, or one that runs through a point where the solution is undefined.

## Try it (2023 Q1.1 and Jan 2024 Q2.1, 5 marks)

Solve on $x \in (0, \infty)$:

$$
\frac{dy}{dx} + \ln x = y\ln x
$$

~~~answer
Rewrite it as $\frac{dy}{dx} = (y - 1)\ln x$, so $y = 1$ is a constant solution. For $y \ne 1$, the integral of $\ln x$ is on the information sheet (number 31):

$$
\begin{aligned}
\ln|y - 1| &= x\ln x - x + c \\[10pt]
y &= 1 + C\,x^{x}e^{-x}
\end{aligned}
$$

$C = 0$ gives back $y = 1$.
~~~

When you have worked through these notes, take the Week 1 Part 1 quiz.
`

const day2 = String.raw`**Video resources**

- [Linear First-Order Differential Equations](https://www.youtube.com/watch?v=rO31HNxBedg) (Professor Dave Explains)
- [First Order Linear Differential Equations](https://www.youtube.com/watch?v=gd1FYn86P0c) (The Organic Chemistry Tutor)

These notes go with Part 2 of Week 1 (Zill & Wright 2.3).

An equation is **linear** when $y$ and $y'$ appear only to the first power and are never multiplied together:

$$
a_1(x)\,\frac{dy}{dx} + a_0(x)\,y = g(x)
$$

## Method

1. Divide by $a_1(x)$ to get standard form (below). Read off $P(x)$, including its sign.
2. Work out the integrating factor $\mu(x)$. No constant of integration is needed here.
3. Multiply the equation by $\mu(x)$. The left side becomes the derivative of $\mu(x)\,y$.
4. Integrate both sides, add $+\,c$, and only then divide by $\mu(x)$.
5. Give the interval of definition: an interval on which $P(x)$ and $f(x)$ are both continuous.

The first two formulas are on the information sheet:

$$
\begin{gathered}
\frac{dy}{dx} + P(x)\,y = f(x) \\[10pt]
\mu(x) = e^{\int P(x)\,dx} \\[10pt]
\frac{d}{dx}\big[\mu(x)\,y\big] = \mu(x)\,f(x)
\end{gathered}
$$

## Worked example 1 (2020 Q3.1, 2021 Q2.1 and Oct 2024 Q3.1, 5–7 marks)

Solve:

$$
\frac{dy}{dx} + 2xy = 2e^{-x^2}
$$

The equation is already in standard form, with $P(x) = 2x$:

$$
\mu(x) = e^{\int 2x\,dx} = e^{x^2}
$$

$$
\begin{aligned}
\frac{d}{dx}\left[e^{x^2}y\right] &= e^{x^2}\cdot 2e^{-x^2} = 2 \\[10pt]
e^{x^2}y &= 2x + c \\[10pt]
y &= (2x + c)\,e^{-x^2}
\end{aligned}
$$

$P(x)$ and $f(x)$ are continuous for all $x$, so the solution holds on $(-\infty, \infty)$.

## Worked example 2: why standard form matters

Solve, for $x > 0$:

$$
x\,\frac{dy}{dx} - 4y = x^6e^x
$$

Divide by $x$ first: $\frac{dy}{dx} - \frac{4}{x}y = x^5e^x$, so $P(x) = -\frac{4}{x}$ and $f(x) = x^5e^x$.

$$
\mu(x) = e^{-\int \frac{4}{x}\,dx} = e^{-4\ln x} = x^{-4}
$$

$$
\begin{aligned}
\frac{d}{dx}\left[x^{-4}y\right] &= x^{-4}\cdot x^5e^x = xe^x \\[10pt]
x^{-4}y &= xe^x - e^x + c \\[10pt]
y &= x^5e^x - x^4e^x + cx^4
\end{aligned}
$$

The integral of $xe^x$ comes from integration by parts. $P(x) = -\frac{4}{x}$ is not continuous at $x = 0$, so the interval is $(0, \infty)$.

## Traps

- Taking $P(x)$ before dividing by the coefficient of $\frac{dy}{dx}$. In example 2, $P(x) = -4$ would be wrong.
- Losing the sign of $P(x)$. For $\frac{dy}{dx} - 5y$, $P(x) = -5$, so $\mu = e^{-5x}$.
- Simplifying the integrating factor wrongly. $e^{-4\ln x}$ is $x^{-4}$, not $-x^4$.
- Adding $+\,c$ after dividing by $\mu$. The constant must be divided by $\mu$ too, which is why example 1 has $(2x + c)$ in brackets.

## Try it

Solve, for $x > 0$:

$$
x\,\frac{dy}{dx} + 2y = 3x
$$

~~~answer
Standard form is $\frac{dy}{dx} + \frac{2}{x}y = 3$, so $\mu = x^2$.

$$
\begin{aligned}
\frac{d}{dx}\left[x^2y\right] &= 3x^2 \\[10pt]
x^2y &= x^3 + c \\[10pt]
y &= x + \frac{c}{x^2}, \qquad x \in (0, \infty)
\end{aligned}
$$
~~~

When you have worked through these notes, take the Week 1 Part 2 quiz.
`

const day3 = String.raw`These notes go with Part 3 of Week 1 (Zill & Wright 2.4).

An equation written as $M\,dx + N\,dy = 0$ is **exact** when the two cross-derivatives match. The test and the method are on the information sheet:

$$
\begin{gathered}
M\,dx + N\,dy = 0\ \text{is exact when} \\[10pt]
\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}
\end{gathered}
$$

## Method

1. Write down $M$ and $N$, keeping every sign. If the equation reads $(\ldots)\,dx - (\ldots)\,dy = 0$, then $N$ is *minus* the second bracket.
2. Show the test: work out $\partial M/\partial y$ and $\partial N/\partial x$ and state that they are equal. This earns marks on its own.
3. Integrate $M$ with respect to $x$, treating $y$ as a constant. Add $g(y)$ in place of a constant.
4. Differentiate that result with respect to $y$ and set it equal to $N$. Solve for $g'(y)$, then integrate to get $g(y)$.
5. Write the answer as $f(x, y) = c$.

$$
\begin{gathered}
f(x,y) = \int M(x,y)\,dx + g(y) \\[10pt]
\frac{\partial f}{\partial y} = N(x,y)\ \text{gives}\ g'(y)
\end{gathered}
$$

## Worked example 1 (2020 Q2.2, 2022 Q1.2 and Jan 2025 Q3.2, 7 marks)

Show that the equation below is exact, and find a solution in the form $f(x, y) = c$.

$$
(2xy - \sec^2 x)\,dx + (x^2 + 2y)\,dy = 0
$$

Here $M = 2xy - \sec^2 x$ and $N = x^2 + 2y$.

$$
\frac{\partial M}{\partial y} = 2x = \frac{\partial N}{\partial x}
$$

So the equation is exact.

$$
\begin{aligned}
f(x,y) &= \int \left(2xy - \sec^2 x\right)dx \\[10pt]
&= x^2y - \tan x + g(y)
\end{aligned}
$$

$$
\begin{aligned}
\frac{\partial f}{\partial y} = x^2 + g'(y) &= x^2 + 2y \\[10pt]
g'(y) &= 2y \\[10pt]
g(y) &= y^2
\end{aligned}
$$

The solution is:

$$
x^2y - \tan x + y^2 = c
$$

Check: $g'(y)$ must contain $y$ only. If an $x$ is left over, the equation is not exact or there is an algebra slip.

## Worked example 2: the sign trap (2023 Q1.2 and Jan 2024 Q2.2, 8 marks)

$$
(x + y)^2\,dx - (1 - 2xy - x^2)\,dy = 0
$$

Because of the minus sign in front of the second bracket, $N$ is not $1 - 2xy - x^2$. Take the minus inside first:

$$
\begin{aligned}
M &= (x + y)^2 = x^2 + 2xy + y^2 \\[10pt]
N &= -(1 - 2xy - x^2) = 2xy + x^2 - 1
\end{aligned}
$$

$$
\frac{\partial M}{\partial y} = 2x + 2y = \frac{\partial N}{\partial x} \quad\Longrightarrow\quad \text{exact}
$$

$$
\begin{aligned}
f(x,y) &= \int \left(x^2 + 2xy + y^2\right)dx \\[10pt]
&= \frac{x^3}{3} + x^2y + xy^2 + g(y)
\end{aligned}
$$

$$
\begin{aligned}
\frac{\partial f}{\partial y} = x^2 + 2xy + g'(y) &= 2xy + x^2 - 1 \\[10pt]
g'(y) &= -1 \\[10pt]
g(y) &= -y
\end{aligned}
$$

$$
\frac{x^3}{3} + x^2y + xy^2 - y = c
$$

## Traps

- Getting the sign of $N$ wrong when the equation has $-(\ldots)\,dy$.
- Writing $+\,c$ instead of $+\,g(y)$ after integrating $M$ with respect to $x$.
- Carrying on when $g'(y)$ still contains $x$. Go back and find the slip.
- Giving $f(x, y)$ without "$= c$". The solution is the equation $f(x, y) = c$, not $f$ itself.

## Try it (2021 Q2.2 and Oct 2024 Q3.2, 8 marks)

$$
(12x + 5y - 9)\,dx + (5x + 2y - 4)\,dy = 0
$$

~~~answer
$\partial M/\partial y = 5 = \partial N/\partial x$, so the equation is exact. The solution is:

$$
6x^2 + 5xy - 9x + y^2 - 4y = c
$$
~~~

When you have worked through these notes, take the Week 1 Part 3 quiz.
`

const day4 = String.raw`These notes go with Part 4 of Week 1 (Zill & Wright 2.5).

A **Bernoulli equation** looks linear except for a power of $y$ on the right. The substitution $u = y^{1-n}$ turns it into a linear equation in $u$. Both are on the information sheet:

$$
\frac{dy}{dx} + P(x)\,y = f(x)\,y^n, \qquad u = y^{1-n}
$$

## Method

1. Divide by the coefficient of $\frac{dy}{dx}$ to get the standard form above. Read off $P(x)$, $f(x)$ and $n$.
2. State that $y = 0$ is a solution (for $n > 0$). The substitution loses it, and the memo gives a mark for saying so.
3. For $y \ne 0$, set $u = y^{1-n}$. Write $y$ in terms of $u$ and find $\frac{dy}{dx}$ with the chain rule.
4. Substitute into the equation, then multiply through to clear the powers of $u$. The result is linear in $u$.
5. Solve the linear equation by the Part 2 method, then substitute back to get $y$.
6. Give the full answer: the family from step 5 *and* $y = 0$.

The linear equation always comes out in this form. Use it to check your answer, but show the chain-rule working when the question says "show that".

$$
\frac{du}{dx} + (1 - n)\,P(x)\,u = (1 - n)\,f(x)
$$

## Worked example (2023 Q1.3 and Jan 2024 Q2.3, 12 marks)

For $x \in (0, \infty)$:

$$
x\,\frac{dy}{dx} - (1 + x)\,y = xy^2
$$

(a) Show that a substitution gives $\frac{du}{dx} + \left(\frac{1}{x} + 1\right)u = -1$, and list any solutions it excludes. (b) Solve for $u$, then find all solutions $y(x)$.

*(a)* Divide by $x$ to get standard form, with $n = 2$:

$$
\frac{dy}{dx} - \left(1 + \frac{1}{x}\right)y = y^2
$$

$y = 0$ is a solution. For $y \ne 0$, let $u = y^{-1}$, so $y = u^{-1}$ and

$$
\frac{dy}{dx} = -u^{-2}\,\frac{du}{dx}
$$

Substitute, then multiply every term by $-u^2$:

$$
\begin{aligned}
-u^{-2}\frac{du}{dx} - \left(1 + \frac{1}{x}\right)u^{-1} &= u^{-2} \\[10pt]
\frac{du}{dx} + \left(\frac{1}{x} + 1\right)u &= -1
\end{aligned}
$$

The excluded solution is $y = 0$.

*(b)* The integrating factor, for $x > 0$, is:

$$
\mu(x) = e^{\int \left(\frac{1}{x} + 1\right)dx} = e^{\ln x + x} = xe^x
$$

$$
\begin{aligned}
\frac{d}{dx}\left[xe^xu\right] &= -xe^x \\[10pt]
xe^xu &= -xe^x + e^x + c \\[10pt]
u &= \frac{1 - x + ce^{-x}}{x}
\end{aligned}
$$

Since $y = 1/u$, the solutions are:

$$
y = \frac{x}{1 - x + ce^{-x}} \qquad\text{and}\qquad y = 0
$$

## Traps

- Leaving out $y = 0$. It is a solution of the original equation that the family does not include.
- Getting the chain rule wrong. Write $y$ in terms of $u$ before differentiating: for $n = 2$, $y = 1/u$, and for $n = 3$, $y = 1/\sqrt{u}$.
- Forgetting to divide by the coefficient of $\frac{dy}{dx}$ first. That changes $P(x)$ and $f(x)$, but not $n$.
- Stopping at $u$. The question wants $y$.

## Try it 1 (2020 Q3.2, 2022 Q1.3 and Jan 2025 Q3.3, 7–11 marks)

Show that a substitution gives $\frac{du}{dx} + 10u = 5x$, list any excluded solutions, then find all solutions.

$$
\frac{dy}{dx} - 5y = -\frac{5}{2}\,xy^3
$$

~~~answer
Here $n = 3$, so $u = y^{-2}$, and $y = 0$ is excluded. With integrating factor $e^{10x}$:

$$
\begin{aligned}
e^{10x}u &= \int 5xe^{10x}\,dx \\[10pt]
&= \frac{x}{2}e^{10x} - \frac{1}{20}e^{10x} + c \\[10pt]
u &= \frac{x}{2} - \frac{1}{20} + ce^{-10x}
\end{aligned}
$$

$$
\begin{gathered}
y^2 = \frac{20}{10x - 1 + Ce^{-10x}} \quad (C = 20c) \\[10pt]
\text{and}\quad y = 0
\end{gathered}
$$
~~~

## Try it 2: rewriting first (2021 Q2.3 and Oct 2024 Q3.3, 10 marks)

Rewrite as a Bernoulli equation and find a general solution on $(0, \infty)$.

$$
x^2y - x^3\,\frac{dy}{dx} = y^4\cos x
$$

~~~answer
Divide by $-x^3$ and rearrange. This gives $n = 4$, $P(x) = -\frac{1}{x}$ and $f(x) = -\frac{\cos x}{x^3}$:

$$
\frac{dy}{dx} - \frac{1}{x}\,y = -\frac{\cos x}{x^3}\,y^4
$$

With $u = y^{-3}$ the equation becomes linear, with integrating factor $x^3$:

$$
\begin{aligned}
\frac{du}{dx} + \frac{3}{x}\,u &= \frac{3\cos x}{x^3} \\[10pt]
\frac{d}{dx}\left[x^3u\right] &= 3\cos x \\[10pt]
x^3u &= 3\sin x + c
\end{aligned}
$$

$$
y^3 = \frac{x^3}{3\sin x + c} \qquad\text{and}\qquad y = 0
$$
~~~

When you have worked through these notes, take the Week 1 Part 4 quiz.
`

const day5 = String.raw`These notes go with Part 5 of Week 1 (Zill & Wright 3.1).

Every paper has a modelling question worth 10–16 marks. The steps are always the same: build the differential equation from the words, solve it by the Part 1 or Part 2 method, then answer the question actually asked (a time, a value or a maximum).

## Exponential growth and decay

"The rate of change is proportional to the amount present" means:

$$
\begin{gathered}
\frac{dP}{dt} = kP, \quad P(0) = P_0 \\[10pt]
\Longrightarrow\quad P(t) = P_0e^{kt}
\end{gathered}
$$

$k > 0$ is growth and $k < 0$ is decay. The second piece of data in the question gives $k$. Setting $P(D) = 2P_0$ gives the doubling time $D$, and setting $P = \frac{1}{2}P_0$ gives the half-life:

$$
\begin{aligned}
D &= \frac{\ln 2}{k} \quad (k > 0) \\[10pt]
T_{1/2} &= \frac{\ln 2}{|k|} \quad (k < 0)
\end{aligned}
$$

## Worked example (2020 Q5 and 2021 Q3, 10 marks; also Zill & Wright 3.1, Example 1)

A culture starts with $N_0$ bacteria. After 1 hour there are $\frac{3}{2}N_0$. The growth rate is proportional to the number present. How long until the number has tripled?

The model is $\frac{dN}{dt} = kN$ with $N(0) = N_0$, so $N = N_0e^{kt}$. Use the data at $t = 1$ to find $k$:

$$
\tfrac{3}{2}N_0 = N_0e^{k} \quad\Longrightarrow\quad k = \ln\tfrac{3}{2} \approx 0.4055
$$

Then solve for the time when $N = 3N_0$:

$$
\begin{aligned}
3N_0 &= N_0e^{kt} \\[10pt]
t &= \frac{\ln 3}{\ln(3/2)} \approx \frac{1.0986}{0.4055} \approx 2.71\ \text{hours}
\end{aligned}
$$

$N_0$ cancels, so the answer does not depend on how many bacteria there were at the start.

## Linear models: rate in minus rate out

For an amount $A(t)$ in a tank, buffer or account:

$$
\begin{gathered}
\frac{dA}{dt} = (\text{rate in}) - (\text{rate out}) \\[10pt]
\text{rate} = \text{concentration} \times \text{flow rate}
\end{gathered}
$$

The concentration flowing out is $A(t)/V(t)$, the current amount divided by the current volume. The equation is linear, so solve it with an integrating factor.

## Worked example: a mixing tank (like the Mixtures problems, p. 87)

A tank holds 300 L of brine with 50 g of salt dissolved in it. Brine containing 2 g of salt per litre flows in at 3 L/min. The well-stirred mixture flows out at 3 L/min. Find the amount of salt $A(t)$.

Each rate is a concentration in g/L times a flow rate in L/min:

$$
\begin{aligned}
\text{Rate in} &= 2 \times 3 = 6\ \text{g/min} \\[10pt]
\text{Rate out} &= \frac{A}{300} \times 3 = \frac{A}{100}\ \text{g/min}
\end{aligned}
$$

$$
\begin{aligned}
\frac{dA}{dt} &= 6 - \frac{A}{100}, \qquad A(0) = 50 \\[10pt]
\frac{d}{dt}\left[e^{t/100}A\right] &= 6e^{t/100} \\[10pt]
e^{t/100}A &= 600e^{t/100} + c \\[10pt]
A(t) &= 600 - 550e^{-t/100}
\end{aligned}
$$

$A(0) = 50$ gives $c = -550$. As $t \to \infty$, $A \to 600$ g, which is 2 g/L × 300 L. That makes sense: the tank ends up at the inflow concentration. The Jan/Feb 2026 CD-buffer question (saved for the Week 4 mocks) has this same rate-in-minus-rate-out shape.

## Traps

- Using the inflow concentration for the outflow. The outflow concentration is $A/V$.
- If the inflow and outflow rates differ, the volume changes: $V(t) = V_0 + (\text{rate in} - \text{rate out})\,t$.
- Rounding $k$ too early. Keep $\ln(3/2)$ exact until the last line.
- Stopping before the question is answered. Give the final time or amount, with units.

## Try it

A population doubles in 5 years. Assuming exponential growth, how long does it take to triple?

~~~answer
$$
\begin{aligned}
k &= \frac{\ln 2}{5} \\[10pt]
t &= \frac{\ln 3}{k} = \frac{5\ln 3}{\ln 2} \approx 7.92\ \text{years}
\end{aligned}
$$
~~~

When you have worked through these notes, take the Week 1 Part 5 quiz.
`

const day6 = String.raw`These notes go with Part 6 of Week 1 (Zill & Wright 3.1–3.2).

The seasonal-growth question has been worth 13–16 marks in five papers. It is separable. Most of the marks are in the last step: arguing what the maximum is for every possible sign of $k$.

## Seasonal growth (2021 Q1, 2022 Q4, 2023 Q6 and Jan 2025 Q1)

"The growth rate is proportional to a fraction $\cos^2(\pi t)\,P$ of the population" means:

$$
\frac{dP}{dt} = k\cos^2(\pi t)\,P, \qquad P(0) = P_0 > 0
$$

Separate the variables. The paper gives the integral of $\cos^2(kt)$, so use it with $k = \pi$. Since $P > 0$, $\ln|P| = \ln P$.

$$
\begin{aligned}
\int \frac{dP}{P} &= k\int \cos^2(\pi t)\,dt \\[10pt]
\ln P &= k\left(\frac{t}{2} + \frac{\sin 2\pi t}{4\pi}\right) + c
\end{aligned}
$$

Putting in $P(0) = P_0$ gives:

$$
P(t) = P_0\exp\!\left[k\left(\frac{t}{2} + \frac{\sin 2\pi t}{4\pi}\right)\right]
$$

## Finding the maximum

Call the bracket $g(t)$. Then $g(0) = 0$ and $g(t) \to \infty$ as $t \to \infty$. Its derivative is never negative, so $g$ never decreases:

$$
\begin{gathered}
g(t) = \frac{t}{2} + \frac{\sin 2\pi t}{4\pi} \\[10pt]
g'(t) = \frac{1}{2} + \frac{\cos 2\pi t}{2} = \cos^2(\pi t) \ge 0
\end{gathered}
$$

The answer depends on the sign of $k$. Give all three cases:

- If $k > 0$, $P$ grows without bound, so it has no maximum.
- If $k = 0$, $P$ stays at $P_0$, so the maximum is $P_0$.
- If $k < 0$, $P$ decreases towards $0$, so the maximum is $P_0$, at $t = 0$.

## Try it: a variant (Jan 2024 Q3, 15 marks)

The growth rate is proportional to $\cos(2\pi t)\,P$, with $P(0) = P_0$. After 3 months ($t = \frac{1}{4}$ year) the population is 110% of $P_0$. What is the maximum of $P(t)$, and when is it reached?

~~~answer
$$
\begin{aligned}
\frac{dP}{dt} &= k\cos(2\pi t)\,P \\[10pt]
P(t) &= P_0\exp\!\left[\frac{k\sin 2\pi t}{2\pi}\right]
\end{aligned}
$$

At $t = \frac{1}{4}$, $\sin\frac{\pi}{2} = 1$, so $e^{k/(2\pi)} = 1.1$, which gives $k = 2\pi\ln 1.1$. Then:

$$
P(t) = P_0\,(1.1)^{\sin 2\pi t}
$$

The maximum is $1.1P_0$. It is reached whenever $\sin 2\pi t = 1$, that is at $t = \frac{1}{4}, \frac{5}{4}, \frac{9}{4}, \ldots$ years: three months into every year.
~~~

## Doomsday growth (Oct 2024 Q1, 12 marks; Zill & Wright 3.2, problem 21)

"The growth rate is proportional to the square of the population" means $\frac{dP}{dt} = kP^2$. This is separable:

$$
\begin{aligned}
\int P^{-2}\,dP &= \int k\,dt \\[10pt]
-\frac{1}{P} &= kt - \frac{1}{P_0} \\[10pt]
P(t) &= \frac{P_0}{1 - kP_0t}
\end{aligned}
$$

The population becomes infinite when the denominator reaches $0$. That time is the doomsday $T$:

$$
T = \frac{1}{kP_0}
$$

Example: if $P(0) = 10$ and $P(2) = 20$, then $20 = \frac{10}{1 - 20k}$. This gives $k = \frac{1}{40}$, so $T = \frac{1}{kP_0} = 4$. Check: $P(2) = \frac{10}{1 - 1/2} = 20$.

Watch out: Oct 2024 Q1 gives more data than it needs, and the data disagree. With $k = \frac{1}{30000}$ and $P_0 = 1000$, $T = 30$ seconds. With "doubles after 1 second", $T = 2$ seconds. If this happens in an exam, point out the conflict in one line and say which value you are using.

## Traps

- Giving only the $k > 0$ case for the maximum. The 2022 memo gives marks for each of $k < 0$, $k = 0$ and $k > 0$.
- Writing the model as $\frac{dP}{dt} = \cos^2(\pi t)\,P$ with no $k$. The proportionality constant is needed.
- For doomsday, forgetting that the solution only holds for $t < T$.

When you have worked through these notes, take the Week 1 Part 6 quiz.
`

const note = (day: number, title: string, content: string): Note => {
  const time = `2026-12-06T07:${String(day * 5).padStart(2, "0")}:00Z`
  return { id: `apm2611-week1-day${day}-notes`, courseId: "10", title, content, createdAt: time, updatedAt: time }
}

export const apm2611Week1Notes: Note[] = [
  note(1, "Week 1 Part 1: Separable Equations", day1),
  note(2, "Week 1 Part 2: Linear Equations", day2),
  note(3, "Week 1 Part 3: Exact Equations", day3),
  note(4, "Week 1 Part 4: Bernoulli Equations", day4),
  note(5, "Week 1 Part 5: Growth, Decay and Mixing", day5),
  note(6, "Week 1 Part 6: Seasonal Growth and Doomsday", day6),
]
