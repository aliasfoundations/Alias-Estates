const GOOGLE_FORM_ACTION_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSeeb_fcismok6kNLI_Khuat8voeJzDQypiiu0aTAgJb1j6cqg/formResponse';

/**
 * Submits the Connect with Me form fields directly to Google Forms.
 * Uses mode: 'no-cors' because Google Forms does not return CORS headers.
 */
export async function submitToGoogleForm({
  name = '',
  email = '',
  phone = '',
  city = '',
  handle = '',
  message = ''
}) {
  const body = new URLSearchParams();
  body.append('entry.83101162', name);
  body.append('entry.104328176', email);
  body.append('entry.55743315', phone);
  body.append('entry.593336627', city);
  body.append('entry.1813342547', handle);
  body.append('entry.212445385', message);

  await fetch(GOOGLE_FORM_ACTION_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });
}
