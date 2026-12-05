const assert = require("node:assert/strict");
const deepClone = require("./deep-copy");
const isValidBrackets = require("./brackets");

// Проверка глубокого копирования.
const key = Symbol("key");

class Person {
    constructor(name) {
        this.name = name;
    }
    greet() {
        return "Привет, " + this.name;
    }
}

const original = new Person("Анна");
original.info = { age: 20, skills: ["HTML", "CSS"] };
original.date = new Date("2025-01-01T00:00:00Z");
original.map = new Map([[original.info, original.info.skills]]);
original.set = new Set([original.info]);
original.say = () => "hello";
original.symbol = Symbol("value");
original[key] = { enabled: true };
original.self = original;
original.arr = [original, , original.info];
original.regExp = /abc/gi;
original.regExp.lastIndex = 2;
original.map.set("self", original.map);
original.set.add(original.set);
Object.defineProperty(original, "hidden", {
    value: { number: 42 },
    enumerable: false,
    writable: false
});

const copy = deepClone(original);

assert.notEqual(copy, original);
assert.equal(Object.getPrototypeOf(copy), Object.getPrototypeOf(original));
assert.equal(copy.greet(), "Привет, Анна");
assert.equal(copy.self, copy);
assert.equal(copy.arr[0], copy);
assert.equal(1 in copy.arr, false);
assert.equal(copy.arr[2], copy.info);

assert.notEqual(copy.info, original.info);
assert.notEqual(copy.info.skills, original.info.skills);
copy.info.age = 25;
copy.info.skills.push("JS");
original.info.skills.push("Python");
assert.equal(original.info.age, 20);
assert.deepEqual(copy.info.skills, ["HTML", "CSS", "JS"]);
assert.deepEqual(original.info.skills, ["HTML", "CSS", "Python"]);

assert.notEqual(copy.date, original.date);
assert.equal(copy.date.getTime(), original.date.getTime());
assert.notEqual(copy.map, original.map);
assert.equal(copy.map.get(copy.info), copy.info.skills);
assert.equal(copy.map.get("self"), copy.map);
assert.notEqual(copy.set, original.set);
assert.equal(copy.set.has(copy.info), true);
assert.equal(copy.set.has(copy.set), true);
assert.equal(copy.set.has(original.info), false);

assert.equal(copy.say(), "hello");
assert.equal(copy.say, original.say);
assert.equal(copy.symbol, original.symbol);
assert.notEqual(copy[key], original[key]);
assert.deepEqual(copy[key], original[key]);
assert.notEqual(copy.hidden, original.hidden);
assert.equal(Object.getOwnPropertyDescriptor(copy, "hidden").enumerable, false);
assert.equal(Object.getOwnPropertyDescriptor(copy, "hidden").writable, false);
assert.equal(copy.regExp.source, original.regExp.source);
assert.equal(copy.regExp.flags, original.regExp.flags);
assert.equal(copy.regExp.lastIndex, 2);
assert.equal(Object.getPrototypeOf(deepClone(Object.create(null))), null);
assert.equal(Object.isFrozen(deepClone(Object.freeze({ a: 1 }))), true);
assert.equal(deepClone(123n), 123n);
assert.equal(deepClone(null), null);
assert.equal(deepClone(undefined), undefined);
assert.equal(deepClone(Object(Symbol.for("test"))).valueOf(), Symbol.for("test"));
assert.equal(deepClone(new String("hi")).valueOf(), "hi");

console.log("Глубокое копирование: все тесты пройдены.");

// Проверка скобок.
const cases = [
    ["", true], ["()", true], ["()[]{}", true],
    ["(]", false], ["([)]", false], ["{[]}", true],
    ["(", false], [")", false], ["([{}])", true],
    ["(()", false], ["())", false], ["abc", false],
    ["(".repeat(5000) + ")".repeat(5000), true],
    ["(".repeat(10000), false]
];

for (const [input, expected] of cases) {
    assert.equal(isValidBrackets(input), expected);
}
console.log("Скобочная последовательность: все 14 тестов пройдены.");
