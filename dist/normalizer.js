"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeUri = normalizeUri;
function normalizeUri(uri) {
    const qIndex = uri.indexOf('?');
    if (qIndex === -1) {
        return uri;
    }
    const path = uri.slice(0, qIndex);
    const query = uri.slice(qIndex + 1);
    if (query === '') {
        return path + '?';
    }
    const paramNames = query
        .split('&')
        .map((param) => {
        const eqIndex = param.indexOf('=');
        return eqIndex === -1 ? param : param.slice(0, eqIndex);
    })
        .filter((name) => name !== '')
        .sort();
    return path + '?' + paramNames.join('&');
}
//# sourceMappingURL=normalizer.js.map