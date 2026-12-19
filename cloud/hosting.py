"""Connect the default Firebase site to ACE Explorer once."""
import json
import subprocess
from urllib.request import Request, urlopen
from urllib.parse import quote

project = 'gg-ace-explorer-1335'
token = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()


def call(method, path, body):
    request = Request('https://firebasehosting.googleapis.com/v1beta1/' + path,
                      data=json.dumps(body).encode(), method=method,
                      headers={'Authorization': 'Bearer ' + token,
                               'X-Goog-User-Project': project, 'Content-Type': 'application/json'})
    with urlopen(request, timeout=30) as response:
        return json.load(response)


site = 'sites/' + project
config = {'rewrites': [{'glob': '**', 'run': {'serviceId': 'ace-explorer', 'region': 'europe-west6'}}]}
version = call('POST', site + '/versions', {'config': config})['name']
call('PATCH', version + '?updateMask=status', {'status': 'FINALIZED'})
print(call('POST', site + '/releases?versionName=' + quote(version, safe=''),
           {'message': 'ACE Explorer via Cloud Run in Zurich'})['name'])
