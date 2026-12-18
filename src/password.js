// The password rule for client accounts (sign-up, reset, change): at least 8 characters, with at least one
// number or one symbol (anything that is not a letter or a space). Either is enough. Lawyers set theirs with
// scripts/set-password.js, which asks for 12.
const MIN = 8;
const hasDigitOrSymbol = (pw) => /[\p{N}]|[^\p{L}\p{N}\s]/u.test(pw);
const ok = (pw) => String(pw || '').length >= MIN && hasDigitOrSymbol(String(pw || ''));
const message = {
  es: `La contraseña debe tener al menos ${MIN} caracteres y al menos un número o un símbolo (por ejemplo 7, ! o #).`,
  en: `The password must be at least ${MIN} characters and contain at least one number or symbol (for example 7, ! or #).`,
  de: `Das Passwort muss mindestens ${MIN} Zeichen und mindestens eine Zahl oder ein Sonderzeichen enthalten (zum Beispiel 7, ! oder #).`,
};
// what the form shows under the field
const hint = {
  es: `Mínimo ${MIN} caracteres, con al menos un número o un símbolo.`,
  en: `At least ${MIN} characters, with at least one number or symbol.`,
  de: `Mindestens ${MIN} Zeichen, mit mindestens einer Zahl oder einem Sonderzeichen.`,
};
// for the browser's own check: 8+ characters with a digit or a symbol somewhere (HTML pattern, v flag)
const pattern = `(?=.*[^\\p{L}\\s]).{${MIN},}`;
module.exports = { MIN, ok, message, hint, pattern };
