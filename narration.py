"""Natural English narration for ByteQuest. No network calls at runtime."""
import re
import sys


def spoken(text):
    # Turn common beginner syntax into phrases before phonemization.
    text = re.sub(r'\bstd\b', 'standard', text)
    text = re.sub(r'\b(cout|cin)\b', lambda m: 'C out' if m[0] == 'cout' else 'C in', text)
    for token, phrase in [
        ('C++', 'C plus plus'), ('#', ' hash '), ('::', ' double colon '),
        ('iostream', 'I O stream'), ('&&', ' logical and '), ('||', ' logical or '),
        ('print()', 'the print function'), ('input()', 'the input function'),
        ('>=', ' greater than or equal to '), ('<=', ' less than or equal to '),
        ('==', ' equals '), ('!=', ' does not equal '), ('<<', ' sends '),
        ('>>', ' reads '), (' += ', ' plus equals '), (' = ', ' gets '),
        (' * ', ' times '), (' % ', ' modulo '), (' // ', ' floor divided by '),
        ('\n', '. '), ('“','"'), ('”','"'), ('’',"'")]:
        text = text.replace(token,phrase)
    return ' '.join(text.split())


def phrases(text):
    # Limit synthesis latency and keep sentences below the model token budget.
    text = spoken(text[:650])
    while text:
        ends = [m.end() for m in re.finditer(r'[.!?](?=\s|$)', text[:185])]
        end = ends[0] if ends else len(text) if len(text)<=180 else text.rfind(' ',0,180)
        if end<=0:
            end = 180
        part, text = text[:end].strip(), text[end:].strip()
        if any(ch.isalnum() for ch in part):
            yield part


class NeuralVoice:
    def __init__(self, folder):
        sys.path.insert(0, str(folder/'runtime'))
        import sherpa_onnx as so
        model = so.OfflineTtsVitsModelConfig(
            model=str(folder/'en_US-lessac-medium.onnx'),
            tokens=str(folder/'tokens.txt'), data_dir=str(folder/'espeak-ng-data'))
        config = so.OfflineTtsConfig(
            model=so.OfflineTtsModelConfig(vits=model, num_threads=2, provider='cpu'))
        if not config.validate():
            raise RuntimeError('Invalid voice pack')
        self.engine = so.OfflineTts(config)

    def render(self, text, speed):
        import numpy as np
        audio = self.engine.generate(text, speed=speed)
        if audio.sample_rate != 22050:
            raise RuntimeError('Unexpected sample rate')
        wave = np.asarray(audio.samples, dtype=np.float32)
        return (np.clip(wave, -1, 1)*30000).astype('<i2').tobytes()
