# A newcomer's first visit, walked for real (23 Dec 2026; the short road of v41.14, 24 Dec)

Registers as a new person — invited or not, Google or e-mail and password, iPhone, Android or computer, English or Hebrew,
by an invitation request, offline — in the Firebase emulator, and notes every window: its words, its buttons, the taps so
far, a picture. Nothing reaches a live copy (a `demo-` project on this computer's own address). In an empty folder:

    npm install firebase-tools@13 @firebase/rules-unit-testing@3 firebase@10
    cp <repo>/tools/first-visit/{lib.mjs,walk.mjs,firebase.json} . ; sed 's/{{[A-Z_]*}}/"x@example.com"/g' <repo>/firestore.rules > rules.txt
    (cd <repo> && SKIP_AUTH_HELPERS=1 node tools/build.js beta --out <this folder>/site)
    npx firebase emulators:exec --only firestore,auth --project demo-tonys "node walk.mjs"            # all twelve roads, 45 s
    npx firebase emulators:exec --only firestore,auth --project demo-tonys "node walk.mjs hebrew ask"  # only these

Pictures and `steps.json` per road in `out4/`. Google's own window is not walked (the emulator signs the person in); the
helper scripts of Google's sign-in must fail at once (`route.abort()`): left hanging, an account is never made.
**Walk it on the Test build too** (`node tools/build.js test --out …`): until v41.31 the Test copy sent the uninvited to the live
site, and a walk of the beta's build alone never saw it. Every run uses new addresses. `lib.mjs` reads the rules from the repository: change its path if yours is elsewhere.
