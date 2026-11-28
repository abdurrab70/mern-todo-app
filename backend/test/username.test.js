import test from 'node:test';
import assert from 'node:assert/strict';
import { usernameError,normalizeUsername,reservedUsernames } from '../src/utils/username.js';
import { usernameError as frontendError,reservedUsernames as frontendReserved } from '../../frontend/src/utils/username.js';
import { passwordError } from '../../frontend/src/utils/password.js';
import { passwordIsStrong } from '../src/utils/security.js';

test('username length, characters, trimming and case normalization', () => {
 assert.equal(usernameError('rab'),'Username must contain at least 4 characters.');
 assert.equal(usernameError('rab7'),null); assert.equal(normalizeUsername('  RaB70  '),'rab70');
 assert.match(usernameError('a b c'),/only letters/); assert.ok(usernameError('a'.repeat(33)));
});
test('required and additional reserved names are blocked case-insensitively', () => {
 for (const name of ['admin','administrator','root','superadmin','system','support','moderator','mod','owner','hacker','security','api','null','undefined','test','login','todo']) assert.match(usernameError(` ${name.toUpperCase()} `),/reserved/);
 assert.match(usernameError('AdMiN'),/reserved/); assert.match(usernameError('root'),/reserved/);
});
test('frontend and backend username rules stay in sync', () => {
 assert.deepEqual([...frontendReserved].sort(),[...reservedUsernames].sort());
 for (const name of ['rab','rab7','root',' ADMIN ','User_99','bad name','a'.repeat(33),'test','你好ab']) assert.equal(frontendError(name),usernameError(name));
});
test('simple password policy is consistent and avoids bcrypt truncation', () => {
 for (const pass of ['123456','abcdef','rab123','      ','你好你好你好']) { assert.equal(passwordIsStrong(pass),true); assert.equal(passwordError(pass),null); }
 for (const pass of ['12345','abc','é'.repeat(37)]) { assert.equal(passwordIsStrong(pass),false); assert.ok(passwordError(pass)); }
 assert.equal(passwordIsStrong('a'.repeat(72)),true); assert.equal(passwordIsStrong('a'.repeat(73)),false);
});
