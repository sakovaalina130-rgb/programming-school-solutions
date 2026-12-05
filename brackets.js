// Проверка правильной последовательности скобок.
function isValidBrackets(str) {
    const stack = [];
    const pairs = {
        ")": "(",
        "]": "[",
        "}": "{"
    };

    for (const ch of str) {
        if (ch === "(" || ch === "[" || ch === "{") {
            stack.push(ch);
        } else if (ch === ")" || ch === "]" || ch === "}") {
            // Последняя открывающая скобка должна соответствовать закрывающей.
            if (stack.length === 0 || stack.pop() !== pairs[ch]) {
                return false;
            }
        } else {
            // Защита на случай ввода символов, отличных от скобок.
            return false;
        }
    }

    // Если стек не пуст, часть открывающих скобок не была закрыта.
    return stack.length === 0;
}

if (typeof module !== "undefined") {
    module.exports = isValidBrackets;
}
