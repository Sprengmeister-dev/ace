"""Verify the anonymous HTTPS path, static files and actual parser."""
import json
from urllib.error import HTTPError
from urllib.request import Request, urlopen

origin = 'https://gg-ace-explorer-1335.web.app'


def get(path):
    with urlopen(origin + path, timeout=60) as response:
        assert response.status == 200
        return response.read()


def parse(source=origin, **options):
    body = json.dumps({'sentence': 'Der Hund schläft.', **options}).encode()
    request = Request(origin + '/parse', data=body, headers={
        'Content-Type': 'application/json', 'Origin': source})
    with urlopen(request, timeout=60) as response:
        return json.load(response)


assert get('/health') == b'ACE Explorer / 1'
assert b'> Cloud<' in get('/')
assert b'setInterval(heartbeat' not in get('/app.js')
for asset in ['style.css', 'logo.svg', 'language.js', 'probes.js', 'semantics.js',
              'school.js', 'glossary.js', 'LICENSE.GG']:
    assert get('/' + asset)
print('HTTPS and assets OK')
for options in [{}, {'estimate': True}, {'spelling': 'DE', 'sentencesOnly': True}]:
    result = parse(**options)
    assert result['analyses'][0]['tree']
    print(options, len(result['analyses']), 'analyses', result['ms'], 'ms')
assert parse(rank=1)['avms']
for source, sentence, code in [('https://example.org', 'Test', 403), (origin, '', 400)]:
    try:
        parse(source, sentence=sentence)
    except HTTPError as error:
        assert error.code == code
    else:
        raise AssertionError('Unexpectedly accepted request')
print('Details, origin and input checks OK')
