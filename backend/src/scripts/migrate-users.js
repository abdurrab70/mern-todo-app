// Run manually before deploying the username version to a database from the previous version.
// Back up the database and keep stdout private: it maps legacy user IDs to new usernames.
import 'dotenv/config';
import mongoose from 'mongoose';
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
await mongoose.connect(process.env.MONGODB_URI);
try {
 const users = mongoose.connection.collection('users');
 const sessions = mongoose.connection.collection('sessions');
 let count = 0;
 const cursor = users.find({ $or: [{ username: { $exists: false } },{ username: null }] },{ projection: { _id: 1 } });
 for await (const user of cursor) {
   const base = `u${user._id.toString()}`;
   let username = base, suffix = 0;
   while (await users.findOne({ username },{ projection: { _id: 1 } })) { suffix++; username = `${base}_${suffix}`; if (username.length > 32) throw new Error('Cannot assign a unique username automatically'); }
   const result = await users.updateOne({ _id:user._id, $or: [{ username: { $exists: false } },{ username: null }] },{ $set: { username,sessionVersion: 0 },$unset: { name: '',email: '',recoveryHash: '',recoveryExpiresAt: '' } });
   if (result.modifiedCount) { console.log(`${user._id.toString()} ${username}`); count++; }
 }
 await users.updateMany({}, { $unset: { email: '',name: '',recoveryExpiresAt: '' } });
 for (const index of await users.indexes()) if (Object.hasOwn(index.key,'email') || Object.hasOwn(index.key,'recoveryHash')) await users.dropIndex(index.name);
 await sessions.deleteMany({});
 await users.createIndex({ username:1 },{ unique:true });
 console.log(`Migrated ${count} users. Save this mapping securely. Existing passwords and todo ownership were preserved.`);
} finally { await mongoose.disconnect(); }
