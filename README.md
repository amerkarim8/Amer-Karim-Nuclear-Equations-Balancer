# Amer Karim — Nuclear Equations Balancer

The nuclear-equations part of the modern-physics chapter as a working page: alpha, beta-minus, beta-plus and
gamma emission worked out nuclide by nuclide with the equation written out, a chain of decays, the missing
nuclide of an equation solved from the two conservation laws, and a check that mass number and charge balance
on both sides.

Live page: <https://amerkarim8.github.io/Amer-Karim-Nuclear-Equations-Balancer/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **One decay at a time**: alpha takes two protons and four nucleons (Z − 2, A − 4), beta-minus turns a neutron
  into a proton (Z + 1, A unchanged), beta-plus the other way (Z − 1), and gamma changes neither. The daughter
  is named from its atomic number and the whole equation is written out.
- **A chain**: the same decay repeated on its own product, step by step, so ²³⁸U → ²³⁴Th → ²³⁰Ra → ²²⁶Rn is
  three lines and not an exercise in bookkeeping.
- **The missing nuclide** of an equation, from Z_left − Z_right and A_left − A_right, with the element named.
  A zero for both means a photon.
- **A balance check** that reports the mass-number and charge differences rather than a yes or no.
- **A beta particle is allowed on a side**: its charge is −1, which is why the balance check accepts a charge of
  −1 on one term and the equation ¹⁴C → ¹⁴N + β⁻ comes out balanced.
- Refusals: a decay that would leave an impossible nucleus (alpha from a proton), a decay type that is not in
  the table, a fractional or negative atomic number, a mass number below the atomic number, a charge below −1,
  an empty side, a chain of zero steps, and a missing nuclide that would come out negative.

## Worked cases

- ²³⁸U alpha decays to ²³⁴Th with a ⁴He particle.
- ¹⁴C beta-minus decays to ¹⁴N, and ²²Na beta-plus decays to ²²Ne.
- ²²⁶Ra → ²²²Rn + ? gives Z = 2, A = 4, which is ⁴He.

## What it does not do

No decay rates or half-lives (that is a different tool), no excited states and no gamma energies, no fission
products, and the element table covers the common elements plus the natural decay chains rather than all 118.
An atomic number outside the table is refused with a clear message instead of a wrong symbol.

## Why the numbers can be trusted

`lib.js` holds the table and the maths, and is loaded by both the page and the suite. The suite checks the alpha
decays of uranium and radium, beta-minus on carbon-14, beta-plus on sodium-22, gamma leaving the nuclide alone,
a three-step chain with all three daughters, a balanced equation, an unbalanced one with its difference, a beta
particle counted on the right side, the missing nuclide of three equations including the photon case, every
refusal, and that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the table and the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, equations isolated left to right.
- `test/nuclear.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.