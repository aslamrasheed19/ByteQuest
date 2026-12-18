"""Install the optional neural voice pack in the user's ByteQuest data folder."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request

NAME = 'vits-piper-en_US-lessac-medium'
URL = 'https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/assets/323261600'
DIGEST = '9e3febfacf0abf4270172d2958bcec246032b7e88efc2720840cc80c93de334e'
DATA = Path(os.environ.get('XDG_DATA_HOME') or Path.home()/'.local/share')/'bytequest'
PACK = DATA / ('lessac-v1-py%d%d' % sys.version_info[:2])


def install(archive=None):
    if (PACK/'ready').exists():
        print('Voice pack already installed at', PACK)
        return
    DATA.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DATA) as temp:
        stage = Path(temp)
        if archive is None:
            print('Downloading the 67 MB Piper model...', flush=True)
            archive = stage/'model.tar.bz2'
            req = urllib.request.Request(URL, headers={'Accept': 'application/octet-stream'})
            with urllib.request.urlopen(req, timeout=180) as src, archive.open('wb') as dst:
                shutil.copyfileobj(src, dst)
        checksum = hashlib.sha256()
        with archive.open('rb') as src:
            for block in iter(lambda: src.read(1024*1024), b''):
                checksum.update(block)
        if checksum.hexdigest() != DIGEST:
            raise SystemExit('Model checksum mismatch. Nothing was installed.')
        target = stage/'pack'
        target.mkdir()
        with tarfile.open(archive, 'r:bz2') as files:
            for item in files:
                path = Path(item.name)
                if not item.isfile() or '..' in path.parts or path.parts[0] != NAME:
                    continue
                if len(path.parts)>2 and path.parts[1]!='espeak-ng-data':
                    continue
                dest = target.joinpath(*path.parts[1:])
                dest.parent.mkdir(parents=True, exist_ok=True)
                with files.extractfile(item) as src, dest.open('wb') as dst:
                    shutil.copyfileobj(src, dst)
        subprocess.run([sys.executable,'-m','pip','install','--only-binary=:all:',
                        '--no-compile','--target',str(target/'runtime'),
                        'sherpa-onnx==1.13.8'], check=True)
        from narration import NeuralVoice
        if not NeuralVoice(target).render('Hello, I am Byte.', 1.0):
            raise SystemExit('Voice test failed. Nothing was installed.')
        (target/'ready').touch()
        target.rename(PACK)
    print('Installed at', PACK, '— restart ByteQuest to use the new voice.')


if __name__ == '__main__':
    install(Path(sys.argv[1]) if len(sys.argv)>1 else None)
