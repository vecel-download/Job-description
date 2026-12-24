'use strict';

/**
 * One holiday document for each public link.
 * The file name and notice differ so each link sends its own document.
 */
const ENDPOINT_DOCS = [
  {
    id: '2ZUMI4LFKOHMHJR6AV',
    audience: 'Company-wide',
    notice:
      'This copy is the company-wide Christmas notice. Share it with every team before Friday 25 December 2026.'
  },
  {
    id: '2XP8T8PF0CU5WTTG17',
    audience: 'Support',
    notice:
      'This copy is for Support. Keep a reduced holiday rota, and raise urgent requests before 24 December 2026.'
  },
  {
    id: '9IDGK5H5DJM700M1BB',
    audience: 'Engineering',
    notice:
      'This copy is for Engineering. Freeze non-urgent releases on 24 December and resume on 28 December 2026.'
  },
  {
    id: '6WURYIIM4UDRRY7RHQ',
    audience: 'Operations',
    notice:
      'This copy is for Operations. Confirm site cover for 25-27 December and leave an on-call contact in the team channel.'
  },
  {
    id: '4PCDOY7G5IK18G0VRD',
    audience: 'Finance',
    notice:
      'This copy is for Finance. Submit December expenses before 23 December so they can be processed in the current year.'
  },
  {
    id: '271VZUXMLQ56T33IT1',
    audience: 'People',
    notice:
      'This copy is for People. Record approved leave for 25-27 December and send the office-closure reminder on 23 December.'
  },
  {
    id: '6ML8HS2KW3VLRWVB4D',
    audience: 'Leadership',
    notice:
      'This copy is for Leadership. The office is closed on 25 December 2026, with remote cover limited to critical incidents.'
  },
  {
    id: 'DMEIKYYBGSJWUSBK4P',
    audience: 'Facilities',
    notice:
      'This copy is for Facilities. Confirm building access, heating and security cover for 25-27 December 2026.'
  }
];

function findEndpointDoc(id) {
  const key = String(id || '').toUpperCase();
  return ENDPOINT_DOCS.find((doc) => doc.id === key) || null;
}

module.exports = { ENDPOINT_DOCS, findEndpointDoc };
