// Google Apps Script backend for the quiz app.
// 1) Create a new Apps Script project.
// 2) Paste this code into Code.gs.
// 3) Deploy it as a Web App.
// 4) Update the WEBAPP_URL in script.js with the new Web App URL.

function doGet() {
  return HtmlService.createHtmlOutput('<h1>Quiz backend is running</h1>');
}

function doPost(e) {
  try {
    let data = {};

    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else {
      data = e && e.parameter ? e.parameter : {};
    }

    const name = data.name || 'Unknown';
    const className = data.className || 'Unknown';
    const roll = data.roll || 'Unknown';
    const school = data.school || 'Unknown';
    const correct = Number(data.correct || 0);
    const wrong = Number(data.wrong || 0);
    const score = Number(data.score || correct);
    const totalQuestions = Number(data.totalQuestions || 5);
    const rank = data.rank || 'Beginner';

    const recipientEmail = PropertiesService.getScriptProperties().getProperty('OWNER_EMAIL') || 'a00947701@gmail.com';
    const subject = `Quiz Result - ${name}`;

    const message = [
      'Quiz Result',
      '-----------',
      `Name: ${name}`,
      `Class: ${className}`,
      `Roll: ${roll}`,
      `School: ${school}`,
      `Score: ${score}/${totalQuestions}`,
      `Correct: ${correct}`,
      `Wrong: ${wrong}`,
      `Rank: ${rank}`
    ].join('\n');

    MailApp.sendEmail({
      to: recipientEmail,
      subject: subject,
      body: message,
      name: 'Quiz App'
    });

    Logger.log(`Email sent to ${recipientEmail}`);

    return ContentService.createTextOutput(JSON.stringify({ ok: true, message: 'Result saved' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log(error);
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendTwilioSms(toPhoneNumber, message) {
  const accountSid = PropertiesService.getScriptProperties().getProperty('TWILIO_SID');
  const authToken = PropertiesService.getScriptProperties().getProperty('TWILIO_TOKEN');
  const fromPhoneNumber = PropertiesService.getScriptProperties().getProperty('TWILIO_FROM');

  if (!accountSid || !authToken || !fromPhoneNumber) {
    return;
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const payload = {
    To: toPhoneNumber,
    From: fromPhoneNumber,
    Body: message
  };

  const options = {
    method: 'post',
    payload: payload,
    headers: {
      Authorization: 'Basic ' + Utilities.base64Encode(`${accountSid}:${authToken}`)
    }
  };

  UrlFetchApp.fetch(url, options);
}
