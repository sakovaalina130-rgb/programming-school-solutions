// Глубокое копирование с сохранением прототипов и циклических ссылок.
function deepClone(source) {
    // Храним соответствие между исходными объектами и их копиями.
    const visited = new WeakMap();

    function clone(value) {
        // Примитивы неизменяемы, а функции сохраняем по ссылке.
        if (value === null || typeof value !== "object") {
            return value;
        }

        // Если объект уже скопирован, используем его готовую копию.
        if (visited.has(value)) {
            return visited.get(value);
        }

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
        } else if (value instanceof Number ||
                   value instanceof String ||
                   value instanceof Boolean) {
            copy = Object(value.valueOf());
        } else if (Object.prototype.toString.call(value) === "[object Symbol]" ||
                   Object.prototype.toString.call(value) === "[object BigInt]") {
            copy = Object(value.valueOf());
        } else {
            // Обычные объекты и экземпляры пользовательских классов.
            // Для остальных специальных типов нельзя просто скопировать свойства.
            if (Object.prototype.toString.call(value) !== "[object Object]") {
                throw new TypeError("Этот тип объекта не поддерживается");
            }
            copy = Object.create(Object.getPrototypeOf(value));
        }

        Object.setPrototypeOf(copy, Object.getPrototypeOf(value));

        // Запоминаем копию до рекурсии, чтобы обработать циклические ссылки.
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

        // Reflect.ownKeys учитывает строковые и символьные ключи.
        // Дескрипторы позволяют сохранить также неперечислимые свойства.
        for (const key of Reflect.ownKeys(value)) {
            const descriptor = Object.getOwnPropertyDescriptor(value, key);

            if ("value" in descriptor) {
                descriptor.value = clone(descriptor.value);
            }

            Object.defineProperty(copy, key, descriptor);
        }

        // Сохраняем запрет на добавление новых свойств, если он был.
        if (!Object.isExtensible(value)) {
            Object.preventExtensions(copy);
        }

        return copy;
    }

    return clone(source);
}

// Экспорт нужен для запуска тестов через Node.js.
if (typeof module !== "undefined") {
    module.exports = deepClone;
}
