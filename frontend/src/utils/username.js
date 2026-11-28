// Usernames are case-insensitive; registration and availability use the same rules.
export const reservedUsernames = new Set([
 'admin','administrator','root','superadmin','system','support','moderator','mod','owner','hacker','security','api','null','undefined','test',
 'administrator1','superuser','staff','service','services','server','client','user','users','account','accounts','auth','authentication','login','logout','register','registration','signup','signin','password','reset','recovery','settings','profile','dashboard','guide','help','about','contact','status','health','healthcheck','internal','public','private','static','assets','www','web','app','application','todo','todos','clearlist','bot','systemuser','systemadmin','administrator2','anonymous','unknown','guest','official','developer','developers','dev','ops','billing','team','administrator3'
]);
export const normalizeUsername = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
export function usernameError(value) {
 if (typeof value !== 'string') return 'Enter a username.';
 const name = normalizeUsername(value);
 if (reservedUsernames.has(name)) return 'This username is reserved. Choose another.';
 if (name.length < 4) return 'Username must contain at least 4 characters.';
 if (name.length > 32) return 'Username must be no more than 32 characters.';
 if (!/^[a-z0-9_.-]+$/.test(name)) return 'Use only letters, numbers, dots, underscores, and hyphens.';
 return null;
}
