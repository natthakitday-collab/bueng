#!/bin/sh
# ทดสอบกติกาโดยไม่แตะข้อมูลจริง (ต้องมี Node และ Java 21 ขึ้นไป)
cd "$(dirname "$0")" && npm install --no-save --legacy-peer-deps firebase@13.5.1 @firebase/rules-unit-testing@5.0.2 firebase-tools@15.40.0 && cp ../firestore.rules firestore.rules && npx firebase emulators:exec --project demo-rules --only firestore "node rules.test.cjs"; code=$?; rm -f firestore.rules; exit $code
