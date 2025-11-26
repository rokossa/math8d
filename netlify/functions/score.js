{\rtf1\ansi\ansicpg1252\cocoartf2709
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 const sgMail = require("@sendgrid/mail");\
\
// We\'92ll configure SENDGRID_API_KEY and FROM_EMAIL in Netlify\'92s environment variables\
sgMail.setApiKey(process.env.SENDGRID_API_KEY);\
\
exports.handler = async (event, context) => \{\
  if (event.httpMethod !== "POST") \{\
    return \{\
      statusCode: 405,\
      body: JSON.stringify(\{ error: "Method not allowed" \}),\
    \};\
  \}\
\
  try \{\
    const payload = JSON.parse(event.body || "\{\}");\
\
    if (!payload || !Array.isArray(payload.parents) || payload.parents.length === 0) \{\
      return \{\
        statusCode: 400,\
        body: JSON.stringify(\{ error: "Missing parents email list" \}),\
      \};\
    \}\
\
    const \{\
      childName,\
      timestamp,\
      localTime,\
      topic,\
      questionText,\
      userAnswer,\
      correct,\
      correctAnswer,\
      mode,\
      inChallenge,\
    \} = payload;\
\
    const to = payload.parents; // array of emails from the front-end\
    const subject = `[Math Bus] Nouveau r\'e9sultat pour $\{childName || "votre enfant"\}`;\
\
    const text = `\
Enfant : $\{childName || "N/A"\}\
Date/heure : $\{localTime || timestamp || "N/A"\}\
\
Th\'e8me : $\{topic || "N/A"\}\
Mode : $\{mode || "N/A"\}$\{inChallenge ? " (en d\'e9fi 15 minutes)" : ""\}\
\
Question :\
$\{questionText || "N/A"\}\
\
R\'e9ponse d'Alex : $\{userAnswer\}\
R\'e9sultat : $\{correct ? "\uc0\u9989  Correct" : "\u10060  Incorrect"\}\
$\{correct ? "" : "Bonne r\'e9ponse : " + correctAnswer\}\
`.trim();\
\
    const msg = \{\
      to,\
      from: process.env.FROM_EMAIL, // must be a verified sender on SendGrid\
      subject,\
      text,\
    \};\
\
    await sgMail.sendMultiple(msg);\
\
    return \{\
      statusCode: 200,\
      body: JSON.stringify(\{ ok: true \}),\
    \};\
  \} catch (err) \{\
    console.error("Error in /score function:", err);\
    return \{\
      statusCode: 500,\
      body: JSON.stringify(\{ error: "Failed to send email" \}),\
    \};\
  \}\
\};\
}