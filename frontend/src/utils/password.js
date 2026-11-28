export function passwordError(value) {
 if (Array.from(value).length < 6) return 'Password must contain at least 6 characters.';
 if (new TextEncoder().encode(value).length > 72) return 'Password must be no more than 72 UTF-8 bytes.';
 return null;
}
