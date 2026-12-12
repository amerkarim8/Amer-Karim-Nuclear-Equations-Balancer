// Amer Karim Nuclear Equations Balancer - alpha, beta-minus, beta-plus and gamma emission worked out
// nuclide by nuclide, the missing nuclide of an equation solved from the conservation laws, and a check
// that mass number and charge balance on both sides (no DOM)
(function (root) {
  'use strict';

  var ELEMENTS = {
    '-1': 'e', 0: 'n', 1: 'H', 2: 'He', 3: 'Li', 4: 'Be', 5: 'B', 6: 'C', 7: 'N', 8: 'O', 9: 'F', 10: 'Ne',
    11: 'Na', 12: 'Mg', 13: 'Al', 14: 'Si', 15: 'P', 16: 'S', 17: 'Cl', 18: 'Ar', 19: 'K', 20: 'Ca',
    26: 'Fe', 27: 'Co', 28: 'Ni', 29: 'Cu', 30: 'Zn', 36: 'Kr', 47: 'Ag', 53: 'I', 54: 'Xe',
    55: 'Cs', 56: 'Ba', 82: 'Pb', 83: 'Bi', 84: 'Po', 86: 'Rn', 88: 'Ra', 90: 'Th', 91: 'Pa', 92: 'U'
  };

  var PARTICLES = {
    alpha: { symbol: 'α', z: 2, a: 4, ar: 'جسيم ألفا (نواة هيليوم)' },
    betaMinus: { symbol: 'β⁻', z: -1, a: 0, ar: 'جسيم بيتا سالب (إلكترون)' },
    betaPlus: { symbol: 'β⁺', z: 1, a: 0, ar: 'جسيم بيتا موجب (بوزيترون)' },
    gamma: { symbol: 'γ', z: 0, a: 0, ar: 'أشعة جاما' },
    proton: { symbol: 'p', z: 1, a: 1, ar: 'بروتون' },
    neutron: { symbol: 'n', z: 0, a: 1, ar: 'نيوترون' }
  };

  function checkNuclide(n, name) {
    if (!n || typeof n !== 'object') throw new Error((name || 'النواة') + ' لازم تكون {z, a}');
    var z = Number(n.z), a = Number(n.a);
    if (!isFinite(z) || !isFinite(a)) throw new Error((name || 'النواة') + ': العدد الذري والكتلي لازم يكونوا أرقام');
    if (Math.floor(z) !== z || Math.floor(a) !== a) throw new Error((name || 'النواة') + ': الأعداد لازم تكون صحيحة');
    // a side of an equation can carry a beta particle, whose charge is -1, so the charge may go to -1
    if (z < -1) throw new Error('الشحنة مش ممكن تكون أقل من -1 في معادلة نووية');
    if (a < 0) throw new Error('العدد الكتلي مش ممكن يكون سالب');
    if (z >= 0 && a < z) throw new Error('العدد الكتلي لازم يكون أكبر من أو يساوي العدد الذري');
    return { z: z, a: a };
  }

  function symbolOf(n) {
    var name = ELEMENTS[n.z];
    if (!name) throw new Error('مفيش رمز لعنصر عدده الذري ' + n.z + ' في الجدول');
    return name;
  }

  function label(n) {
    var c = checkNuclide(n);
    return c.a + symbolOf(c) + ' (Z=' + c.z + ', A=' + c.a + ')';
  }

  function decay(parent, kind) {
    var c = checkNuclide(parent, 'النواة الأم');
    var particle = PARTICLES[kind];
    if (!particle) throw new Error('نوع التحلل "' + kind + '" مش معروف');
    var daughter = { z: c.z - particle.z, a: c.a - particle.a };
    if (daughter.z < 0 || daughter.a < daughter.z) throw new Error('التحلل ده مش ممكن: النواة الناتجة مستحيلة');
    return {
      parent: c,
      daughter: daughter,
      particle: particle,
      daughterLabel: label(daughter),
      equation: label(c) + ' → ' + label(daughter) + ' + ' + particle.symbol
    };
  }

  function chain(parent, kind, steps) {
    var n = Number(steps);
    if (!isFinite(n) || Math.floor(n) !== n || n < 1) throw new Error('عدد الخطوات لازم يكون رقم صحيح موجب');
    var current = checkNuclide(parent, 'النواة الأم');
    var out = [];
    for (var i = 0; i < n; i++) {
      var step = decay(current, kind);
      out.push(step);
      current = step.daughter;
    }
    return out;
  }

  function totals(side) {
    if (!Array.isArray(side) || side.length === 0) throw new Error('كل طرف لازم يكون فيه نواة واحدة على الأقل');
    var z = 0, a = 0;
    side.forEach(function (n, i) { var c = checkNuclide(n, 'النواة رقم ' + (i + 1)); z += c.z; a += c.a; });
    return { z: z, a: a };
  }

  function balance(left, right) {
    var l = totals(left), r = totals(right);
    return {
      left: l,
      right: r,
      massBalanced: l.a === r.a,
      chargeBalanced: l.z === r.z,
      massDifference: r.a - l.a,
      chargeDifference: r.z - l.z
    };
  }

  function missing(left, right) {
    var l = totals(left), r = totals(right);
    var z = l.z - r.z, a = l.a - r.a;
    if (z < 0 || a < 0) throw new Error('المجهول بيطلع بعدد سالب، راجع الطرفين');
    if (a < z) throw new Error('المجهول مستحيل: العدد الكتلي أصغر من الذري');
    return { z: z, a: a, label: a === 0 && z === 0 ? 'جسيم بلا كتلة ولا شحنة (فوتون)' : label({ z: z, a: a }) };
  }

  var api = {
    particles: PARTICLES,
    elements: ELEMENTS,
    label: label,
    decay: decay,
    chain: chain,
    balance: balance,
    missing: missing
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NuclearEquations = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);