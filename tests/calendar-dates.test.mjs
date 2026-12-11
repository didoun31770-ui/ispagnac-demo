import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const source=await readFile(new URL("../js/calendar-dates.js",import.meta.url),"utf8");
const f=vm.runInNewContext(source.replace(/export function /g,"function ")+"\n;({validDate,validInterval,overlaps})");
const cases=[
  [
    "bissextile",
    "validDate",
    [
      "2028-02-29"
    ],
    true
  ],
  [
    "non bissextile",
    "validDate",
    [
      "2027-02-29"
    ],
    false
  ],
  [
    "jour impossible",
    "validDate",
    [
      "2026-04-31"
    ],
    false
  ],
  [
    "format",
    "validDate",
    [
      "2026-2-01"
    ],
    false
  ],
  [
    "null",
    "validDate",
    [
      null
    ],
    false
  ],
  [
    "séjour valide",
    "validInterval",
    [
      "2026-12-19",
      "2026-12-20"
    ],
    true
  ],
  [
    "même jour",
    "validInterval",
    [
      "2026-12-20",
      "2026-12-20"
    ],
    false
  ],
  [
    "inversé",
    "validInterval",
    [
      "2026-12-21",
      "2026-12-20"
    ],
    false
  ],
  [
    "consécutifs",
    "overlaps",
    [
      "2026-12-19",
      "2026-12-20",
      "2026-12-20",
      "2026-12-22"
    ],
    false
  ],
  [
    "chevauchement",
    "overlaps",
    [
      "2026-12-19",
      "2026-12-21",
      "2026-12-20",
      "2026-12-22"
    ],
    true
  ],
  [
    "inclusion",
    "overlaps",
    [
      "2026-12-19",
      "2026-12-25",
      "2026-12-20",
      "2026-12-22"
    ],
    true
  ],
  [
    "identiques",
    "overlaps",
    [
      "2026-12-19",
      "2026-12-21",
      "2026-12-19",
      "2026-12-21"
    ],
    true
  ]
];
for(const [name,fn,args,expected] of cases)assert.equal(f[fn](...args),expected,name);
console.log(cases.length+" tests calendrier réussis");
