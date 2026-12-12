import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const N = require("../lib.js");

test("alpha emission takes two protons and four nucleons", () => {
  const r = N.decay({ z: 92, a: 238 }, "alpha");
  assert.deepEqual(r.daughter, { z: 90, a: 234 });
  assert.equal(r.particle.symbol, "α");
  assert.match(r.equation, /234/);
  assert.match(r.daughterLabel, /Th/);
  const radium = N.decay({ z: 88, a: 226 }, "alpha");
  assert.deepEqual(radium.daughter, { z: 86, a: 222 });
});

test("beta minus turns a neutron into a proton", () => {
  const carbon = N.decay({ z: 6, a: 14 }, "betaMinus");
  assert.deepEqual(carbon.daughter, { z: 7, a: 14 });
  assert.match(carbon.daughterLabel, /N/);
  assert.equal(carbon.particle.z, -1);
  assert.equal(carbon.particle.a, 0);
});

test("beta plus and gamma", () => {
  const sodium = N.decay({ z: 11, a: 22 }, "betaPlus");
  assert.deepEqual(sodium.daughter, { z: 10, a: 22 });
  assert.match(sodium.daughterLabel, /Ne/);
  const gamma = N.decay({ z: 27, a: 60 }, "gamma");
  assert.deepEqual(gamma.daughter, { z: 27, a: 60 });
});

test("a chain of three alpha emissions", () => {
  const steps = N.chain({ z: 92, a: 238 }, "alpha", 3);
  assert.equal(steps.length, 3);
  assert.deepEqual(steps[0].daughter, { z: 90, a: 234 });
  assert.deepEqual(steps[1].daughter, { z: 88, a: 230 });
  assert.deepEqual(steps[2].daughter, { z: 86, a: 226 });
});

test("mass number and charge balance on both sides", () => {
  const ok = N.balance([{ z: 92, a: 238 }], [{ z: 90, a: 234 }, { z: 2, a: 4 }]);
  assert.equal(ok.massBalanced, true);
  assert.equal(ok.chargeBalanced, true);
  assert.equal(ok.massDifference, 0);
  const bad = N.balance([{ z: 92, a: 238 }], [{ z: 90, a: 234 }]);
  assert.equal(bad.massBalanced, false);
  assert.equal(bad.massDifference, -4);
  const beta = N.balance([{ z: 6, a: 14 }], [{ z: 7, a: 14 }, { z: -1, a: 0 }]);
  assert.equal(beta.chargeBalanced, true);
});

test("the missing nuclide of an equation", () => {
  const m = N.missing([{ z: 92, a: 238 }], [{ z: 90, a: 234 }]);
  assert.deepEqual({ z: m.z, a: m.a }, { z: 2, a: 4 });
  assert.match(m.label, /He/);
  const radon = N.missing([{ z: 88, a: 226 }], [{ z: 86, a: 222 }]);
  assert.deepEqual({ z: radon.z, a: radon.a }, { z: 2, a: 4 });
  assert.match(radon.label, /He/);
  const photon = N.missing([{ z: 27, a: 60 }], [{ z: 27, a: 60 }]);
  assert.deepEqual({ z: photon.z, a: photon.a }, { z: 0, a: 0 });
  assert.match(photon.label, /فوتون/);
});

test("what it refuses", () => {
  assert.throws(() => N.decay({ z: 1, a: 1 }, "alpha"), /مش ممكن/);
  assert.throws(() => N.decay({ z: 6, a: 14 }, "omega"), /مش معروف/);
  assert.throws(() => N.decay({ z: 6.5, a: 14 }, "betaMinus"), /لازم تكون صحيحة/);
  assert.throws(() => N.decay({ z: 6, a: 5 }, "gamma"), /أكبر من أو يساوي/);
  assert.throws(() => N.decay({ z: -2, a: 14 }, "gamma"), /أقل من -1/);
  assert.throws(() => N.decay({ z: -1, a: 14 }, "gamma"), /مش ممكن/);
  assert.throws(() => N.balance([], [{ z: 1, a: 1 }]), /نواة واحدة على الأقل/);
  assert.throws(() => N.missing([{ z: 1, a: 1 }], [{ z: 2, a: 4 }]), /عدد سالب/);
  assert.throws(() => N.chain({ z: 92, a: 238 }, "alpha", 0), /رقم صحيح موجب/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, String: String, Array: Array, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.NuclearEquations.decay, "function");
  const r = box.NuclearEquations.decay({ z: 92, a: 238 }, "alpha");
  assert.equal(r.daughter.z, 90);
  assert.equal(r.daughter.a, 234);
});