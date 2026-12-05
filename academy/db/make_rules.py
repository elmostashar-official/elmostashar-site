#!/usr/bin/env python3
# Generates academy/db/rules.json (Firebase RTDB rules for project elmostashar). Paste the output into the console Rules editor.
import json, os
A = ("(auth != null && ((auth.token.email === 'elmostashar.official@gmail.com' && auth.token.email_verified === true)"
     " || root.child('admins').child(auth.uid).val() === true))")
EK = "auth.token.email.toLowerCase().replace('.', ',')"
R = "root.child('redemptions')"
C = "root.child('codes')"
rules = {"rules": {
 ".read": False, ".write": False,
 "catalogue": {".read": True, ".write": A},
 "content": {"$courseId": {"$lessonId": {
    ".read": "(auth != null && (%s || root.child('enrolled').child(auth.uid).child($courseId).exists()))" % A, ".write": A}}},
 "exams": {"$examId": {
    ".read": "(auth != null && (%s || root.child('enrolled').child(auth.uid).child(root.child('exams').child($examId).child('courseId').val()).exists()))" % A,
    ".write": A}},
 "students": {".read": A, "$uid": {".read": "(auth != null && auth.uid === $uid)",
    ".write": "(auth != null && (auth.uid === $uid || %s))" % A}},
 "enrolled": {".read": A, "$uid": {".read": "(auth != null && auth.uid === $uid)",
    "$courseId": {".write": "(%s || (auth != null && auth.uid === $uid && ("
      "(%s.child(newData.child('code').val()).child('courseId').val() === $courseId && %s.child(newData.child('code').val()).child('active').val() === true && %s.child(newData.child('code').val()).child('uid').val() === auth.uid)"
      " || (auth.token.email_verified === true && root.child('paidEmails').child(%s).child($courseId).val() === true))))" % (A, C, C, R, EK)}}},
 "codes": {".read": A, ".write": A},
 "paidEmails": {".read": A, ".write": A},
 "redemptions": {".read": A, ".write": A, "$code": {
    ".read": "(auth != null && data.child('uid').val() === auth.uid)",
    ".write": "(%s || (auth != null && newData.child('uid').val() === auth.uid && root.child('codes').child($code).child('active').val() === true && (!data.exists() || data.child('uid').val() === auth.uid)))" % A}},
 "admins": {".read": A, ".write": A},
}}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rules.json'), 'w').write(json.dumps(rules, ensure_ascii=False, indent=2))
