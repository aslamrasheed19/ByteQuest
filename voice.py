"""Synthesize Byte's voice to mono PCM in a short-lived process, entirely offline."""
import ctypes as C
import sys

def synthesize(text, style):
    engine = C.CDLL('libespeak-ng.so.1')
    rate = engine.espeak_Initialize(2, 0, None, 0)  # synchronous retrieval
    if rate != 22050:
        raise RuntimeError('Unexpected eSpeak NG sample rate')
    voice, speed, pitch = {
        'bright': (b'en-us+f3', 155, 62),
        'calm': (b'en-us+m3', 135, 42),
        'robot': (b'en+croak', 155, 56)
    }[style]
    if engine.espeak_SetVoiceByName(voice):
        raise RuntimeError('Voice unavailable')
    engine.espeak_SetParameter(1, speed, 0)
    engine.espeak_SetParameter(3, pitch, 0)
    if style == 'robot':
        engine.espeak_SetParameter(4, 6, 0)
    chunks = []

    @C.CFUNCTYPE(C.c_int, C.c_void_p, C.c_int, C.c_void_p)
    def collect(samples, count, events):
        if samples and count:
            chunks.append(C.string_at(samples, count * 2))
        return 0

    engine.espeak_SetSynthCallback(collect)
    data = text.encode('utf-8')
    if engine.espeak_Synth(data, C.c_size_t(len(data)+1), 0, 1, 0, 1, None, None):
        raise RuntimeError('Speech synthesis failed')
    return b''.join(chunks)

if __name__ == '__main__':
    sys.stdout.buffer.write(synthesize(sys.stdin.read(650), sys.argv[1]))
