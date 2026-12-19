"""Run the bundled reference programs using the same runner as the game."""
import sys
from bytequest import book, course, execute

def verify():
    problems = [item for group in course for item in group['lessons']]
    assert len(problems) == 160
    problems.extend(book["extra"])
    checked = 0
    failures = []
    for lang in sys.argv[1:] or ['py', 'cpp']:
        if lang not in ('py', 'cpp'):
            raise SystemExit('Choose py or cpp')
        for number, item in enumerate(problems, 1):
            if lang not in item:
                continue
            inputs, expected = zip(*item['tests'])
            results = execute(lang, item[lang][1], inputs)
            if [r.get('out') for r in results] != list(expected):
                failures.append((lang, number, item['title'], results))
                print('FAILED', failures[-1], flush=True)
            checked += 1
            if number % 10 == 0:
                print(lang, number, '/', len(problems), flush=True)
    print(checked, 'solutions checked,', len(failures), 'failures')
    return bool(failures)

if __name__ == '__main__':
    sys.exit(verify())
