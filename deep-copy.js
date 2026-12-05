function deepClone(source) {
    const visited = new WeakMap();

    function clone(value) {
        if (value === null || typeof value !== "object") return value;
        if (visited.has(value)) return visited.get(value);

        let copy;

        if (Array.isArray(value)) {
            copy = new Array(value.length);
        } else if (value instanceof Date) {
            copy = new Date(value.getTime());
        } else if (value instanceof Map) {
            copy = new Map();
        } else if (value instanceof Set) {
            copy = new Set();
        } else if (value instanceof RegExp) {
            copy = new RegExp(value.source, value.flags);
        } else if (value instanceof Number || value instanceof String ||
                   value instanceof Boolean || value instanceof Symbol ||
                   value instanceof BigInt) {
            copy = Object(value.valueOf());
        } else if (value instanceof WeakMap || value instanceof WeakSet ||
                   value instanceof Promise || value instanceof ArrayBuffer ||
                   ArrayBuffer.isView(value)) {
            throw new TypeError("Этот тип объекта не поддерживается");
        } else {
            copy = Object.create(Object.getPrototypeOf(value));
        }

        Object.setPrototypeOf(copy, Object.getPrototypeOf(value));

        // Запоминаем копию до рекурсии для циклических ссылок.
        visited.set(value, copy);

        if (value instanceof Map) {
            for (const [key, item] of value) {
                copy.set(clone(key), clone(item));
            }
        } else if (value instanceof Set) {
            for (const item of value) {
                copy.add(clone(item));
            }
        }

        // Учитываем все собственные свойства, включая символьные.
        for (const key of Reflect.ownKeys(value)) {
            const descriptor = Object.getOwnPropertyDescriptor(value, key);
            if ("value" in descriptor) descriptor.value = clone(descriptor.value);
            Object.defineProperty(copy, key, descriptor);
        }

        if (!Object.isExtensible(value)) Object.preventExtensions(copy);
        return copy;
    }

    return clone(source);
}

if (typeof module !== "undefined") {
    module.exports = deepClone;
}
