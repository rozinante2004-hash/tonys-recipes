import { createHash } from 'crypto';
// Firestore rules for HOUSEHOLDS (WP-D), tested against the real emulator
// (v36.84). Every "may" and "may not" below is a line of the HOUSEHOLDS part of
// firestore.rules (merged there, alongside the family's `shared` rules, in v36.86).
//
//   npx firebase emulators:exec --only firestore --project demo-households \
//     "node tests/firestore-households-rules.test.mjs"
//
// People: alice founds household h1; bob, dave and erin join with her link
// (read only) and she makes bob an editor and erin an admin; michal is the family member whose place is kept
// by e-mail (how the family arrives at migration); carol is a stranger.
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, Timestamp, serverTimestamp,
         collection, collectionGroup, query, where, getDocs, deleteField } from 'firebase/firestore';

const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8')
  .replaceAll('{{READ}}', "'nobody@example.com'").replaceAll('{{WRITE}}', "'nobody@example.com'")
  .replaceAll('{{ADMIN}}', "'nobody@example.com'").replaceAll('{{APP_ADMINS}}', "'alice@example.com'");
const env = await initializeTestEnvironment({ projectId: 'demo-households', firestore: { rules } });
// v38.23 — signed in with Google, just now (the app's owner's powers need both).
const person = (uid, extra) => env.authenticatedContext(uid, Object.assign({ email: uid + '@example.com', email_verified: true,
  firebase: { sign_in_provider: 'google.com' }, auth_time: Math.floor(Date.now() / 1000) }, extra || {})).firestore();
const alice = person('alice'), bob = person('bob'), carol = person('carol'), dave = person('dave'),
      erin = person('erin'), michal = person('michal'), frank = person('frank'),
      unverified = person('michal2', { email: 'michal@example.com', email_verified: false }),
      nobody = env.unauthenticatedContext().firestore();
let failures = 0;
async function check(name, p, shouldPass) {
  try { await (shouldPass ? assertSucceeds(p) : assertFails(p)); console.log('  ok   ' + name); }
  catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + String(e && e.message || e).split('\n')[0]); }
}
const later = Timestamp.fromMillis(Date.now() + 7 * 864e5), earlier = Timestamp.fromMillis(Date.now() - 1000);
function found(db, hid, uid) {
  const b = writeBatch(db);
  b.set(doc(db, 'households/' + hid), { name: 'Home', ownerUid: uid, createdAt: 1 });
  b.set(doc(db, 'households/' + hid + '/members/' + uid), { uid, role: 'owner', email: uid + '@example.com', joinedAt: 1 });
  return b.commit();
}
const join = (db, hid, uid, role, invite) =>
  setDoc(doc(db, 'households/' + hid + '/members/' + uid),
         Object.assign({ uid, role, email: uid + '@example.com', joinedAt: 2 }, invite ? { invite } : {}));

console.log('Founding a household');
await check('alice founds h1, as its owner',                 found(alice, 'h1', 'alice'), true);
await check('a household cannot be founded without its owner',
            setDoc(doc(carol, 'households/hx'), { name: 'X', ownerUid: 'carol', createdAt: 1 }), false);
await check('nobody founds a household in someone else\'s name', found(carol, 'hy', 'alice'), false);
// v37.95 (security audit) — an id that could carry a quote into another household's page.
await check('v37.95: a household id with a quote in it is refused', found(carol, "x');alert(1);", 'carol'), false);
await check('bob cannot make himself owner of h1',            join(bob, 'h1', 'bob', 'owner'), false);
await check('bob cannot read h1 before he is in it',          getDoc(doc(bob, 'households/h1')), false);

console.log('Invitations');
// v37.13 — Tony: a link can be passed on, so it only ever lets people READ;
// writing is given to a person, afterwards (or when they ask).
await check('the owner invites a viewer',    setDoc(doc(alice, 'invites/INV-VW'), { hid: 'h1', role: 'viewer', createdBy: 'alice', expiresAt: later }), true);
await check('…but not an editor (v37.13)',   setDoc(doc(alice, 'invites/INV-ED'), { hid: 'h1', role: 'editor', createdBy: 'alice', expiresAt: later }), false);
await check('…nor an admin (v37.13)',        setDoc(doc(alice, 'invites/INV-AD'), { hid: 'h1', role: 'admin',  createdBy: 'alice', expiresAt: later }), false);
await check('nobody is invited as owner',    setDoc(doc(alice, 'invites/INV-OW'), { hid: 'h1', role: 'owner',  createdBy: 'alice', expiresAt: later }), false);
await check('a stranger cannot invite to h1', setDoc(doc(carol, 'invites/INV-C'), { hid: 'h1', role: 'viewer', createdBy: 'carol', expiresAt: later }), false);
await check('an old invitation, for the test', env.withSecurityRulesDisabled(ctx =>
            setDoc(doc(ctx.firestore(), 'invites/INV-OLD'), { hid: 'h1', role: 'viewer', createdBy: 'alice', expiresAt: earlier })), true);
await check('a link made before v37.13, for writing', env.withSecurityRulesDisabled(ctx =>
            setDoc(doc(ctx.firestore(), 'invites/INV-LEG'), { hid: 'h1', role: 'editor', createdBy: 'alice', expiresAt: later })), true);
await check('bob cannot join as an editor with the viewer link', join(bob, 'h1', 'bob', 'editor', 'INV-VW'), false);
await check('…nor with a link made for writing before v37.13',   join(bob, 'h1', 'bob', 'editor', 'INV-LEG'), false);
await check('bob joins with the link, as a viewer',             join(bob, 'h1', 'bob', 'viewer', 'INV-VW'), true);
await check('dave joins with the link, as a viewer',            join(dave, 'h1', 'dave', 'viewer', 'INV-VW'), true);
await check('erin joins with the link, as a viewer',            join(erin, 'h1', 'erin', 'viewer', 'INV-VW'), true);
await check('the owner gives bob writing',                      updateDoc(doc(alice, 'households/h1/members/bob'), { role: 'editor' }), true);
await check('the owner gives erin full access',                 updateDoc(doc(alice, 'households/h1/members/erin'), { role: 'admin' }), true);
await check('an expired invitation does not work',             join(carol, 'h1', 'carol', 'viewer', 'INV-OLD'), false);
await check('nobody joins without an invitation',              join(carol, 'h1', 'carol', 'viewer'), false);
await check('nobody can make SOMEONE ELSE a member',           join(bob, 'h1', 'carol', 'viewer', 'INV-VW'), false);
await check('invitations cannot be listed',                    getDocs(collection(carol, 'invites')), false);
await check('an admin invites a viewer',   setDoc(doc(erin, 'invites/INV-E2'), { hid: 'h1', role: 'viewer', createdBy: 'erin', expiresAt: later }), true);
await check('an admin cannot invite an editor', setDoc(doc(erin, 'invites/INV-E3'), { hid: 'h1', role: 'editor', createdBy: 'erin', expiresAt: later }), false);
await check('an editor cannot invite',     setDoc(doc(bob, 'invites/INV-B'), { hid: 'h1', role: 'viewer', createdBy: 'bob', expiresAt: later }), false);

console.log('Recipes');
await check('an editor adds a recipe',        setDoc(doc(bob, 'households/h1/recipes/1'), { r: '{}', updatedAt: 1 }), true);
await check('an editor changes a recipe',     setDoc(doc(bob, 'households/h1/recipes/1'), { r: '{}', updatedAt: 2 }), true);
await check('an editor cannot DELETE a recipe', deleteDoc(doc(bob, 'households/h1/recipes/1')), false);
await check('a viewer reads it',              getDoc(doc(dave, 'households/h1/recipes/1')), true);
await check('a viewer cannot change it',      setDoc(doc(dave, 'households/h1/recipes/1'), { r: '{}' }), false);
await check('a stranger cannot read it',      getDoc(doc(carol, 'households/h1/recipes/1')), false);
await check('signed out cannot read it',      getDoc(doc(nobody, 'households/h1/recipes/1')), false);
await check('an editor writes a photo and the meta', Promise.all([
            setDoc(doc(bob, 'households/h1/photos/1'), { p: 'x' }), setDoc(doc(bob, 'households/h1/state/meta'), { ids: [1] })]), true);
await check('an admin deletes a recipe',      deleteDoc(doc(erin, 'households/h1/recipes/1')), true);

console.log('Households are separate');
await check('carol founds h2',                               found(carol, 'h2', 'carol'), true);
await check('carol adds a recipe to h2',                     setDoc(doc(carol, 'households/h2/recipes/9'), { r: '{}' }), true);
await check('bob (a member of h1) cannot read h2',           getDoc(doc(bob, 'households/h2/recipes/9')), false);
await check('carol cannot write into h1',                    setDoc(doc(carol, 'households/h1/recipes/5'), { r: '{}' }), false);

console.log('Asking to write (v37.13)');
const ask = (db, uid, extra) => setDoc(doc(db, 'households/h1/requests/' + uid), Object.assign({ uid, at: 1 }, extra || {}));
await check('a request carries nothing else (no role to ask for)', ask(dave, 'dave', { role: 'admin' }), false);
await check('a viewer asks to add and change recipes',   ask(dave, 'dave'), true);
await check('…only for himself',                         ask(dave, 'carol'), false);
await check('an editor has nothing to ask',              ask(bob, 'bob'), false);
await check('a stranger cannot ask',                     ask(carol, 'carol'), false);
await check('the viewer sees his own request',           getDoc(doc(dave, 'households/h1/requests/dave')), true);
await check('an editor cannot see it',                   getDoc(doc(bob, 'households/h1/requests/dave')), false);
await check('an admin lists the requests',               getDocs(collection(erin, 'households/h1/requests')), true);
await check('an editor cannot list them',                getDocs(collection(bob, 'households/h1/requests')), false);
await check('nobody changes a request',                  updateDoc(doc(dave, 'households/h1/requests/dave'), { at: 2 }), false);
await check('an admin answers it (removes it)',          deleteDoc(doc(erin, 'households/h1/requests/dave')), true);

console.log('Asking an admin to delete (v39.55)');
// bob edits, dave reads, erin is an admin, carol is a stranger.
const delAsk = (db, id, extra) => setDoc(doc(db, 'households/h1/deleteAsks/' + id),
  Object.assign({ by: 'bob', name: 'Bob', what: 'recipe', rid: '12', puid: '', title: 'Leek soup', at: 1 }, extra || {}));
await check('an editor asks the admins to delete a recipe',      delAsk(bob, 'bob_12'), true);
await check('…only in his own name',                            delAsk(bob, 'bob_13', { by: 'dave' }), false);
await check('…carrying nothing else',                           delAsk(bob, 'bob_14', { role: 'admin' }), false);
await check('…a recipe, a collection or one recipe in it only', delAsk(bob, 'bob_15', { what: 'everything' }), false);
await check('…with a recipe to point at',                       delAsk(bob, 'bob_16', { rid: '' }), false);
await check('one recipe inside a collection',                   delAsk(bob, 'bob_20_p1', { what: 'part', rid: '20', puid: 'p1', title: 'Pita' }), true);
await check('someone who only reads may ask too',               delAsk(dave, 'dave_12', { by: 'dave', name: 'Dave' }), true);
await check('a stranger cannot',                                delAsk(carol, 'carol_12', { by: 'carol', name: 'Carol' }), false);
await check('the asker reads his own',                          getDoc(doc(bob, 'households/h1/deleteAsks/bob_12')), true);
await check('…and lists his own',                               getDocs(query(collection(bob, 'households/h1/deleteAsks'), where('by', '==', 'bob'))), true);
await check('another member cannot read it',                    getDoc(doc(dave, 'households/h1/deleteAsks/bob_12')), false);
await check('an admin lists them',                              getDocs(collection(erin, 'households/h1/deleteAsks')), true);
await check('an editor cannot list them all',                   getDocs(collection(bob, 'households/h1/deleteAsks')), false);
await check('a stranger cannot read one',                       getDoc(doc(carol, 'households/h1/deleteAsks/bob_12')), false);
await check('nobody changes one',                               updateDoc(doc(bob, 'households/h1/deleteAsks/bob_12'), { title: 'Something else' }), false);
await check('another member cannot remove it',                  deleteDoc(doc(dave, 'households/h1/deleteAsks/bob_12')), false);
await check('the asker withdraws his own',                      deleteDoc(doc(dave, 'households/h1/deleteAsks/dave_12')), true);
await check('an admin answers one (removes it)',                deleteDoc(doc(erin, 'households/h1/deleteAsks/bob_12')), true);
await check('…and the other',                                   deleteDoc(doc(erin, 'households/h1/deleteAsks/bob_20_p1')), true);
await check('the editor still cannot delete a recipe himself',  deleteDoc(doc(bob, 'households/h1/recipes/5')), false);

console.log('Gathering into a collection is an edit, not a deletion (v39.58)');
// bob still edits, dave reads. Two recipes, a collection that lists the first, a photo for each.
await check('(two recipes, their photos, and a collection listing the first)', env.withSecurityRulesDisabled(async ctx => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'households/h1/recipes/31'), { r: '{}', id: 31 });
  await setDoc(doc(db, 'households/h1/recipes/32'), { r: '{}', id: 32 });
  await setDoc(doc(db, 'households/h1/recipes/33'), { r: '{}', id: 33, movedInto: '40' });
  await setDoc(doc(db, 'households/h1/photos/31'), { data: 'x' });
  await setDoc(doc(db, 'households/h1/photos/32'), { data: 'x' });
  await setDoc(doc(db, 'households/h1/recipes/40'), { r: '{}', id: 40, gathered: ['31', '33'] });
  await setDoc(doc(db, 'households/h1/secretRecipes/34'), { r: '{}', id: 34 });
  await setDoc(doc(db, 'households/h1/secretRecipes/41'), { r: '{}', id: 41, gathered: ['34'] });
}), true);
await check('an editor still cannot delete a recipe outright',            deleteDoc(doc(bob, 'households/h1/recipes/31')), false);
await check('an editor marks it as moved into the collection',            updateDoc(doc(bob, 'households/h1/recipes/31'), { movedInto: '40' }), true);
await check('…and removes it: its content is in the collection',          deleteDoc(doc(bob, 'households/h1/recipes/31')), true);
await check('…and its photo, once the recipe is gone',                    deleteDoc(doc(bob, 'households/h1/photos/31')), true);
await check('a photo of a recipe still there is not the editor\'s to delete', deleteDoc(doc(bob, 'households/h1/photos/32')), false);
await check('marked as moved into a collection that does not list it: kept', updateDoc(doc(bob, 'households/h1/recipes/32'), { movedInto: '40' })
  .then(() => deleteDoc(doc(bob, 'households/h1/recipes/32'))), false);
await check('…nor into one that is not there',                            updateDoc(doc(bob, 'households/h1/recipes/32'), { movedInto: '99' })
  .then(() => deleteDoc(doc(bob, 'households/h1/recipes/32'))), false);
await check('…nor into itself',                                           updateDoc(doc(bob, 'households/h1/recipes/32'), { movedInto: '32' })
  .then(() => deleteDoc(doc(bob, 'households/h1/recipes/32'))), false);
await check('someone who only reads cannot, marked and listed though it is', deleteDoc(doc(dave, 'households/h1/recipes/33')), false);
await check('a secret recipe moved into a secret collection',             updateDoc(doc(bob, 'households/h1/secretRecipes/34'), { movedInto: '41' })
  .then(() => deleteDoc(doc(bob, 'households/h1/secretRecipes/34'))), true);
await check('the owner deletes as before',                                deleteDoc(doc(alice, 'households/h1/recipes/32')), true);

console.log('Managing members');
await check('an admin makes a viewer an editor',  updateDoc(doc(erin, 'households/h1/members/dave'), { role: 'editor' }), true);
await check('an admin cannot make anyone admin',  updateDoc(doc(erin, 'households/h1/members/dave'), { role: 'admin' }), false);
await check('an admin cannot touch the owner',    updateDoc(doc(erin, 'households/h1/members/alice'), { role: 'viewer' }), false);
await check('an admin cannot promote herself',    updateDoc(doc(erin, 'households/h1/members/erin'), { role: 'owner' }), false);
await check('an editor cannot change roles',      updateDoc(doc(bob, 'households/h1/members/dave'), { role: 'viewer' }), false);
await check('nobody changes the e-mail on file',  updateDoc(doc(alice, 'households/h1/members/bob'), { email: 'x@example.com' }), false);
await check('the owner makes bob an admin',       updateDoc(doc(alice, 'households/h1/members/bob'), { role: 'admin' }), true);
await check('an admin cannot remove another admin', deleteDoc(doc(erin, 'households/h1/members/bob')), false);
await check('an admin removes an editor',         deleteDoc(doc(erin, 'households/h1/members/dave')), true);
await check('a member may leave',                 deleteDoc(doc(bob, 'households/h1/members/bob')), true);
await check('the owner may not simply leave',     deleteDoc(doc(alice, 'households/h1/members/alice')), false);
await check('…nor step down without a handover',  updateDoc(doc(alice, 'households/h1/members/alice'), { role: 'admin' }), false);
await check('the owner renames the household',    updateDoc(doc(alice, 'households/h1'), { name: 'The Schvekhers' }), true);
await check('an admin renames it too',            updateDoc(doc(erin, 'households/h1'), { name: 'Home' }), true);
await check('an admin cannot take it over',       updateDoc(doc(erin, 'households/h1'), { ownerUid: 'erin' }), false);

console.log('A place kept by e-mail (how the family arrives)');
const kept = (db, hid, email, role) => setDoc(doc(db, 'pending/' + hid + ':' + email), { hid, email, role });
await check('the owner keeps a place for michal as editor', kept(alice, 'h1', 'michal@example.com', 'editor'), true);
await check('…under the right name only',             setDoc(doc(alice, 'pending/h1:someone'), { hid: 'h1', email: 'x@example.com', role: 'editor' }), false);
await check('an admin cannot keep a place as admin',  kept(erin, 'h1', 'x@example.com', 'admin'), false);
await check('an editor cannot keep places',           kept(bob, 'h1', 'y@example.com', 'viewer'), false);
await check('nobody keeps places in another household', kept(alice, 'h2', 'z@example.com', 'viewer'), false);
await check('michal FINDS her kept place',            getDocs(query(collection(michal, 'pending'), where('email', '==', 'michal@example.com'))), true);
await check('frank cannot look at michal\'s',          getDocs(query(collection(frank, 'pending'), where('email', '==', 'michal@example.com'))), false);
await check('michal cannot claim more than was kept', join(michal, 'h1', 'michal', 'admin'), false);
await check('an UNVERIFIED address cannot claim it',  setDoc(doc(unverified, 'households/h1/members/michal2'), { uid: 'michal2', role: 'editor', email: 'michal@example.com', joinedAt: 3 }), false);
await check('frank cannot claim michal\'s place',     setDoc(doc(frank, 'households/h1/members/frank'), { uid: 'frank', role: 'editor', email: 'frank@example.com', joinedAt: 3 }), false);
await check('michal claims her place as editor',      join(michal, 'h1', 'michal', 'editor'), true);
await check('…and tidies up the kept place',          deleteDoc(doc(michal, 'pending/h1:michal@example.com')), true);

console.log('Which households am I in?');
await check('michal finds her own memberships', getDocs(query(collectionGroup(michal, 'members'), where('uid', '==', 'michal'))), true);
await check('…but cannot list everyone\'s',     getDocs(collectionGroup(michal, 'members')), false);

console.log('Handing the household over');
{
  const b = writeBatch(alice);
  b.update(doc(alice, 'households/h1/members/erin'), { role: 'owner' });
  b.update(doc(alice, 'households/h1'), { ownerUid: 'erin' });
  await check('alice hands h1 to erin (one batch)', b.commit(), true);
}
await check('alice may now step down to admin',  updateDoc(doc(alice, 'households/h1/members/alice'), { role: 'admin' }), true);
await check('only the new owner deletes it',     deleteDoc(doc(alice, 'households/h1')), false);

console.log('Deleting a household (v36.99)');
await check('frank founds h9',                       found(frank, 'h9', 'frank'), true);
await check('…and invites someone',                 setDoc(doc(frank, 'invites/INV-H9'), { hid: 'h9', role: 'viewer', createdBy: 'frank', expiresAt: later }), true);
await check('…and keeps a place for michal',         setDoc(doc(frank, 'pending/h9:michal@example.com'), { hid: 'h9', email: 'michal@example.com', role: 'viewer' }), true);
await check('…and adds a recipe',                    setDoc(doc(frank, 'households/h9/recipes/1'), { r: '{}' }), true);
await check('the owner still may not simply leave',  deleteDoc(doc(frank, 'households/h9/members/frank')), false);
await check('the owner deletes the content',         deleteDoc(doc(frank, 'households/h9/recipes/1')), true);
await check('…and the kept place',                   deleteDoc(doc(frank, 'pending/h9:michal@example.com')), true);
await check('someone else cannot delete h9',         deleteDoc(doc(carol, 'households/h9')), false);
{
  const b = writeBatch(frank);
  b.delete(doc(frank, 'households/h9'));
  b.delete(doc(frank, 'households/h9/members/frank'));
  await check('the household and the owner\'s membership go together (one batch)', b.commit(), true);
}
await check('a leftover invitation opens nothing',   join(carol, 'h9', 'carol', 'editor', 'INV-H9'), false);
await check('a kept place for a deleted household opens nothing', env.withSecurityRulesDisabled(ctx =>
            setDoc(doc(ctx.firestore(), 'pending/h9:michal@example.com'), { hid: 'h9', email: 'michal@example.com', role: 'viewer' }))
            .then(() => join(michal, 'h9', 'michal', 'viewer')).then(() => { throw new Error('joined'); }, e => { if (String(e).indexOf('joined') !== -1) throw e; return 'refused'; }), true);

console.log('A word for an unconfirmed address (v37.11)');
await check('an admin leaves a notice for an address',       setDoc(doc(alice, 'pendingNotice/newbie@example.com'), { email: 'newbie@example.com', hid: 'h1', at: 1 }), true);
await check('a stranger cannot leave one for h1',             setDoc(doc(carol, 'pendingNotice/x@example.com'), { email: 'x@example.com', hid: 'h1', at: 1 }), false);
await check('…nor a notice under another address\'s name',     setDoc(doc(alice, 'pendingNotice/a@example.com'), { email: 'b@example.com', hid: 'h1', at: 1 }), false);
const newbieUnconfirmed = env.authenticatedContext('newbie', { email: 'newbie@example.com', email_verified: false }).firestore();
await check('the address reads its notice even unconfirmed', getDoc(doc(newbieUnconfirmed, 'pendingNotice/newbie@example.com')), true);
await check('nobody else reads it',                           getDoc(doc(carol, 'pendingNotice/newbie@example.com')), false);
await check('notices cannot be listed',                       getDocs(collection(newbieUnconfirmed, 'pendingNotice')), false);
await check('…but the kept place itself stays closed to it',  getDocs(query(collection(newbieUnconfirmed, 'pending'), where('email', '==', 'newbie@example.com'))), false);
await check('the address removes its own notice',             deleteDoc(doc(newbieUnconfirmed, 'pendingNotice/newbie@example.com')), true);

console.log('Household identifiers (v37.49)');
function foundWithCode(db, hid, uid, code, codeHid) {
  const b = writeBatch(db);
  b.set(doc(db, 'households/' + hid), { name: 'Coded', ownerUid: uid, createdAt: 1, code });
  b.set(doc(db, 'households/' + hid + '/members/' + uid), { uid, role: 'owner', email: uid + '@example.com', joinedAt: 1 });
  b.set(doc(db, 'codes/' + code), { hid: codeHid || hid, at: 1 });
  return b.commit();
}
await check('a household is founded with its identifier, reserved in the same batch', foundWithCode(frank, 'hc1', 'frank', 'MKN-ABCD-2345'), true);
await check('…no other household can take the same identifier',   foundWithCode(carol, 'hc2', 'carol', 'MKN-ABCD-2345'), false);
await check('…nor one reserved for another household',            foundWithCode(carol, 'hc2', 'carol', 'MKN-WXYZ-6789', 'hc1'), false);
await check('…nor one in the wrong form (O, 0, I, 1, L)',          foundWithCode(carol, 'hc2', 'carol', 'MKN-OOOO-1111'), false);
await check('…nor an identifier that is not reserved', (() => { const b = writeBatch(carol);
  b.set(doc(carol, 'households/hc2'), { name: 'X', ownerUid: 'carol', createdAt: 1, code: 'MKN-QRST-3456' });
  b.set(doc(carol, 'households/hc2/members/carol'), { uid: 'carol', role: 'owner', email: 'carol@example.com', joinedAt: 1 }); return b.commit(); })(), false);
await check('anyone signed in looks an identifier up', getDoc(doc(carol, 'codes/MKN-ABCD-2345')), true);
await check('…but not signed out',                      getDoc(doc(nobody, 'codes/MKN-ABCD-2345')), false);
await check('an identifier never changes', (() => { const b = writeBatch(frank);
  b.update(doc(frank, 'households/hc1'), { code: 'MKN-HJKM-7892' }); b.set(doc(frank, 'codes/MKN-HJKM-7892'), { hid: 'hc1', at: 2 }); return b.commit(); })(), false);
await check('…and its register entry is not removed while the household exists', deleteDoc(doc(carol, 'codes/MKN-ABCD-2345')), false);
await check('a household made before identifiers', found(michal, 'hc4', 'michal'), true);
await check('…gets one from its owner, reserved in the same batch', (() => { const b = writeBatch(michal);
  b.update(doc(michal, 'households/hc4'), { code: 'MKN-PQRS-4567' }); b.set(doc(michal, 'codes/MKN-PQRS-4567'), { hid: 'hc4', at: 2 }); return b.commit(); })(), true);
await check('a stranger cannot give a household an identifier', (() => { const b = writeBatch(carol);
  b.update(doc(carol, 'households/hc1'), { name: 'Mine' }); return b.commit(); })(), false);
await check('the owner stops link requests through the app', updateDoc(doc(frank, 'households/hc1'), { appRequests: false }), true);
await check('…with a yes or no only',                       updateDoc(doc(frank, 'households/hc1'), { appRequests: 'maybe' }), false);
await check('…and the identifier survives a rename',        updateDoc(doc(frank, 'households/hc1'), { name: 'Frank\'s Kitchen' }), true);

console.log('Linked households (v37.53)');
// gina owns L1 (hank reads in it), ivy owns L2 (jo reads in it), kim owns L3,
// which takes no link requests through the app.
const gina = person('gina'), hank = person('hank'), ivy = person('ivy'), jo = person('jo'), kim = person('kim'),
      joUnconfirmed = person('jo2', { email: 'jo@example.com', email_verified: false });
await check('three households, with identifiers', Promise.all([
  foundWithCode(gina, 'L1', 'gina', 'MKN-GGGG-2222'), foundWithCode(ivy, 'L2', 'ivy', 'MKN-HHHH-3333'),
  foundWithCode(kim, 'L3', 'kim', 'MKN-KKKK-4444')]), true);
await check('…people reading in two of them', (async () => {
  await setDoc(doc(gina, 'invites/INV-L1'), { hid: 'L1', role: 'viewer', createdBy: 'gina', expiresAt: later });
  await setDoc(doc(ivy, 'invites/INV-L2'), { hid: 'L2', role: 'viewer', createdBy: 'ivy', expiresAt: later });
  await join(hank, 'L1', 'hank', 'viewer', 'INV-L1'); await join(jo, 'L2', 'jo', 'viewer', 'INV-L2');
  await updateDoc(doc(kim, 'households/L3'), { appRequests: false });
  await setDoc(doc(ivy, 'households/L2/recipes/1'), { name: 'Ivy\'s soup' });
  await setDoc(doc(ivy, 'households/L2/photos/1'), { photo: 'data:' });
  await setDoc(doc(gina, 'households/L1/recipes/7'), { name: 'Gina\'s cake' });
  await setDoc(doc(ivy, 'households/L2/secretRecipes/3'), { name: 'Ivy\'s secret sauce' });   // v38.96
  await setDoc(doc(ivy, 'households/L2/secretPhotos/3'), { photo: 'data:' });
  await setDoc(doc(ivy, 'households/L2/state/secretIndex'), { ids: [3] });
})(), true);
const byCode = (from, to, by, extra) => Object.assign({ from, fromName: 'Coded', fromCode: { L1: 'MKN-GGGG-2222', L2: 'MKN-HHHH-3333', L3: 'MKN-KKKK-4444' }[from],
  to, via: 'code', by, at: 1 }, extra || {});
await check('a reader cannot ask for the household',        setDoc(doc(hank, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'hank')), false);
await check('the owner cannot ask under another name',      setDoc(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'gina', { fromName: 'Tony\'s Kitchen' })), false);
await check('…nor with another household\'s identifier',    setDoc(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'gina', { fromCode: 'MKN-HHHH-3333' })), false);
await check('…nor on someone else\'s behalf',                setDoc(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'ivy')), false);
await check('…nor her own household',                        setDoc(doc(gina, 'linkRequests/L1_L1'), byCode('L1', 'L1', 'gina')), false);
await check('…nor one that takes no requests through the app', setDoc(doc(gina, 'linkRequests/L1_L3'), byCode('L1', 'L3', 'gina')), false);
await check('…nor carry anything else',                      setDoc(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'gina', { role: 'admin' })), false);
await check('…nor a note over 500 characters (v37.81)',      setDoc(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'gina', { note: 'x'.repeat(501) })), false);
await check('…nor the first message without the request',    setDoc(doc(gina, 'linkTalk/L1_L2/messages/m0'), { from: 'L1', name: 'Coded', text: 'Hi!', at: 1, by: 'gina' }), false);
await check('the owner asks by identifier, with a note — and the note as the first message, in one batch', (async () => {
  const b = writeBatch(gina);
  b.set(doc(gina, 'linkRequests/L1_L2'), byCode('L1', 'L2', 'gina', { note: 'Hi! We met at the market.' }));
  b.set(doc(gina, 'linkTalk/L1_L2/messages/m0'), { from: 'L1', name: 'Coded', text: 'Hi! We met at the market.', at: 1, by: 'gina' });
  await b.commit(); })(), true);
await check('…and sees it waiting',                          getDocs(query(collection(gina, 'linkRequests'), where('from', '==', 'L1'))), true);
await check('the household asked: its owner sees it',        getDocs(query(collection(ivy, 'linkRequests'), where('to', '==', 'L2'))), true);
// v37.80 — everyone in a household sees its requests page (Tony); only the owner and admins answer.
await check('…and its readers too (the requests page)',      getDocs(query(collection(jo, 'linkRequests'), where('to', '==', 'L2'))), true);
await check('…and the asking household\'s readers theirs',  getDocs(query(collection(hank, 'linkRequests'), where('from', '==', 'L1'))), true);
await check('…but a reader cannot refuse it',                updateDoc(doc(jo, 'linkRequests/L1_L2'), { declined: true }), false);
await check('…nor does a stranger',                          getDoc(doc(carol, 'linkRequests/L1_L2')), false);
await check('the sender cannot change it',                   updateDoc(doc(gina, 'linkRequests/L1_L2'), { to: 'L3' }), false);
await check('the owner asked marks it refused',              updateDoc(doc(ivy, 'linkRequests/L1_L2'), { declined: true }), true);
await check('…and nothing else',                             updateDoc(doc(ivy, 'linkRequests/L1_L2'), { fromName: 'X' }), false);
// v37.80 — what became of each request, and who is blocked: households/<hid>/requestLog/<other>.
const logOf = (status, by, extra) => Object.assign({ hid: 'L1', name: 'Coded', code: 'MKN-GGGG-2222', status, at: 1, decidedAt: 2, by }, extra || {});
await check('the owner asked keeps what became of it',       setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('rejected', 'ivy')), true);
await check('…blocks the household',                         setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('blocked', 'ivy')), true);
await check('…accepted and revoked are kept too',            Promise.all([setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('revoked', 'ivy')),
                                                                          setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('accepted', 'ivy'))]), true);
await check('…in her own name only',                         setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('blocked', 'jo')), false);
await check('…with a known answer only',                     setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('maybe', 'ivy')), false);
await check('…about another household, under its own id',    setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('blocked', 'ivy', { hid: 'L3' })), false);
await check('…with the request\'s note (v37.81)',            setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('blocked', 'ivy', { note: 'Hi from Dana' })), true);
await check('…and nothing else in it',                       setDoc(doc(ivy, 'households/L2/requestLog/L1'), logOf('blocked', 'ivy', { phone: 'x' })), false);
await check('a reader of the household reads it',            getDocs(collection(jo, 'households/L2/requestLog')), true);
await check('…but cannot write it',                          setDoc(doc(jo, 'households/L2/requestLog/L1'), logOf('accepted', 'jo')), false);
await check('…nor can a stranger read it',                   getDocs(collection(carol, 'households/L2/requestLog')), false);
await check('…nor the household that asked',                 getDocs(collection(gina, 'households/L2/requestLog')), false);
await check('the owner clears an entry',                     deleteDoc(doc(ivy, 'households/L2/requestLog/L1')), true);
const accept = (db, extra) => { const b = writeBatch(db);
  b.set(doc(db, 'households/L2/links/L1'), { hid: 'L1', name: 'Coded', code: 'MKN-GGGG-2222', at: 1 });
  b.set(doc(db, 'households/L1/links/L2'), { hid: 'L2', name: 'Coded', code: 'MKN-HHHH-3333', at: 1 });
  if (!extra || !extra.keep) b.delete(doc(db, 'linkRequests/L1_L2'));
  return b.commit(); };
await check('a reader of the household asked cannot accept', accept(jo), false);
await check('accepting removes the request in the same batch', accept(ivy, { keep: true }), false);
await check('no link without a request',                     setDoc(doc(ivy, 'households/L2/links/L3'), { hid: 'L3', name: 'X', code: '', at: 1 }), false);
await check('hank, before the link, cannot read L2',         getDoc(doc(hank, 'households/L2/recipes/1')), false);
await check('the owner asked accepts: both halves, one batch', accept(ivy), true);
await check('both households see the link',                  Promise.all([getDocs(collection(hank, 'households/L1/links')), getDocs(collection(jo, 'households/L2/links'))]), true);
await check('a stranger does not',                           getDocs(collection(carol, 'households/L1/links')), false);
await check('nobody changes a link',                         updateDoc(doc(gina, 'households/L1/links/L2'), { name: 'X' }), false);
// v37.81 — two households talking about a link: linkTalk/<a>_<b>/messages (a < b).
const msg = (from, by, extra) => Object.assign({ from, name: 'Coded', text: 'Hello from the next street!', at: 5, by }, extra || {});
await check('the owner writes to the linked household',      setDoc(doc(gina, 'linkTalk/L1_L2/messages/m1'), msg('L1', 'gina')), true);
await check('…and so does anyone in it (Tony)',               setDoc(doc(hank, 'linkTalk/L1_L2/messages/m2'), msg('L1', 'hank')), true);
await check('…and the other household answers',              setDoc(doc(jo, 'linkTalk/L1_L2/messages/m3'), msg('L2', 'jo')), true);
await check('both households read it',                       Promise.all([getDocs(collection(hank, 'linkTalk/L1_L2/messages')), getDocs(collection(jo, 'linkTalk/L1_L2/messages'))]), true);
await check('…a stranger does not',                          getDocs(collection(carol, 'linkTalk/L1_L2/messages')), false);
await check('nobody writes for a household they are not in', setDoc(doc(gina, 'linkTalk/L1_L2/messages/m4'), msg('L2', 'gina')), false);
await check('…or under another household\'s name',           setDoc(doc(gina, 'linkTalk/L1_L2/messages/m4'), msg('L1', 'gina', { name: 'Tony\'s Kitchen' })), false);
await check('…or as someone else',                           setDoc(doc(gina, 'linkTalk/L1_L2/messages/m4'), msg('L1', 'hank')), false);
await check('…or more than 500 characters',                  setDoc(doc(gina, 'linkTalk/L1_L2/messages/m4'), msg('L1', 'gina', { text: 'x'.repeat(501) })), false);
await check('…or anything else in it',                       setDoc(doc(gina, 'linkTalk/L1_L2/messages/m4'), msg('L1', 'gina', { phone: '050' })), false);
await check('…or with the pair the wrong way round',         setDoc(doc(gina, 'linkTalk/L2_L1/messages/m4'), msg('L1', 'gina')), false);
await check('…or to a household with no request or link',    setDoc(doc(gina, 'linkTalk/L1_L3/messages/m4'), msg('L1', 'gina')), false);
await check('a message is never changed',                    updateDoc(doc(gina, 'linkTalk/L1_L2/messages/m1'), { text: 'edited' }), false);
await check('…nor removed',                                  deleteDoc(doc(gina, 'linkTalk/L1_L2/messages/m1')), false);
await check('hank says where he looks from: his household',  setDoc(doc(hank, 'homes/hank'), { hid: 'L1', at: 1 }), true);
await check('…never one he is not in',                       setDoc(doc(hank, 'homes/hank'), { hid: 'L2', at: 1 }), false);
await check('…nor for someone else',                         setDoc(doc(hank, 'homes/jo'), { hid: 'L1', at: 1 }), false);
await check('hank reads L2\'s recipes',                      Promise.all([getDoc(doc(hank, 'households/L2/recipes/1')), getDocs(collection(hank, 'households/L2/recipes'))]), true);
await check('…and its photos',                               getDocs(collection(hank, 'households/L2/photos')), true);
await check('…but writes nothing there',                     setDoc(doc(hank, 'households/L2/recipes/1'), { name: 'Mine now' }), false);
await check('…nor can gina, who owns L1',       setDoc(doc(gina, 'households/L2/recipes/2'), { name: 'X' }), false);
await check('…nor reads its members, settings or chats',     getDocs(collection(hank, 'households/L2/members')), false);
await check('…nor the household itself',                     getDoc(doc(hank, 'households/L2')), false);
await check('…reads its index of recipes (state/meta, v38.65)', getDoc(doc(hank, 'households/L2/state/meta')), true);
await check('…nor any other state',                          getDoc(doc(hank, 'households/L2/state/settings')), false);
await check('…nor writes the index',                         setDoc(doc(hank, 'households/L2/state/meta'), { ids: [1] }), false);
// v38.96 — 🔒 secret recipes: the household's own, never a linked household's
await check('🔒 hank cannot read L2\'s secret recipe',          getDoc(doc(hank, 'households/L2/secretRecipes/3')), false);
await check('…nor list them',                                getDocs(collection(hank, 'households/L2/secretRecipes')), false);
await check('…nor its photo',                                getDoc(doc(hank, 'households/L2/secretPhotos/3')), false);
await check('…nor the secret index',                         getDoc(doc(hank, 'households/L2/state/secretIndex')), false);
await check('…nor write one',                                setDoc(doc(hank, 'households/L2/secretRecipes/4'), { name: 'X' }), false);
await check('jo, in L2, reads the secrets of her own kitchen', Promise.all([getDoc(doc(jo, 'households/L2/secretRecipes/3')),
  getDocs(collection(jo, 'households/L2/secretRecipes')), getDoc(doc(jo, 'households/L2/state/secretIndex'))]), true);
await check('…but, a viewer, writes none',                   setDoc(doc(jo, 'households/L2/secretRecipes/3'), { name: 'Y' }), false);
await check('ivy, its owner, deletes one',                   deleteDoc(doc(ivy, 'households/L2/secretPhotos/3')), true);
// v41.80 — the pictures recipes were read from: the household's own, never a linked household's; each a JPEG that fits a document
const scanPic = (more) => ({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(149990), at: 5, ...more }), SCN = 'households/L2/scans/';
await check('a scan: ivy keeps one, as large as they get',   setDoc(doc(ivy, SCN + 'sabc1234567'), scanPic()), true);
await check('…jo, a viewer in L2, sees it',                  getDoc(doc(jo, SCN + 'sabc1234567')), true);
await check('…but keeps none',                               setDoc(doc(jo, SCN + 'sabc1234568'), scanPic()), false);
await check('…nor removes it',                               deleteDoc(doc(jo, SCN + 'sabc1234567')), false);
await check('…hank, whose kitchen is linked, does not see it', getDoc(doc(hank, SCN + 'sabc1234567')), false);
await check('…nor list them',                                getDocs(collection(hank, 'households/L2/scans')), false);
await check('…it must be a picture',                         setDoc(doc(ivy, SCN + 'sabc1234569'), scanPic({ d: 'https://evil.example/x.jpg' })), false);
await check('…of a size that fits',                          setDoc(doc(ivy, SCN + 'sabc1234569'), scanPic({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(150100) })), false);
await check('…with nothing beside it',                       setDoc(doc(ivy, SCN + 'sabc1234569'), scanPic({ name: 'Soup' })), false);
await check('…under a name of the right kind',               setDoc(doc(ivy, SCN + 'photo'), scanPic()), false);
await check('…ivy removes it',                               deleteDoc(doc(ivy, SCN + 'sabc1234567')), true);
await check('jo, in L2, reads L1\'s recipes too', (async () => { await setDoc(doc(jo, 'homes/jo'), { hid: 'L2', at: 1 });
  await getDoc(doc(jo, 'households/L1/recipes/7')); })(), true);
await check('a household not linked reads nothing', (async () => { await setDoc(doc(kim, 'homes/kim'), { hid: 'L3', at: 1 });
  await getDoc(doc(kim, 'households/L2/recipes/1')); })(), false);
await check('a stranger naming L1 as home is refused',       setDoc(doc(carol, 'homes/carol'), { hid: 'L1', at: 1 }), false);

const byMail = (from, email, by, extra) => Object.assign({ from, fromName: 'Coded', fromCode: { L1: 'MKN-GGGG-2222', L2: 'MKN-HHHH-3333', L3: 'MKN-KKKK-4444' }[from],
  email, via: 'email', by, at: 1 }, extra || {});
await check('an owner asks by e-mail, even a household that takes none through the app',
            setDoc(doc(ivy, 'linkRequests/L2:kim@example.com'), byMail('L2', 'kim@example.com', 'ivy')), true);
await check('…the address written small only',              setDoc(doc(kim, 'linkRequests/L3:Jo@example.com'), byMail('L3', 'Jo@example.com', 'kim')), false);
await check('…under its own name only',                      setDoc(doc(kim, 'linkRequests/L3:x@example.com'), byMail('L3', 'jo@example.com', 'kim')), false);
await check('kim asks jo (who only reads, in L2) by e-mail', setDoc(doc(kim, 'linkRequests/L3:jo@example.com'), byMail('L3', 'jo@example.com', 'kim')), true);
await check('jo finds it',                                   getDocs(query(collection(jo, 'linkRequests'), where('email', '==', 'jo@example.com'))), true);
await check('…not with the address unconfirmed',            getDocs(query(collection(joUnconfirmed, 'linkRequests'), where('email', '==', 'jo@example.com'))), false);
await check('…nor does anyone else',                         getDocs(query(collection(carol, 'linkRequests'), where('email', '==', 'jo@example.com'))), false);
const passOn = (db, to, opts) => { const b = writeBatch(db);
  b.set(doc(db, 'linkRequests/L3_' + to), { from: 'L3', fromName: 'Coded', fromCode: 'MKN-KKKK-4444', to, via: 'email', by: (opts && opts.by) || 'kim', at: 1 });
  if (!(opts && opts.keep)) b.delete(doc(db, 'linkRequests/L3:jo@example.com'));
  return b.commit(); };
await check('jo cannot pass it to a household she is not in', passOn(jo, 'L1'), false);
await check('…nor keep the e-mail one as well',              passOn(jo, 'L2', { keep: true }), false);
await check('…nor say someone else sent it',                 passOn(jo, 'L2', { by: 'ivy' }), false);
await check('jo passes it on to her household',              passOn(jo, 'L2'), true);
await check('…where its owner sees it',                      getDoc(doc(ivy, 'linkRequests/L3_L2')), true);
await check('a stranger cannot withdraw it',                 deleteDoc(doc(carol, 'linkRequests/L3_L2')), false);
await check('the sender withdraws it',                       deleteDoc(doc(kim, 'linkRequests/L3_L2')), true);
await check('the person asked by e-mail may let it go',      deleteDoc(doc(kim, 'linkRequests/L2:kim@example.com')), true);

// v38.74 — Tony, 21 Oct 2026: Tester2 asked Tester1 by e-mail and it never arrived. The copy passed on had to carry
// the asking kitchen's name of the moment (refused once it was renamed), and could not replace a request refused
// before. lena owns L4; max owns L5, where nora reads.
const lena = person('lena'), max = person('max'), nora = person('nora');
await check('v38.74: two more households', (async () => {
  await foundWithCode(lena, 'L4', 'lena', 'MKN-PPPP-5555'); await foundWithCode(max, 'L5', 'max', 'MKN-MMMM-6666');
  await setDoc(doc(max, 'invites/INV-L5'), { hid: 'L5', role: 'viewer', createdBy: 'max', expiresAt: later });
  await join(nora, 'L5', 'nora', 'viewer', 'INV-L5'); })(), true);
const lenaMail = (extra) => setDoc(doc(lena, 'linkRequests/L4:nora@example.com'), Object.assign({ from: 'L4', fromName: 'Coded',
  fromCode: 'MKN-PPPP-5555', email: 'nora@example.com', via: 'email', by: 'lena', at: 2 }, extra || {}));
const noraPasses = (name, at) => { const b = writeBatch(nora);
  b.set(doc(nora, 'linkRequests/L4_L5'), { from: 'L4', fromName: name, fromCode: 'MKN-PPPP-5555', to: 'L5', via: 'email', by: 'lena', at: at || 2 });
  b.delete(doc(nora, 'linkRequests/L4:nora@example.com')); return b.commit(); };
await check('lena asks nora by e-mail',                       lenaMail(), true);
await check('…then renames her kitchen',                      updateDoc(doc(lena, 'households/L4'), { name: 'Lena\'s Kitchen' }), true);
await check('nora cannot pass it on under a name of her own', noraPasses('Somebody Else'), false);
await check('…but passes it on under the name it was asked with', noraPasses('Coded'), true);
await check('max refuses it',                                 updateDoc(doc(max, 'linkRequests/L4_L5'), { declined: true }), true);
await check('lena asks nora by e-mail again',                 lenaMail({ fromName: 'Lena\'s Kitchen', at: 3 }), true);
await check('nora passes it on over the refused one: waiting again', (async () => {
  await noraPasses('Lena\'s Kitchen', 3);
  if ((await getDoc(doc(max, 'linkRequests/L4_L5'))).data().declined) throw new Error('still refused'); })(), true);
await check('…but not over one still waiting',                (async () => { await lenaMail({ fromName: 'Lena\'s Kitchen', at: 4 });
  await noraPasses('Lena\'s Kitchen', 4); })(), false);
await check('…she lets that one go instead',                  deleteDoc(doc(nora, 'linkRequests/L4:nora@example.com')), true);
await check('max refuses and blocks L4', (async () => {
  await updateDoc(doc(max, 'linkRequests/L4_L5'), { declined: true });
  await setDoc(doc(max, 'households/L5/requestLog/L4'), { hid: 'L4', name: 'Lena\'s Kitchen', code: 'MKN-PPPP-5555', status: 'blocked', at: 3, decidedAt: 5, by: 'max' }); })(), true);
await check('lena may still ask by e-mail (she is not told)', lenaMail({ fromName: 'Lena\'s Kitchen', at: 6 }), true);
await check('…but it is not passed on over the block',       noraPasses('Lena\'s Kitchen', 6), false);
const lenaCode = (at, extra) => setDoc(doc(lena, 'linkRequests/L4_L5'), Object.assign({ from: 'L4', fromName: 'Lena\'s Kitchen', fromCode: 'MKN-PPPP-5555', to: 'L5', via: 'code', by: 'lena', at }, extra || {}));
await check('…nor asked afresh by identifier',                lenaCode(7), false);
await check('max unblocks (the log says rejected again)',     updateDoc(doc(max, 'households/L5/requestLog/L4'), { status: 'rejected', decidedAt: 8 }), true);
await check('lena asks afresh by identifier: waiting again',  lenaCode(9), true);
await check('…not over one still waiting',                    lenaCode(10), false);
await check('max refuses it once more',                       updateDoc(doc(max, 'linkRequests/L4_L5'), { declined: true }), true);
await check('nobody else asks afresh in her name',            setDoc(doc(carol, 'linkRequests/L4_L5'), { from: 'L4', fromName: 'Lena\'s Kitchen', fromCode: 'MKN-PPPP-5555', to: 'L5', via: 'code', by: 'carol', at: 11 }), false);
await check('nora lets the e-mail one left over the block go', deleteDoc(doc(nora, 'linkRequests/L4:nora@example.com')), true);
await check('…nor does nora without a request by e-mail',     noraPasses('Lena\'s Kitchen', 11), false);
await check('…nor under an old name',                         lenaCode(12, { fromName: 'Coded' }), false);
await check('…nor as refused',                                lenaCode(12, { declined: true }), false);
await check('…nor towards another household',                 lenaCode(12, { to: 'L1' }), false);

// v38.78 — the household talking among itself: households/<hid>/talk/<id> { by, name, text, at, to: 'all' | uid },
// with households/<hid>/talkIds/<id> = {} in the same batch. In L5: max (owner), nora and otto (readers).
const otto = person('otto');
await check('v38.78: otto joins L5 too', join(otto, 'L5', 'otto', 'viewer', 'INV-L5'), true);
const famMsg = (by, to, extra) => Object.assign({ by, name: by, text: 'Dinner at 7?', at: 5, to }, extra || {});
const famSend = (db, id, data, opts) => { const b = writeBatch(db);
  b.set(doc(db, 'households/L5/talk/' + id), data);
  if (!(opts && opts.noIndex)) b.set(doc(db, 'households/L5/talkIds/' + id), (opts && opts.index) || {});
  return b.commit(); };
await check('nora (a reader) writes to everyone in her household', famSend(nora, 'f1', famMsg('nora', 'all')), true);
await check('…not without its id beside it',                  famSend(nora, 'f2', famMsg('nora', 'all'), { noIndex: true }), false);
await check('…nor with anything in the id\'s document',       famSend(nora, 'f3', famMsg('nora', 'all'), { index: { text: 'x' } }), false);
await check('…nor in someone else\'s name',                   famSend(nora, 'f4', famMsg('max', 'all')), false);
await check('…nor to someone outside the household',          famSend(nora, 'f5', famMsg('nora', 'lena')), false);
await check('…nor to herself',                                famSend(nora, 'f6', famMsg('nora', 'nora')), false);
await check('…nor longer than 500 characters',                famSend(nora, 'f7', famMsg('nora', 'all', { text: 'x'.repeat(501) })), false);
await check('…nor with anything else in it',                  famSend(nora, 'f8', famMsg('nora', 'all', { phone: '1' })), false);
await check('a stranger does not write to L5',                (() => { const b = writeBatch(carol);
  b.set(doc(carol, 'households/L5/talk/f9'), famMsg('carol', 'all')); b.set(doc(carol, 'households/L5/talkIds/f9'), {}); return b.commit(); })(), false);
await check('nora writes to max alone (1-to-1)',               famSend(nora, 'g1', famMsg('nora', 'max', { text: 'Just between us' })), true);
await check('nora writes to otto alone',                       famSend(nora, 'g2', famMsg('nora', 'otto', { text: 'Hi Otto' })), true);
const famQ = (db, f, v) => getDocs(query(collection(db, 'households/L5/talk'), where(f, '==', v)));
await check('everyone in L5 reads the messages to everyone',  Promise.all([famQ(max, 'to', 'all'), famQ(otto, 'to', 'all')]), true);
await check('…a linked or other household does not',          famQ(lena, 'to', 'all'), false);
await check('max reads what is written to him',               famQ(max, 'to', 'max'), true);
await check('nora reads what she wrote',                      famQ(nora, 'by', 'nora'), true);
await check('otto does not read what is written to max',      famQ(otto, 'to', 'max'), false);
await check('…nor what nora wrote (to anyone)',               famQ(otto, 'by', 'nora'), false);
await check('…nor the whole conversation',                    getDocs(collection(otto, 'households/L5/talk')), false);
await check('…nor one 1-to-1 message by its id',              getDoc(doc(otto, 'households/L5/talk/g1')), false);
await check('nobody changes a message',                       updateDoc(doc(nora, 'households/L5/talk/f1'), { text: 'changed' }), false);
await check('nora cannot delete one',                         deleteDoc(doc(nora, 'households/L5/talk/f1')), false);
await check('the ids alone are listed by anyone in it',       getDocs(collection(otto, 'households/L5/talkIds')), true);
await check('…not by a stranger',                             getDocs(collection(carol, 'households/L5/talkIds')), false);
await check('the owner deletes a 1-to-1 message he cannot read, and its id (deleting the household)', (async () => {
  const b = writeBatch(max); b.delete(doc(max, 'households/L5/talk/g2')); b.delete(doc(max, 'households/L5/talkIds/g2')); await b.commit(); })(), true);
await check('…and reads what was written to him by its id',   getDoc(doc(max, 'households/L5/talk/g1')), true);
await check('…but not nora\'s message to otto, by its id',    famSend(nora, 'g3', famMsg('nora', 'otto')).then(() => getDoc(doc(max, 'households/L5/talk/g3'))), false);

// v40.05 — the Work Planner: households/<hid>/planner/current, written by anyone in the household (readers too).
const plan = (by, extra) => Object.assign({ items: [{ id: 'p1', kind: 'manual', name: 'Soup', blocks: [{ k: 'w', m: 20, s: '' }] }],
  cooks: 1, proposed: false, by, at: 7, maps: {} }, extra || {});
await check('v40.05: otto (a reader) writes the household\'s plan',  setDoc(doc(otto, 'households/L5/planner/current'), plan('otto')), true);
await check('…and everyone in L5 reads it',                     Promise.all([getDoc(doc(max, 'households/L5/planner/current')), getDoc(doc(nora, 'households/L5/planner/current'))]), true);
await check('…nora changes it (two cooks, proposed)',           setDoc(doc(nora, 'households/L5/planner/current'), plan('nora', { cooks: 2, proposed: true })), true);
await check('…not in someone else\'s name',                     setDoc(doc(nora, 'households/L5/planner/current'), plan('max')), false);
await check('…not under another name than current',             setDoc(doc(nora, 'households/L5/planner/other'), plan('nora')), false);
await check('…not three cooks',                                 setDoc(doc(nora, 'households/L5/planner/current'), plan('nora', { cooks: 3 })), false);
await check('…not more than 12 dishes',                         setDoc(doc(nora, 'households/L5/planner/current'), plan('nora', { items: Array.from({ length: 13 }, (x, i) => ({ id: 'p' + i })) })), false);
await check('…not with anything else in it',                    setDoc(doc(nora, 'households/L5/planner/current'), plan('nora', { phone: '1' })), false);
// …and the kitchen's equipment, asked once and kept with the plan
const kit = (n, custom) => ({ n: n || { stove: 4, oven: 1 }, custom: custom || [{ id: 'c1', name: 'Wok burner', n: 1 }], asked: true });
await check('…with the kitchen\'s equipment',                    setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: kit() })), true);
await check('…not seven pieces of its own',                     setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: kit(null, Array.from({ length: 7 }, (x, i) => ({ id: 'c' + i, name: 'x', n: 1 }))) })), false);
await check('…not anything else under equipment',               setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: Object.assign(kit(), { note: 'x' }) })), false);
await check('…not equipment that is not a map',                 setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: 'four burners' })), false);
await check('…with what the household took away itself',      setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: Object.assign(kit(), { no: ['sousvide', '~food dehydrator'] }) })), true);
await check('…not more than 20 of those',                       setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: Object.assign(kit(), { no: Array.from({ length: 21 }, (x, i) => '~x' + i) }) })), false);
await check('…a list of them, not one',                         setDoc(doc(otto, 'households/L5/planner/current'), plan('otto', { res: Object.assign(kit(), { no: 'sousvide' }) })), false);
await check('a stranger neither reads nor writes it',           Promise.all([getDoc(doc(carol, 'households/L5/planner/current'))]), false);
await check('…nor writes it',                                   setDoc(doc(carol, 'households/L5/planner/current'), plan('carol')), false);
await check('another household (lena\'s) does not read it',   getDoc(doc(lena, 'households/L5/planner/current')), false);
await check('a reader does not delete it',                      deleteDoc(doc(otto, 'households/L5/planner/current')), false);
await check('the owner deletes it (deleting the household)',    deleteDoc(doc(max, 'households/L5/planner/current')), true);
// v41.37 — 📅 the weekly meal plan: households/<hid>/planner/meals, each change merged in by its dish's id, by anyone in it.
const dish = (d, n) => ({ d, n, r: '', f: '', e: '', s: 4, x: 1, o: 1 });
await check('v41.37: otto (a reader) plans a dish',              setDoc(doc(otto, 'households/L5/planner/meals'), { items: { maaaa1: dish('2026-12-28', 'Soup') }, by: 'otto', at: 1 }, { merge: true }), true);
await check('…nora adds hers at the same time',                  setDoc(doc(nora, 'households/L5/planner/meals'), { items: { mbbbb1: dish('2026-12-28', 'Salad') }, by: 'nora', at: 2 }, { merge: true }), true);
await check('…and both are there',                               getDoc(doc(max, 'households/L5/planner/meals')).then(d => { if (Object.keys(d.data().items).sort().join() !== 'maaaa1,mbbbb1') throw new Error('lost one'); }), true);
await check('…one is taken out, the other stays',                setDoc(doc(nora, 'households/L5/planner/meals'), { items: { maaaa1: deleteField() }, by: 'nora', at: 3 }, { merge: true })
  .then(() => getDoc(doc(max, 'households/L5/planner/meals'))).then(d => { if (Object.keys(d.data().items).join() !== 'mbbbb1') throw new Error('not that one alone'); }), true);
await check('…not in someone else\'s name',                       setDoc(doc(nora, 'households/L5/planner/meals'), { items: {}, by: 'max', at: 4 }, { merge: true }), false);
await check('…not with anything else in it',                     setDoc(doc(nora, 'households/L5/planner/meals'), { items: {}, by: 'nora', at: 4, phone: '1' }, { merge: true }), false);
await check('v41.40: three months of history fit',               setDoc(doc(nora, 'households/L5/planner/meals'), { items: Object.fromEntries(Array.from({ length: 600 }, (x, i) => [(i % 2 ? 'h' : 'm') + 'cccc' + i.toString(36), Object.assign(dish('2026-10-01', 'A dish with quite a long name, as people do write them'), i % 2 ? { c: 1798400000000 } : {})])), by: 'nora', at: 4 }), true);
await check('…not more than 600 dishes',                         setDoc(doc(nora, 'households/L5/planner/meals'), { items: Object.fromEntries(Array.from({ length: 601 }, (x, i) => ['mcccc' + i.toString(36), dish('2026-12-29', 'x')])), by: 'nora', at: 4 }), false);
await check('…the Work Planner\'s document takes no meal plan',   setDoc(doc(nora, 'households/L5/planner/current'), { items: {}, by: 'nora', at: 4 }), false);
// v41.73 — 🚒 the kitchen's own advice of the fire brigade: planner/fire, like the meal plan
const fire = (by, more) => ({ items: { aabc1234567: { n: 'The rolls came out flat', f: 'oven', s: ['Toast them.'], k: '', p: 'note', w: by, at: 5 } }, by, at: 5, ...more }), FIREP = 'households/L5/planner/fire';
await check('a member adds an advice to the fire brigade',        setDoc(doc(nora, FIREP), fire('nora')), true);
await check('…a reader reads it',                                 getDoc(doc(otto, FIREP)), true);
await check('…another one is merged in, the first is still there', setDoc(doc(otto, FIREP), { items: { fabc1234567: { t: 'Grandma\'s corner', c: 0, at: 6 } }, by: 'otto', at: 6 }, { merge: true })
  .then(() => getDoc(doc(nora, FIREP))).then(d => { if (Object.keys(d.data().items).length !== 2) throw new Error(JSON.stringify(d.data())); }), true);
await check('…not in another person\'s name',                     setDoc(doc(nora, FIREP), fire('olga')), false);
await check('…nor with a field of its own',                       setDoc(doc(nora, FIREP), fire('nora', { x: 1 })), false);
await check('…nor without end',                                   setDoc(doc(nora, FIREP), fire('nora', { items: Object.fromEntries(Array.from({ length: 201 }, (_, i) => ['a' + i, 1])) })), false);
await check('…nobody outside reads it',                           getDoc(doc(nobody, FIREP)), false);
await check('…or writes it',                                      setDoc(doc(nobody, FIREP), fire('nobody')), false);
// v41.76 — 🦉 the kitchen's own questions of the wise owl: planner/why, by the same rule
const why = (by, more) => ({ items: { qabc1234567: { n: 'Why do we warm the plates?', f: 'side', s: 'A cold plate cools the food.', m: 'warm the plates', w: by, at: 5 } }, by, at: 5, ...more }), WHYP = 'households/L5/planner/why';
await check('a member adds a question to the wise owl',           setDoc(doc(nora, WHYP), why('nora')), true);
await check('…a reader reads it, and adds one',                   getDoc(doc(otto, WHYP)).then(() => setDoc(doc(otto, WHYP), { items: { qabc7654321: { n: 'Why candles?', f: 'side', s: 'They are pretty.', m: '', w: 'otto', at: 6 } }, by: 'otto', at: 6 }, { merge: true })), true);
await check('…not in another person\'s name',                     setDoc(doc(nora, WHYP), why('olga')), false);
await check('…nor with a field of its own',                       setDoc(doc(nora, WHYP), why('nora', { x: 1 })), false);
await check('…nor without end',                                   setDoc(doc(nora, WHYP), why('nora', { items: Object.fromEntries(Array.from({ length: 201 }, (_, i) => ['q' + i, 1])) })), false);
await check('…nobody outside reads it',                           getDoc(doc(nobody, WHYP)), false);
await check('…or writes it',                                      setDoc(doc(nobody, WHYP), why('nobody')), false);
// v41.67 — 🏺 slow projects: planner/slow like the meal plan; their photos beside it, for the kitchen's people only.
const slow = (by, more) => ({ items: { pabc123: { n: 'Biltong', k: 'dry', at: 5 } }, by, at: 5, ...more }), SLOWP = 'households/L5/planner/slow', SPH = 'households/L5/slowPhotos/';
const snap = (more) => ({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(20000), at: 5, ...more });
await check('a member writes the slow projects',                  setDoc(doc(nora, SLOWP), slow('nora')), true);
await check('…and reads them',                                    getDoc(doc(nora, SLOWP)), true);
await check('…not in another person\'s name',                     setDoc(doc(nora, SLOWP), slow('olga')), false);
await check('…nor with a field of its own',                       setDoc(doc(nora, SLOWP), slow('nora', { x: 1 })), false);
await check('…nor without end',                                   setDoc(doc(nora, SLOWP), slow('nora', { items: Object.fromEntries(Array.from({ length: 701 }, (_, i) => ['e' + i, 1])) })), false);
await check('…nobody outside reads them',                         getDoc(doc(nobody, SLOWP)), false);
await check('…or writes them',                                    setDoc(doc(nobody, SLOWP), slow('nobody')), false);
await check('a member adds a photo to a project',                 setDoc(doc(nora, SPH + 'xabc12345'), snap()), true);
await check('…reads it',                                          getDoc(doc(nora, SPH + 'xabc12345')), true);
await check('…it must be a picture',                              setDoc(doc(nora, SPH + 'xabc12346'), snap({ d: 'https://evil.example/x.jpg' })), false);
await check('…of a sensible size',                                setDoc(doc(nora, SPH + 'xabc12347'), snap({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(60000) })), false);
await check('…and nothing beside it',                             setDoc(doc(nora, SPH + 'xabc12348'), snap({ by: 'nora' })), false);
await check('…under a name of the right kind',                    setDoc(doc(nora, SPH + 'photo'), snap()), false);
await check('…nobody outside sees it',                            getDoc(doc(nobody, SPH + 'xabc12345')), false);
await check('…or removes it',                                     deleteDoc(doc(nobody, SPH + 'xabc12345')), false);
await check('…a member removes it',                               deleteDoc(doc(nora, SPH + 'xabc12345')), true);
// v41.46 — 🛒 the shopping list: planner/shop says where it is; shopLists/<key> is read and changed by whoever has the key, signed in or not.
const thing = (n, t) => ({ n, a: '', d: '', t: t || 0, o: 1, k: 0, f: '' }), K1 = 'k'.repeat(40), K2 = 'm'.repeat(40), D1 = 'd'.repeat(40), D2 = 'e'.repeat(40);
const at5 = (by, more) => ({ key: K1, by, at: 5, ...more }), list5 = (more) => ({ hid: 'L5', items: { iaaaa1: thing('Milk') }, at: 1, ...more });
await check('v41.46: otto (a reader) makes the kitchen\'s list',     setDoc(doc(otto, 'shopLists/' + K1), list5()), true);
await check('…and says where it is',                             setDoc(doc(otto, 'households/L5/planner/shop'), at5('otto')), true);
await check('…nora finds it there',                              getDoc(doc(nora, 'households/L5/planner/shop')), true);
await check('…not in someone else\'s name',                       setDoc(doc(nora, 'households/L5/planner/shop'), at5('max')), false);
await check('…not a key that could be guessed',                  setDoc(doc(nora, 'households/L5/planner/shop'), at5('nora', { key: 'milk' })), false);
await check('…not with the list itself in it',                   setDoc(doc(nora, 'households/L5/planner/shop'), at5('nora', { items: {} })), false);
await check('…a stranger does not learn where it is',            getDoc(doc(carol, 'households/L5/planner/shop')), false);
await check('…nor does somebody who is not signed in',           getDoc(doc(nobody, 'households/L5/planner/shop')), false);
await check('with the key, nobody signed in: the list is read',  getDoc(doc(nobody, 'shopLists/' + K1)), true);
await check('…bread is put on it, the milk is still there',      setDoc(doc(nobody, 'shopLists/' + K1), { items: { ibbbb1: thing('Bread') }, at: 2 }, { merge: true })
  .then(() => getDoc(doc(max, 'shopLists/' + K1))).then(d => { if (Object.keys(d.data().items).sort().join() !== 'iaaaa1,ibbbb1' || d.data().hid !== 'L5') throw new Error(JSON.stringify(d.data())); }), true);
await check('…the order alone: every thing is still there',      setDoc(doc(nobody, 'shopLists/' + K1), { deps: ['bakery', 'dairy'], at: 4 }, { merge: true })
  .then(() => getDoc(doc(max, 'shopLists/' + K1))).then(d => { const x = d.data(); if (Object.keys(x.items).length !== 2 || x.deps[0] !== 'bakery') throw new Error(JSON.stringify(x)); }), true);
await check('…it stays that kitchen\'s',                          setDoc(doc(nobody, 'shopLists/' + K1), { hid: 'L6', at: 4 }, { merge: true }), false);
await check('…not with anything else in it',                     setDoc(doc(nobody, 'shopLists/' + K1), { at: 4, phone: '1' }, { merge: true }), false);
await check('…not more than 600 things',                         setDoc(doc(nobody, 'shopLists/' + K1), list5({ items: Object.fromEntries(Array.from({ length: 601 }, (x, i) => ['icccc' + i.toString(36), thing('x')])) })), false);
await check('…all twenty-four departments in their order',       setDoc(doc(nobody, 'shopLists/' + K1), { deps: Array.from({ length: 24 }, (x, i) => 'd' + i), at: 4 }, { merge: true }), true);
await check('…no list of departments longer than forty',         setDoc(doc(nobody, 'shopLists/' + K1), { deps: Array.from({ length: 41 }, (x, i) => 'd' + i), at: 4 }, { merge: true }), false);
await check('v41.73: a department of the kitchen\'s own',            setDoc(doc(nobody, 'shopLists/' + K1), { own: { ownabc12345: { n: 'Cheese counter', e: '🧀', c: '#00B4B4', o: 4 }, owndef12345: { n: 'Bulk', e: '🥜', c: '#4B0F87', o: 5 } }, at: 4 }, { merge: true }), true);
await check('…one alone is changed, one alone is taken out',      setDoc(doc(nobody, 'shopLists/' + K1), { own: { ownabc12345: { n: 'Delicatessen' }, owndef12345: deleteField() }, at: 4 }, { merge: true })
  .then(() => getDoc(doc(max, 'shopLists/' + K1))).then(d => { const x = d.data(); if (Object.keys(x.own).join() !== 'ownabc12345' || x.own.ownabc12345.n !== 'Delicatessen' || x.own.ownabc12345.e !== '🧀' || Object.keys(x.items).length !== 2) throw new Error(JSON.stringify(x)); }), true);
await check('…not more than forty of them',                       setDoc(doc(nobody, 'shopLists/' + K1), { own: Object.fromEntries(Array.from({ length: 41 }, (x, i) => ['ownxxxx' + i, { n: 'x' }])), at: 4 }, { merge: true }), false);
await check('…not deleted by whoever has the key',               deleteDoc(doc(nobody, 'shopLists/' + K1)), false);
await check('nobody signed in makes no list of their own',       setDoc(doc(nobody, 'shopLists/' + K2), list5()), false);
await check('…nor a stranger one for this kitchen',              setDoc(doc(carol, 'shopLists/' + K2), list5()), false);
await check('…nor anyone under a short name',                    setDoc(doc(nora, 'shopLists/milk'), list5()), false);
await check('the lists cannot be listed',                        getDocs(collection(nora, 'shopLists')), false);
await check('…not even one\'s own kitchen\'s',                     getDocs(query(collection(nora, 'shopLists'), where('hid', '==', 'L5'))), false);
// a photo of a thing on it
const pic = (more) => ({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(20000), at: 5, ...more }), PH = 'shopLists/' + K1 + '/photos/';
await check('a photo of the milk, with the key alone',           setDoc(doc(nobody, PH + 'xabc12345'), pic()), true);
await check('…it is seen',                                       getDoc(doc(nobody, PH + 'xabc12345')), true);
await check('…not larger than a small photo',                    setDoc(doc(nobody, PH + 'xabc12346'), pic({ d: 'data:image/jpeg;base64,' + 'QUJD'.repeat(50001) })), false);
await check('…not anything but a JPEG',                          setDoc(doc(nobody, PH + 'xabc12346'), pic({ d: 'data:text/html;base64,QUJD' })), false);
await check('…not with a tag at its end',                        setDoc(doc(nobody, PH + 'xabc12346'), pic({ d: 'data:image/jpeg;base64,QUJD"><b>' })), false);
await check('…not with anything else in it',                     setDoc(doc(nobody, PH + 'xabc12346'), pic({ where: 'x' })), false);
await check('…not under another name',                           setDoc(doc(nobody, PH + 'photo1'), pic()), false);
await check('…not under a list that is not there',               setDoc(doc(nobody, 'shopLists/' + K2 + '/photos/xabc12345'), pic()), false);
await check('…the photos are listed for the kitchen\'s people',   getDocs(collection(nora, PH.slice(0, -1))), true);
await check('…and for nobody else',                              getDocs(collection(nobody, PH.slice(0, -1))), false);
await check('…and taken away',                                   deleteDoc(doc(nobody, PH + 'xabc12345')), true);
// the doors: one person's icon, open while that person is in the kitchen
const door = (uid, more) => ({ hid: 'L5', uid, key: K1, at: 6, ...more });
await check('nora makes the address of her icon',                setDoc(doc(nora, 'shopDoors/' + D1), door('nora')), true);
await check('…not one for otto',                                 setDoc(doc(nora, 'shopDoors/' + D2), door('otto')), false);
await check('…a stranger none for this kitchen',                 setDoc(doc(carol, 'shopDoors/' + D2), door('carol')), false);
await check('otto makes his',                                    setDoc(doc(otto, 'shopDoors/' + D2), door('otto')), true);
await check('through it, nobody signed in: the key',             getDoc(doc(nobody, 'shopDoors/' + D1)).then(d => { if (d.data().key !== K1) throw new Error('no key'); }), true);
await check('…a door that is not there does not open',           getDoc(doc(nobody, 'shopDoors/' + 'f'.repeat(40))), false);
await check('…nobody without an account leads it elsewhere',     setDoc(doc(nobody, 'shopDoors/' + D1), { key: K2, at: 7 }, { merge: true }), false);
await check('nora finds her own doors',                          getDocs(query(collection(nora, 'shopDoors'), where('hid', '==', 'L5'), where('uid', '==', 'nora'))), true);
await check('…not the others\'',                                  getDocs(query(collection(nora, 'shopDoors'), where('hid', '==', 'L5'))), false);
await check('max (the owner) finds all of them',                 getDocs(query(collection(max, 'shopDoors'), where('hid', '==', 'L5'))).then(s => { if (s.size !== 2) throw new Error(s.size + ' doors'); }), true);
await check('…leads one to the list\'s new key',                  setDoc(doc(max, 'shopDoors/' + D1), { key: K2, at: 8 }, { merge: true }), true);
await check('…but not to another person',                        setDoc(doc(max, 'shopDoors/' + D1), { uid: 'max', at: 8 }, { merge: true }), false);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'shopDoors/' + 'g'.repeat(40)), door('gone')); });
await check('the door of somebody who left does not open',       getDoc(doc(nobody, 'shopDoors/' + 'g'.repeat(40))), false);
await check('…and max closes it',                                deleteDoc(doc(max, 'shopDoors/' + 'g'.repeat(40))), true);
await check('otto closes his own',                               deleteDoc(doc(otto, 'shopDoors/' + D2)), true);
await check('…not nora\'s',                                       deleteDoc(doc(otto, 'shopDoors/' + D1)), false);
// v41.56 — several lists: the first one names the others; whoever has its key makes and names them, only the owner and the admins remove one
const K3 = 'p'.repeat(40), K4 = 'q'.repeat(40), LN = (n, k) => ({ n, e: '🔨', k, o: 1, c: 0 }), under = (more) => ({ hid: 'L5', of: K1, at: 9, ...more });
await check('v41.56: with the key, nobody signed in: a second list',  setDoc(doc(nobody, 'shopLists/' + K3), under()), true);
await check('…and its name on the first one',                    setDoc(doc(nobody, 'shopLists/' + K1), { lists: { lhard1: LN('Hardware store', K3) }, at: 9 }, { merge: true }), true);
await check('…both things on the first one are still there',     getDoc(doc(nobody, 'shopLists/' + K1)).then(d => { if (Object.keys(d.data().items).length !== 2 || d.data().lists.lhard1.k !== K3) throw new Error(JSON.stringify(d.data())); }), true);
await check('…nothing is put on another kitchen\'s first one',    setDoc(doc(nobody, 'shopLists/' + K4), under({ hid: 'L6' })), false);
await check('…nor under one that is not there',                  setDoc(doc(nobody, 'shopLists/' + K4), under({ of: K4 })), false);
await check('…nor under one that is itself another one\'s',       setDoc(doc(nobody, 'shopLists/' + K4), under({ of: K3 })), false);
await check('…without saying whose it is under, not signed in',  setDoc(doc(nobody, 'shopLists/' + K4), list5()), false);
await check('…a screw is put on the second one',                 setDoc(doc(nobody, 'shopLists/' + K3), { items: { icccc1: thing('Screws') }, at: 9 }, { merge: true }), true);
await check('…it stays under its first one',                     setDoc(doc(nobody, 'shopLists/' + K3), { of: K2, at: 9 }, { merge: true }), false);
await check('v41.73: …and no departments: they stand on the first', setDoc(doc(nobody, 'shopLists/' + K3), { own: { ownabc12345: { n: 'x' } }, at: 9 }, { merge: true }), false);
await check('…and names no others itself',                       setDoc(doc(nobody, 'shopLists/' + K3), { lists: {}, at: 9 }, { merge: true }), false);
await check('otto (a reader) names it anew',                     setDoc(doc(otto, 'shopLists/' + K1), { lists: { lhard1: { n: 'IKEA', e: '🪑' } }, at: 9 }, { merge: true })
  .then(() => getDoc(doc(otto, 'shopLists/' + K1))).then(d => { const x = d.data().lists.lhard1; if (x.n !== 'IKEA' || x.k !== K3) throw new Error(JSON.stringify(x)); }), true);
const gone1 = { lists: { lhard1: deleteField() }, at: 9 };
await check('nobody removes it with the key alone',              setDoc(doc(nobody, 'shopLists/' + K1), gone1, { merge: true }), false);
await check('…nor nora (she writes recipes)',                    setDoc(doc(nora, 'shopLists/' + K1), gone1, { merge: true }), false);
await check('…nor by leaving all of them out',                   setDoc(doc(nora, 'shopLists/' + K1), list5()), false);
await check('…nor the list itself',                              deleteDoc(doc(nora, 'shopLists/' + K3)), false);
const askL = (by, more) => ({ by, name: '', what: 'list', rid: 'lhard1', puid: '', title: 'IKEA', at: 9, door: D1, ...more });
await check('nora asks for it, signed in',                       setDoc(doc(nora, 'households/L5/deleteAsks/nora_lhard1'), { by: 'nora', name: 'Nora', what: 'list', rid: 'lhard1', puid: '', title: 'IKEA', at: 9 }), true);
await check('…withdraws it',                                     deleteDoc(doc(nora, 'households/L5/deleteAsks/nora_lhard1')), true);
await check('…and asks from her icon, nobody signed in',         setDoc(doc(nobody, 'households/L5/deleteAsks/nora_lhard1'), askL('nora')), true);
await check('…once: the one that waits is not written over',     setDoc(doc(nobody, 'households/L5/deleteAsks/nora_lhard1'), askL('nora', { title: 'x' })), false);
await check('…not in otto\'s name',                              setDoc(doc(nobody, 'households/L5/deleteAsks/otto_lhard1'), askL('otto')), false);
await check('…not under a name of its own',                      setDoc(doc(nobody, 'households/L5/deleteAsks/another'), askL('nora')), false);
await check('…not for a recipe',                                 setDoc(doc(nobody, 'households/L5/deleteAsks/nora_12'), askL('nora', { what: 'recipe', rid: '12' })), false);
await check('…not in another kitchen',                           setDoc(doc(nobody, 'households/L6/deleteAsks/nora_lhard1'), askL('nora')), false);
await check('…not through a door that is not there',             setDoc(doc(nobody, 'households/L5/deleteAsks/nora_lhard2'), askL('nora', { rid: 'lhard2', door: 'z'.repeat(40) })), false);
await check('…and reads nobody\'s requests',                     getDoc(doc(nobody, 'households/L5/deleteAsks/nora_lhard1')), false);
await check('max (the owner) reads it',                          getDoc(doc(max, 'households/L5/deleteAsks/nora_lhard1')), true);
await check('…removes the list: its name and itself together',   (() => { const b = writeBatch(max); b.set(doc(max, 'shopLists/' + K1), gone1, { merge: true }); b.delete(doc(max, 'shopLists/' + K3)); b.delete(doc(max, 'households/L5/deleteAsks/nora_lhard1')); return b.commit(); })()
  .then(() => getDoc(doc(max, 'shopLists/' + K1))).then(d => { const x = d.data(); if (!x.lists || Object.keys(x.lists).length || Object.keys(x.items).length !== 2) throw new Error(JSON.stringify(x)); }), true);
await check('nora does not delete the first list',               deleteDoc(doc(nora, 'shopLists/' + K1)), false);
await check('…max moves it (deletes the old one)',               deleteDoc(doc(max, 'shopLists/' + K1)), true);
await check('a stranger does not read the meal plan',            getDoc(doc(carol, 'households/L5/planner/meals')), false);
await check('…nor write it',                                     setDoc(doc(carol, 'households/L5/planner/meals'), { items: {}, by: 'carol', at: 4 }, { merge: true }), false);

const unlink = (db) => { const b = writeBatch(db);
  b.delete(doc(db, 'households/L1/links/L2')); b.delete(doc(db, 'households/L2/links/L1')); return b.commit(); };
await check('a reader cannot remove the link',               unlink(hank), false);
await check('either owner removes it, both halves at once',  unlink(gina), true);
await check('…and hank reads L2 no more',                    getDoc(doc(hank, 'households/L2/recipes/1')), false);

console.log('The management app, last seen and referrals (v37.58)');
// alice is the app's owner here ({{APP_ADMINS}}).
await check('the app\'s owner lists every household',          getDocs(collection(alice, 'households')), true);
await check('…nobody else may',                                 getDocs(collection(carol, 'households')), false);
await check('…every member of every household',                 getDocs(collectionGroup(alice, 'members')), true);
await check('…every link',                                      getDocs(collectionGroup(alice, 'links')), true);
await check('…but nobody else every link',                      getDocs(collectionGroup(carol, 'links')), false);
await check('…every link request',                              getDocs(collection(alice, 'linkRequests')), true);
await check('…but nobody else every request',                   getDocs(collection(carol, 'linkRequests')), false);
await check('…and NOT their recipes',                           getDocs(collection(alice, 'households/L2/recipes')), false);
await check('…nor their photos',                                getDocs(collection(alice, 'households/L2/photos')), false);
await check('an unconfirmed owner\'s address is not enough',
            getDocs(collection(person('alice2', { email: 'alice@example.com', email_verified: false }), 'households')), false);
await check('a member notes when they last opened the app',     updateDoc(doc(hank, 'households/L1/members/hank'), { lastSeen: Date.now() }), true);
await check('…a number only',                                   updateDoc(doc(hank, 'households/L1/members/hank'), { lastSeen: 'today' }), false);
await check('…and nothing else with it',                        updateDoc(doc(hank, 'households/L1/members/hank'), { lastSeen: 5, role: 'admin' }), false);
await check('…only on their own membership',                    updateDoc(doc(hank, 'households/L1/members/gina'), { lastSeen: 5 }), false);
// v37.83 — and that they agreed to the terms.
await check('a member records agreeing to the terms',          updateDoc(doc(hank, 'households/L1/members/hank'), { termsAt: Date.now(), termsVersion: '1.1' }), true);
await check('…as a date and a version only',                   updateDoc(doc(hank, 'households/L1/members/hank'), { termsAt: 'yes', termsVersion: '1.1' }), false);
await check('…and nothing else with it',                       updateDoc(doc(hank, 'households/L1/members/hank'), { termsAt: 5, role: 'owner' }), false);
await check('…only on their own membership',                   updateDoc(doc(hank, 'households/L1/members/gina'), { termsAt: 5, termsVersion: '1.1' }), false);
await check('a household founded through a share link says whose', (() => { const b = writeBatch(frank);
  b.set(doc(frank, 'households/R1'), { name: 'Referred', ownerUid: 'frank', createdAt: 1, referredBy: 'MKN-GGGG-2222' });
  b.set(doc(frank, 'households/R1/members/frank'), { uid: 'frank', role: 'owner', email: 'frank@example.com', joinedAt: 1 }); return b.commit(); })(), true);
await check('…and that never changes',                          updateDoc(doc(frank, 'households/R1'), { referredBy: 'MKN-KKKK-4444' }), false);
await check('…while renaming still works',                      updateDoc(doc(frank, 'households/R1'), { name: 'Frank\'s' }), true);

console.log('Extras for one household, switched on by the app\'s owner (v38.22)');
await check('the app\'s owner switches Gmail on for one household', updateDoc(doc(alice, 'households/L1'), { features: { gmail: true } }), true);
await check('…and WhatsApp, and off again',                     updateDoc(doc(alice, 'households/L1'), { features: { gmail: false, whatsapp: true } }), true);
await check('…only the extras that exist',                       updateDoc(doc(alice, 'households/L1'), { features: { gmail: true, bank: true } }), false);
await check('…true or false only',                               updateDoc(doc(alice, 'households/L1'), { features: { gmail: 'yes' } }), false);
await check('…and nothing else with them',                       updateDoc(doc(alice, 'households/L1'), { features: { gmail: true }, name: 'X' }), false);
await check('its own owner may not switch them',                 updateDoc(doc(gina, 'households/L1'), { features: { gmail: true, whatsapp: true } }), false);
await check('…but still renames it (the extras stay as they are)', updateDoc(doc(gina, 'households/L1'), { name: 'Gina and Hank' }), true);
await check('nobody founds a household with extras',             (() => { const b = writeBatch(frank);
  b.set(doc(frank, 'households/X9'), { name: 'Extras', ownerUid: 'frank', createdAt: 1, features: { gmail: true } });
  b.set(doc(frank, 'households/X9/members/frank'), { uid: 'frank', role: 'owner', email: 'frank@example.com', joinedAt: 1 }); return b.commit(); })(), false);

console.log('The owner\'s powers are protected (v38.23)');
const aliceLink = person('alice', { firebase: { sign_in_provider: 'emailLink' } });
const alicePw = person('alice', { firebase: { sign_in_provider: 'password' } });
const aliceOld = person('alice', { auth_time: Math.floor(Date.now() / 1000) - 3600 });
const alice2f = person('alice', { firebase: { sign_in_provider: 'google.com', sign_in_second_factor: 'totp' } });
await check('signed in by an e-mail link, the owner\'s address is not enough', getDocs(collection(aliceLink, 'households')), false);
await check('…nor with a password',                                 getDocs(collection(alicePw, 'households')), false);
await check('with Google it is',                                    getDocs(collection(alice, 'households')), true);
await check('an hour after signing in, he cannot switch a household\'s extras', updateDoc(doc(aliceOld, 'households/L1'), { features: { gmail: true } }), false);
await check('…nor change who may found a household',                setDoc(doc(aliceOld, 'config/founding'), { open: true, by: 'alice', at: 1 }), false);
await check('…but still reads the list',                            getDocs(collection(aliceOld, 'households')), true);
await check('the two-step switch is turned on only from a sign-in with the authenticator', setDoc(doc(alice, 'config/security'), { ownerTwoStep: true, by: 'alice', at: 1 }), false);
await check('…and from one, it is',                                 setDoc(doc(alice2f, 'config/security'), { ownerTwoStep: true, by: 'alice', at: 1 }), true);
await check('then Google alone is not enough',                      getDocs(collection(alice, 'households')), false);
await check('…Google with the authenticator is',                    getDocs(collection(alice2f, 'households')), true);
await check('…nobody else may turn it off',                         setDoc(doc(carol, 'config/security'), { ownerTwoStep: false, by: 'carol', at: 1 }), false);
await check('…nor he without the authenticator',                    setDoc(doc(alice, 'config/security'), { ownerTwoStep: false, by: 'alice', at: 1 }), false);
await check('…he turns it off with it',                             setDoc(doc(alice2f, 'config/security'), { ownerTwoStep: false, by: 'alice', at: 1 }), true);
await check('…and Google alone works again',                        getDocs(collection(alice, 'households')), true);
await check('anyone signed in reads whether it is on',              getDoc(doc(carol, 'config/security')), true);

console.log('The owner deletes a household from the management app (v37.61)');
await check('the app\'s owner cannot read a household\'s recipes before marking it', getDocs(collection(alice, 'households/L2/recipes')), false);
await check('nobody else may mark a household for deletion', updateDoc(doc(carol, 'households/L2'), { deleting: true }), false);
await check('…nor its own reader',                            updateDoc(doc(jo, 'households/L2'), { deleting: true }), false);
await check('the mark carries nothing else',                  updateDoc(doc(alice, 'households/L2'), { deleting: true, name: 'X' }), false);
await check('the app\'s owner marks it',                      updateDoc(doc(alice, 'households/L2'), { deleting: true }), true);
await check('…and now reads what is in it, to remove it',    Promise.all([getDocs(collection(alice, 'households/L2/recipes')), getDocs(collection(alice, 'households/L2/photos')),
  getDocs(collection(alice, 'households/L2/chats')), getDocs(collection(alice, 'households/L2/state')), getDocs(collection(alice, 'households/L2/requests'))]), true);
await check('…but still not another household\'s',           getDocs(collection(alice, 'households/L1/recipes')), false);
await check('a stranger may not delete a marked household',  deleteDoc(doc(carol, 'households/L2')), false);
await check('…nor its content',                               deleteDoc(doc(carol, 'households/L2/recipes/1')), false);
await check('the owner of the app removes its content',      Promise.all([deleteDoc(doc(alice, 'households/L2/recipes/1')), deleteDoc(doc(alice, 'households/L2/photos/1'))]), true);
await check('…its members',                                   deleteDoc(doc(alice, 'households/L2/members/jo')), true);
await check('…and the household, its owner\'s place and its identifier, together', (() => { const b = writeBatch(alice);
  b.delete(doc(alice, 'households/L2/members/ivy')); b.delete(doc(alice, 'households/L2')); b.delete(doc(alice, 'codes/MKN-HHHH-3333')); return b.commit(); })(), true);
await check('a household nobody marked cannot be deleted by him', deleteDoc(doc(alice, 'households/L3')), false);

console.log('Notes from testers (v37.64)');
const note = (uid, extra) => Object.assign({ uid, email: uid + '@example.com', text: 'The import was slow', shot: '', log: 'log',
  version: 'v37.64', env: 'beta', device: 'x', lang: 'en', where: '/', at: 1, status: 'new' }, extra || {});
await check('anyone signed in leaves a note, as themselves',   setDoc(doc(carol, 'feedback/n1'), note('carol')), true);
await check('…not in someone else\'s name',                    setDoc(doc(carol, 'feedback/n2'), note('bob')), false);
await check('…not signed out',                                 setDoc(doc(nobody, 'feedback/n3'), note('carol')), false);
await check('…not empty',                                      setDoc(doc(carol, 'feedback/n4'), note('carol', { text: '' })), false);
await check('…not already marked done',                        setDoc(doc(carol, 'feedback/n5'), note('carol', { status: 'done' })), false);
await check('v37.95: …not under an id that could carry a quote into the owner\'s window', setDoc(doc(carol, "feedback/x');alert(1);"), note('carol')), false);
await check('…and nothing else with it',                       setDoc(doc(carol, 'feedback/n6'), note('carol', { role: 'admin' })), false);
await check('the sender cannot read notes back',               getDoc(doc(carol, 'feedback/n1')), false);
await check('…nor can anyone else',                            getDocs(collection(bob, 'feedback')), false);
await check('the app\'s owner reads them',                     getDocs(collection(alice, 'feedback')), true);
await check('…marks one seen',                                 updateDoc(doc(alice, 'feedback/n1'), { status: 'seen' }), true);
await check('…but does not rewrite it',                        updateDoc(doc(alice, 'feedback/n1'), { text: 'changed' }), false);
await check('…and removes it',                                 deleteDoc(doc(alice, 'feedback/n1')), true);

console.log('Translations and personal settings');
await check('anyone signed in reads a translation', getDoc(doc(carol, 'i18n/he')), true);
await check('signed out can too (public, v36.88)',   getDoc(doc(nobody, 'i18n/he')), true);
await check('…but cannot list them',                getDocs(collection(nobody, 'i18n')), false);
await check('…nor write one',                       setDoc(doc(nobody, 'i18n/he'), { strings: {} }), false);
await check('an app admin writes one',              setDoc(doc(alice, 'i18n/he'), { strings: { a: 'b' } }), true);
await check('a household owner who is not an app admin cannot', setDoc(doc(carol, 'i18n/he'), { strings: {} }), false);
await check('my own settings',                      setDoc(doc(bob, 'users/bob/prefs/ui'), { theme: 'dark' }), true);
await check('not someone else\'s',                  getDoc(doc(carol, 'users/bob/prefs/ui')), false);
// v39.89 — the recipes opened last ("Recent:" the same on every device): one's own, nobody else's
await check('the recipes I opened last',             setDoc(doc(bob, 'users/bob/prefs/recent'), { H1: { list: [{ id: 5, at: 1 }], at: 1 } }), true);
await check('…read back on my other device',         getDoc(doc(bob, 'users/bob/prefs/recent')), true);
await check('…never by someone else',                getDoc(doc(carol, 'users/bob/prefs/recent')), false);
await check('…nor written by them',                  setDoc(doc(carol, 'users/bob/prefs/recent'), { H1: { list: [], at: 1 } }), false);
await check('…and deleted with my account',          deleteDoc(doc(bob, 'users/bob/prefs/recent')), true);
await check('a setting by any other name is still refused', setDoc(doc(bob, 'users/bob/prefs/anything'), { a: 1 }), false);

// v37.96 — the family's copy by invitation only (Tony's choice after the security audit).
console.log('New households by invitation only');
await check('anyone signed in reads the copy\'s settings',  getDoc(doc(carol, 'config/founding')), true);
await check('…but only the app\'s owner sets them',           setDoc(doc(carol, 'config/founding'), { open: true, by: 'carol', at: 1 }), false);
await check('the owner closes the copy to newcomers',          setDoc(doc(alice, 'config/founding'), { open: false, by: 'alice@example.com', at: 1 }), true);
await check('…nothing else goes in it',                        setDoc(doc(alice, 'config/founding'), { open: false, extra: 1 }), false);
await check('closed: a newcomer cannot start a household',      found(carol, 'hClosed1', 'carol'), false);
await check('closed: the app\'s owner still can',              found(alice, 'hClosed2', 'alice'), true);
// v38.69 — Tony: "The Beta testing should only be possible by invitation-only (unless adding to the tester's household)."
const sha = (a) => createHash('sha256').update(String(a).toLowerCase()).digest('hex');
const tina = person('tina', { email: 'Tina@Example.com' }), tinaUnconfirmed = person('tina2', { email: 'tina@example.com', email_verified: false });
await check('v38.69: only the app\'s owner invites a tester',     setDoc(doc(carol, 'testerInvites/' + sha('tina@example.com')), { at: 1, by: 'carol' }), false);
await check('v38.69: the owner invites one (a fingerprint, never the address)', setDoc(doc(alice, 'testerInvites/' + sha('tina@example.com')), { at: 1, by: 'alice' }), true);
await check('v38.69: …a key that is not a fingerprint is refused', setDoc(doc(alice, 'testerInvites/gina@example.com'), { at: 1, by: 'alice' }), false);
await check('v38.69: …and nothing else goes in it',              setDoc(doc(alice, 'testerInvites/' + sha('x@example.com')), { at: 1, by: 'alice', email: 'x@example.com' }), false);
await check('v38.69: closed: the invited tester founds a household (any capitals in the address)', found(tina, 'hTester1', 'tina'), true);
await check('v38.69: …not with that address unconfirmed',         found(tinaUnconfirmed, 'hTester2', 'tina2'), false);
await check('v38.69: …a forwarded invitation lets nobody else in', found(dave, 'hTester3', 'dave'), false);
await check('v38.69: the tester may look up their own invitation', getDoc(doc(tina, 'testerInvites/' + sha('tina@example.com'))), true);
await check('v38.69: …not anyone else\'s',                         getDoc(doc(dave, 'testerInvites/' + sha('tina@example.com'))), false);
await check('v38.69: …nor the list',                              getDocs(collection(tina, 'testerInvites')), false);
await check('v38.69: the owner reads the list',                   getDocs(collection(alice, 'testerInvites')), true);
await check('v38.69: …and takes one back',                        deleteDoc(doc(alice, 'testerInvites/' + sha('tina@example.com'))), true);
await check('v38.69: taken back: no new household',               found(tina, 'hTester4', 'tina'), false);
// v40.95 — automatic invitations (Tony, 22 Dec 2026): the server's helper account may record a NEW invitation, marked
// 'auto', while config/inviteHelper names it — which only the owner writes — and nothing else at all.
const helper = person('helperX', { email: 'invite-helper-x@helpers.example', email_verified: false, firebase: { sign_in_provider: 'password' } });
const hank2 = person('hank2', { email: 'hank2@example.com' });
await check('v40.95: no helper named: the helper records nothing',  setDoc(doc(helper, 'testerInvites/' + sha('hank2@example.com')), { at: 1, by: 'auto' }), false);
await check('v40.95: only the owner names the helper',              setDoc(doc(carol, 'config/inviteHelper'), { uid: 'helperX', by: 'carol', at: 1 }), false);
await check('v40.95: …the helper cannot name itself',               setDoc(doc(helper, 'config/inviteHelper'), { uid: 'helperX', by: 'x', at: 1 }), false);
await check('v40.95: …nor the owner from an old sign-in',           setDoc(doc(aliceOld, 'config/inviteHelper'), { uid: 'helperX', by: 'alice', at: 1 }), false);
await check('v40.95: the owner names it',                           setDoc(doc(alice, 'config/inviteHelper'), { uid: 'helperX', by: 'alice', at: 1 }), true);
await check('v40.95: …nothing else goes in it',                     setDoc(doc(alice, 'config/inviteHelper'), { uid: 'helperX', by: 'alice', at: 1, extra: true }), false);
await check('v40.95: the helper records a new invitation, marked auto', setDoc(doc(helper, 'testerInvites/' + sha('hank2@example.com')), { at: 2, by: 'auto' }), true);
await check('v40.95: closed: the person it invited founds a household', found(hank2, 'hAuto1', 'hank2'), true);
await check('v40.95: …marked anything but auto: refused',           setDoc(doc(helper, 'testerInvites/' + sha('ivy@example.com')), { at: 2, by: 'owner' }), false);
await check('v40.95: …nothing else in it',                          setDoc(doc(helper, 'testerInvites/' + sha('ivy@example.com')), { at: 2, by: 'auto', email: 'ivy@example.com' }), false);
await check('v40.95: …not a key that is not a fingerprint',         setDoc(doc(helper, 'testerInvites/ivy@example.com'), { at: 2, by: 'auto' }), false);
await check('v40.95: …it cannot change one that is there',          setDoc(doc(helper, 'testerInvites/' + sha('hank2@example.com')), { at: 3, by: 'auto' }), false);
await check('v40.95: …nor take one back',                           deleteDoc(doc(helper, 'testerInvites/' + sha('hank2@example.com'))), false);
await check('v40.95: …nor read one',                                getDoc(doc(helper, 'testerInvites/' + sha('hank2@example.com'))), false);
await check('v40.95: …nor the list',                                getDocs(collection(helper, 'testerInvites')), false);
await check('v40.95: …nor read a kitchen',                          getDoc(doc(helper, 'households/hAuto1')), false);
await check('v40.95: …nor start one',                               found(helper, 'hAuto2', 'helperX'), false);
await check('v40.95: …nor change the copy\'s settings',             setDoc(doc(helper, 'config/founding'), { open: true, by: 'x', at: 3 }), false);
await check('v40.95: someone else is not the helper',               setDoc(doc(carol, 'testerInvites/' + sha('ivy@example.com')), { at: 2, by: 'auto' }), false);
await check('v40.95: the owner takes the helper away (the switch off), from any sign-in', deleteDoc(doc(aliceOld, 'config/inviteHelper')), true);
await check('v40.95: …then it records nothing',                     setDoc(doc(helper, 'testerInvites/' + sha('ivy@example.com')), { at: 4, by: 'auto' }), false);
// v41.15 — the invitation's link is the key (Tony, 24 Dec 2026): an account of the invited address, not confirmed yet, that
// holds the key from the invitation's own e-mail founds its household. The key opens nothing else, for nobody else.
const KEY_K = 'abcdefghijklmnopqrstuvwxyz012345', hk = createHash('sha256').update(KEY_K).digest('hex'), unconf = (uid, email) => person(uid, { email, email_verified: false, firebase: { sign_in_provider: 'password' } });
const keyKim = unconf('keyKim', 'Kim@Example.com'), keyThief = unconf('thief', 'lee@example.com'), keyMoved = unconf('keyKim', 'lee@example.com');
const use = (db, uid, d) => setDoc(doc(db, 'inviteUse/' + uid), Object.assign({ k: KEY_K, h: sha('kim@example.com'), at: 1 }, d || {}));
await check('v41.15: the owner records an invitation with its key\'s hash', setDoc(doc(alice, 'testerInvites/' + sha('kim@example.com')), { at: 1, by: 'alice', key: hk }), true);
await check('v41.15: …never the key itself, or anything else that is no hash', setDoc(doc(alice, 'testerInvites/' + sha('kim@example.com')), { at: 1, by: 'alice', key: KEY_K }), false);
await check('v41.15: …and one more, for somebody else',            setDoc(doc(alice, 'testerInvites/' + sha('lee@example.com')), { at: 1, by: 'alice', key: createHash('sha256').update(KEY_K + 'x').digest('hex') }), true);
await check('v41.15: …and one without a key',                      setDoc(doc(alice, 'testerInvites/' + sha('max@example.com')), { at: 1, by: 'alice' }), true);
await check('v41.15: the helper records one with a key too',       (async () => { await setDoc(doc(alice, 'config/inviteHelper'), { uid: 'helperX', by: 'alice', at: 1 });
  await setDoc(doc(helper, 'testerInvites/' + sha('noa@example.com')), { at: 2, by: 'auto', key: hk }); await deleteDoc(doc(alice, 'config/inviteHelper')); })(), true);
await check('v41.15: invited, not confirmed, no key shown: no household', found(keyKim, 'hKey1', 'keyKim'), false);
await check('v41.15: a wrong key is refused',                      use(keyKim, 'keyKim', { k: KEY_K.replace('a', 'b') }), false);
await check('v41.15: …and a key with something beside it',         use(keyKim, 'keyKim', { more: 1 }), false);
await check('v41.15: …and shown for somebody else\'s account',     use(keyKim, 'other'), false);
await check('v41.15: somebody else\'s address with this key: refused', use(keyThief, 'thief', { h: sha('lee@example.com') }), false);
await check('v41.15: …nor by naming the other invitation',         use(keyThief, 'thief'), false);
await check('v41.15: an invitation that has no key takes none',    use(unconf('max', 'max@example.com'), 'max', { h: sha('max@example.com') }), false);
await check('v41.15: …not even an empty one',                      use(unconf('max', 'max@example.com'), 'max', { h: sha('max@example.com'), k: '' }), false);
await check('v41.15: signed out: refused',                         use(nobody, 'keyKim'), false);
await check('v41.15: the key from the e-mail, by the account of that address', use(keyKim, 'keyKim'), true);
await check('v41.15: …and the household opens, the address not confirmed yet', found(keyKim, 'hKey2', 'keyKim'), true);
await check('v41.15: …it does not count for another address the account is changed to', found(keyMoved, 'hKey3', 'keyKim'), false);
await check('v41.15: …nor open what asks for a confirmed address: the invitation itself', getDoc(doc(keyKim, 'testerInvites/' + sha('kim@example.com'))), false);
await check('v41.15: nobody else reads who used a key',            getDoc(doc(carol, 'inviteUse/keyKim')), false);
await check('v41.15: …the owner of the app neither',               getDoc(doc(alice, 'inviteUse/keyKim')), false);
await check('v41.15: …nor the list of them',                       getDocs(collection(alice, 'inviteUse')), false);
await check('v41.15: the invitation taken back: the key opens nothing', (async () => { await deleteDoc(doc(alice, 'testerInvites/' + sha('kim@example.com'))); await found(keyKim, 'hKey4', 'keyKim'); })(), false);
await check('v41.15: deleted with the account',                    deleteDoc(doc(keyKim, 'inviteUse/keyKim')), true);
await check('the owner opens it again',                        setDoc(doc(alice, 'config/founding'), { open: true, by: 'alice@example.com', at: 2 }), true);
await check('open: a newcomer starts one',                     found(carol, 'hOpen1', 'carol'), true);

// v39.10 — sent recipes (Tony, 29 Oct 2026: "sending a recipe between registered users … the recipient just needs to
// click a "Save to my recipes" button"). frank's kitchen gA sends; carol's kitchen gB receives, where bob may add
// recipes and dave only reads.
console.log('Sent recipes');
await check('frank founds gA',  found(frank, 'gA', 'frank'), true);
await check('carol founds gB',  found(carol, 'gB', 'carol'), true);
await check('(their identifiers, bob and dave in gB)', env.withSecurityRulesDisabled(async (ctx) => {
  const d = ctx.firestore();
  await updateDoc(doc(d, 'households/gA'), { name: 'Frank’s Kitchen', code: 'MKN-FFFF-2345' });
  await updateDoc(doc(d, 'households/gB'), { name: 'Carol’s Kitchen', code: 'MKN-CCCC-6789' });
  await setDoc(doc(d, 'households/gB/members/bob'), { uid: 'bob', role: 'editor', email: 'bob@example.com', joinedAt: 3 });
  await setDoc(doc(d, 'households/gB/members/dave'), { uid: 'dave', role: 'viewer', email: 'dave@example.com', joinedAt: 3 });
}), true);
const G1 = 'giftAbcdefghijklmnopqrs1', G2 = 'giftAbcdefghijklmnopqrs2', G3 = 'giftAbcdefghijklmnopqrs3', GX = 'giftAbcdefghijklmnopqrsX';
const in28 = () => Timestamp.fromMillis(Date.now() + 28 * 864e5);
const gift = (extra) => Object.assign({ from: 'gA', fromName: 'Frank’s Kitchen', fromCode: 'MKN-FFFF-2345', to: 'gB', toCode: 'MKN-CCCC-6789',
  by: 'frank', via: 'app', name: 'Hard-boiled eggs', recipe: { ingredients: [{ a: '4', n: 'eggs' }], steps: ['Boil for **9** minutes.'] },
  photo: true, note: 'Try it!', at: serverTimestamp(), expireAt: in28(), saved: {} }, extra || {});
const sendWithPhoto = (db, id, g, ph) => { const b = writeBatch(db); b.set(doc(db, 'recipeGifts/' + id), g);
  if (ph !== null) b.set(doc(db, 'recipeGiftPhotos/' + id), ph || { from: g.from, data: 'data:image/jpeg;base64,AAAA', expireAt: g.expireAt }); return b.commit(); };
await check('frank sends gB a recipe, with its photo',               sendWithPhoto(frank, G1, gift()), true);
await check('…not in a kitchen he is not in (as gB)',                setDoc(doc(frank, 'recipeGifts/' + GX), gift({ from: 'gB', fromName: 'Carol’s Kitchen', fromCode: 'MKN-CCCC-6789', to: 'gA', toCode: 'MKN-FFFF-2345', photo: false })), false);
await check('…not under a name other than his kitchen’s',            setDoc(doc(frank, 'recipeGifts/' + GX), gift({ fromName: 'Tony’s Kitchen', photo: false })), false);
await check('…not in someone else’s name',                           setDoc(doc(frank, 'recipeGifts/' + GX), gift({ by: 'carol', photo: false })), false);
await check('…not kept longer than 4 weeks',                         setDoc(doc(frank, 'recipeGifts/' + GX), gift({ expireAt: Timestamp.fromMillis(Date.now() + 40 * 864e5), photo: false })), false);
// v40.21 — a link keeps 6 months; one through the app still 4 weeks
await check('…a link not longer than 6 months',                     setDoc(doc(frank, 'recipeGifts/' + GX), gift({ to: '', toCode: '', via: 'whatsapp', expireAt: Timestamp.fromMillis(Date.now() + 190 * 864e5), photo: false })), false);
await check('…not to a kitchen under another kitchen’s identifier',  setDoc(doc(frank, 'recipeGifts/' + GX), gift({ toCode: 'MKN-ZZZZ-9999', photo: false })), false);
await check('…not "through the app" to nobody',                      setDoc(doc(frank, 'recipeGifts/' + GX), gift({ to: '', toCode: '', photo: false })), false);
await check('…not already "saved"',                                  setDoc(doc(frank, 'recipeGifts/' + GX), gift({ saved: { gB: 1 }, photo: false })), false);
await check('…not under a short, guessable id',                      setDoc(doc(frank, 'recipeGifts/short1'), gift({ photo: false })), false);
await check('…nothing else goes in it',                              setDoc(doc(frank, 'recipeGifts/' + GX), gift({ email: 'x@example.com', photo: false })), false);
await check('…a photo only with a gift that says it has one',        sendWithPhoto(frank, GX, gift({ photo: false })), false);
await check('…and only by whoever sent the gift',                    setDoc(doc(carol, 'recipeGiftPhotos/' + G1 + 'z'), { from: 'gA', data: 'x', expireAt: in28() }), false);
await check('a link, sent by WhatsApp (to nobody in particular)',    sendWithPhoto(frank, G2, gift({ to: '', toCode: '', via: 'whatsapp', photo: false }), null), true);
const G4 = 'giftAbcdefghijklmnopqrs4', G5 = 'giftAbcdefghijklmnopqrs5', in183 = () => Timestamp.fromMillis(Date.now() + 183 * 864e5);
// v40.22 — the same moment for the gift and its photo (the rules want them equal): two calls to in183() a millisecond
// apart were refused (CI, 28 Nov)
const t4 = in183(), t5 = in183();
await check('a link for 6 months, with its photo and a small preview', sendWithPhoto(frank, G4, gift({ to: '', toCode: '', via: 'whatsapp', expireAt: t4 }),
  { from: 'gA', data: 'data:image/jpeg;base64,AAAA', thumb: 'data:image/jpeg;base64,BBBB', expireAt: t4 }), true);
await check('…its preview read signed out, as the page does',          getDoc(doc(nobody, 'recipeGiftPhotos/' + G4)), true);
await check('…not a preview too big for one',                          sendWithPhoto(frank, G5, gift({ to: '', toCode: '', via: 'link', expireAt: t5 }),
  { from: 'gA', data: 'data:image/jpeg;base64,AAAA', thumb: 'x'.repeat(200001), expireAt: t5 }), false);
await check('…nor a preview that is not text',                         sendWithPhoto(frank, G5, gift({ to: '', toCode: '', via: 'link', expireAt: t5 }),
  { from: 'gA', data: 'data:image/jpeg;base64,AAAA', thumb: 7, expireAt: t5 }), false);
await check('one sent through the app: still not 6 months',           sendWithPhoto(frank, G5, gift({ expireAt: in183(), photo: false }), null), false);
await check('whoever has the link reads it, signed out too',         getDoc(doc(nobody, 'recipeGifts/' + G1)), true);
await check('…and its photo',                                        getDoc(doc(nobody, 'recipeGiftPhotos/' + G1)), true);
await check('…but nobody lists them',                                getDocs(collection(nobody, 'recipeGifts')), false);
await check('…nor someone signed in, unasked',                       getDocs(collection(erin, 'recipeGifts')), false);
await check('the kitchen it was sent to lists what came to it',      getDocs(query(collection(dave, 'recipeGifts'), where('to', '==', 'gB'))), true);
await check('…not what another kitchen sent',                        getDocs(query(collection(carol, 'recipeGifts'), where('from', '==', 'gA'))), false);
await check('the sending kitchen lists what it sent',                getDocs(query(collection(frank, 'recipeGifts'), where('from', '==', 'gA'))), true);
await check('someone in gB who only reads cannot mark it saved',     updateDoc(doc(dave, 'recipeGifts/' + G1), { savedAt: serverTimestamp() }), false);
await check('the sender cannot mark it saved',                       updateDoc(doc(frank, 'recipeGifts/' + G1), { savedAt: serverTimestamp() }), false);
await check('bob (gB, adds recipes) cannot change what was sent',    updateDoc(doc(bob, 'recipeGifts/' + G1), { savedAt: serverTimestamp(), name: 'Mine now' }), false);
await check('bob marks it saved',                                    updateDoc(doc(bob, 'recipeGifts/' + G1), { savedAt: serverTimestamp() }), true);
await check('…once (not declined afterwards)',                       updateDoc(doc(carol, 'recipeGifts/' + G1), { declinedAt: serverTimestamp() }), false);
await check('carol saves the WhatsApp link into gB',                 updateDoc(doc(carol, 'recipeGifts/' + G2), { ['saved.gB']: serverTimestamp(), lastSaver: 'gB' }), true);
await check('…but not in the name of a kitchen she is not in',       updateDoc(doc(carol, 'recipeGifts/' + G2), { ['saved.gA']: serverTimestamp(), lastSaver: 'gA' }), false);
await check('…nor someone who only reads',                           updateDoc(doc(dave, 'recipeGifts/' + G2), { ['saved.gB']: serverTimestamp(), lastSaver: 'gB' }), false);
await check('…nor anything else with it',                            updateDoc(doc(carol, 'recipeGifts/' + G2), { ['saved.gB']: serverTimestamp(), lastSaver: 'gB', note: 'x' }), false);
await check('the kitchen sent to cannot delete it (the sender sees what became of it)', deleteDoc(doc(carol, 'recipeGifts/' + G1)), false);
await check('the sender withdraws one',                              deleteDoc(doc(frank, 'recipeGifts/' + G2)), true);
await check('…and its photo',                                        deleteDoc(doc(frank, 'recipeGiftPhotos/' + G1)), true);
await check('(one sent 4 weeks ago)', env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'recipeGifts/' + G3),
  Object.assign(gift(), { at: Timestamp.fromMillis(Date.now() - 29 * 864e5), expireAt: Timestamp.fromMillis(Date.now() - 864e5) }))), true);
await check('expired: the link opens nothing',                       getDoc(doc(nobody, 'recipeGifts/' + G3)), false);
await check('…and it can no longer be saved',                        updateDoc(doc(bob, 'recipeGifts/' + G3), { savedAt: serverTimestamp() }), false);
await check('…the sending kitchen still lists it, and clears it',    deleteDoc(doc(frank, 'recipeGifts/' + G3)), true);

await env.cleanup();
console.log(failures ? failures + ' household rules check(s) FAILED' : 'all household rules checks passed');
process.exit(failures ? 1 : 0);
