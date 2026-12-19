# ByteQuest

An offline Ubuntu game for learning Python 3 and C++17. Start by printing a message, learn to read input and progress to coding interview problems. Byte, a pixel-art robot, helps you along the way.

**AI disclosure — This project was completely rise coded with AI (100% AI-generated, also known as vibe coding).** OpenAI Codex wrote the application code, interface, original pixel artwork, curriculum, reference solutions, tests and documentation from the creator’s instructions. AI-generated material can contain mistakes. Please review it before relying on it.

ByteQuest is an independent project. It has no affiliation with Duolingo, LeetCode or Google.

## Start on Ubuntu

Tested on Ubuntu 22.04 Desktop with Python 3, GTK 3, WebKitGTK 4.0, G++ and Bubblewrap. The app also looks for the WebKitGTK 4.1 introspection package. It needs a graphical desktop, a recent WebKitGTK with evaluate_javascript support, and working user namespaces for Bubblewrap.

1. Extract the ZIP or clone the repository. Open a terminal in the folder containing bytequest.py.
2. If dependencies are missing, install them with the following commands on Ubuntu 22.04.

```sh
sudo apt update
sudo apt install python3 python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.0 g++ bubblewrap util-linux python3-pip python3-numpy
```

On releases that package WebKitGTK 4.1, substitute `gir1.2-webkit2-4.1` for `gir1.2-webkit2-4.0`.

3. Set up Byte’s natural English voice once while online. Run this as your regular user. You can skip this step for text-only lessons with music and effects.

```sh
/usr/bin/python3 install_voice.py
```

The installer downloads the [Piper Lessac medium English model](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), checks its SHA-256 hash, installs the [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) runtime into a private folder, and tests speech. The combined download is about 82 MB on Ubuntu 22.04 x86-64. It uses about 122 MiB installed. The model card is included with the downloaded voice. A Python version change may require rerunning the installer.

4. Launch the game as your regular user.

```sh
/usr/bin/python3 bytequest.py
```

5. Optionally register the current folder with the Ubuntu applications menu.

```sh
sh install.sh
```

Search for **ByteQuest** in Applications. Keep the folder in place. Rerun the installer if you move the folder. The launcher points directly to the source. Opening index.html alone will not start the game.

## Your first five minutes

- Open **Learn**, choose C++ or Python and press **Start** on **Before Hello, World!**. Read the chapter from top to bottom or use the side menu to revisit a topic.
- Tap the speaker on a note to hear it. In **Explore the program**, tap a symbol or word to inspect what it does. Try the hash, the header and the output operator in C++.
- Answer the quick check at the bottom. If you miss it, Byte explains the point and you can try again.
- Open the first coding task. Change only the text inside the quotes. Use **Run code** to see what happens, then **Check answer** to submit. The next problem asks you to write the output instruction.
- Finish the core problems to advance. Extra practice is optional. You can preview later notes at any time. **Practice** offers separate drills without a chapter prerequisite.

## Meet the speaking Byte

- Tap Byte in the landscape to make the robot jump and share a tip. Open **Byte’s playground** to change values and see a Python or C++ example run one step at a time. Try printing a message, adding two numbers, counting through a loop or searching a list. Use **Back**, **Step**, **Play** and **Pause** to control the demonstration. The playground illustrates prepared examples independently of your editor.
- Byte reads tasks, hints and quiz questions aloud and gives spoken feedback. Select **Listen** to hear the current lesson and explanation. Select **Stop** or press Escape to interrupt speech. Escape also dismisses dialogs.
- The speaker button opens **Sound & motion**. Choose 0.85×, 1× or 1.15× speech speed, preview the voice, adjust volume, or switch automatic speech, sound effects and animation on or off separately. Settings are saved with your progress. Automatic speech and effects start enabled at 55% volume.
- An original eight-bar background theme starts with the first click or keypress. Soft chords and a light melody loop at 76 BPM. Music starts at 22% of master volume and automatically fades down while Byte speaks. Use **Background music** and **Music level** in the speaker menu to change it independently.
- Original synthesized tones accompany taps, runs, hints, retries, correct answers and milestones. Completing a challenge triggers a burst of color. The app respects the system preference for reduced motion when WebKit reports it.
- Speech uses Piper neural synthesis on the CPU. Byte buffers longer explanations sentence by sentence and reads common coding symbols as words. Web Audio plays both voice and effects. Text lessons still work without speech packages. After setup, speech runs locally with no microphone or cloud service.

## Features

- **54 chapters** with 197 short notes, 54 comprehension checks, interactive first programs, and chapter exercises in the same scrolling view. Learn at your own pace with a saved reading position.
- **372 coding exercises** across both languages. There are 208 in C++ and 164 in Python. Each has starter code, a reference solution and expected output tests.
- **120 practice drills per language** are also searchable in Practice. These are included in the totals above. Practice the same topic in both languages without losing your place.
- **Interview with Byte** offers 40 multiple-choice questions per language, including 25 shared fundamentals and 15 language-specific questions each. Topics include complexity, data structures, OOP, recursion, Python collections and C++ references. Choices rotate, mistakes get an explanation and retry, and correct answers are remembered separately from coding XP.
- **Byte the robot** suggests the next step and offers a lesson explanation, hints, worked examples, common error guidance and a reference solution. Byte uses local rules and written guidance. It does not call an AI service or support free-form chat.
- **Real code execution** with editable starter code, custom standard input, compiler diagnostics, a reset confirmation, four-space Tab insertion and Ctrl+Enter to run. Check answer reports the first failing input with expected and actual output.
- **XP and levels** give 10 to 55 XP for a first guided solve and 10 XP for each new extra drill. Every 100 XP advances a level. Both languages contribute to your profile.
- **Daily quests and streaks** track 1, 3 and 5 distinct solved exercises in a local calendar day. The weekly calendar runs Monday to Sunday. Replaying a problem can maintain a streak, but each problem counts only once per day. Quizzes have their own progress.
- **21 badges** reward your first solve and first chapter, both languages, a three-day streak, 100 XP and 16 individual milestones.
- **Practice and review** let you restart completed exercises from their starter without overwriting the original saved solution. Replaying gives no duplicate XP.
- **Offline desktop interface** with Material-inspired dark surfaces, rounded controls, illustrated landscapes and an original animated robot celebration. The UI uses GTK and WebKitGTK on Ubuntu. No Android runtime, account, API key, bundled compiler, web server or external asset download is needed.
- **Local saves** include code drafts, active language, completed steps, quiz progress and activity dates. Data lives in `~/.local/share/bytequest/progress.json` by default, or under `$XDG_DATA_HOME/bytequest`. Close the game before backing up or restoring that file. No personal progress is bundled.

## Learning path

The C++ path uses the [LearnCpp chapter index](https://www.learncpp.com/) as a topic outline. The 38 chapters include original lessons for the numbered chapter topics 0–28, optional topics O and F, an extra introductory arithmetic chapter, and six problem-solving chapters. The notes condense these topics into short lessons. They do not reproduce the full LearnCpp textbook or its appendices.

| Path | Topics in order |
| --- | --- |
| C++ · First programs | Reading source, standard headers, input, output, arithmetic, functions, files, debugging and data types |
| C++ · Decisions and types | Strings, operators, bits, scope, loops, validation, conversions, overloads and compile-time evaluation |
| C++ · Objects and collections | References, pointers, structs, classes, vectors, fixed arrays, iterators, allocation and callable objects |
| C++ · Advanced language features | Operator overloads, ownership, object relationships, inheritance, virtual calls, templates, exceptions and streams |
| Python · 10 foundations chapters | Output, input, arithmetic, decisions, loops, text, functions, lists, error handling and classes |
| Both · 6 challenge chapters each | Number puzzles, hash tables, two pointers, binary search, windows, stacks and dynamic programming |

The interview drills add prime testing, digit puzzles, Fibonacci, GCD, LCM, recursion, FizzBuzz, anagrams, missing numbers and XOR. These are small practice problems for building toward interview platforms. They do not cover every possible interview topic.

## Execution and limitations

Python runs locally in isolated interpreter mode. C++ compiles with G++ using C++17, standard headers and explicit std:: names. Each submission uses a temporary folder. Bubblewrap creates isolated namespaces, exposes /usr read-only and restricts writes during execution. Resource limits cover CPU time, address space, output and process counts. Compilation may take several seconds.

If you see a Bubblewrap permissions error, check your Ubuntu user namespace configuration with your system administrator. The runner has no unrestricted fallback. Use your own learning code only. This desktop practice tool has not been audited for running hostile submissions or hosting public users.

The checker compares text after trimming outer whitespace. It tests sample cases and does not prove correctness, enforce a requested algorithm or measure asymptotic complexity. Use small inputs and plain ASCII for comparable text behavior. C++ integer sizes and Python arithmetic can differ. A solution that passes examples can still fail on other inputs.

## Project files and testing

- `bytequest.py` starts the desktop app, saves progress and runs code.
- `index.html`, `material.css` and `app.js` implement the screens, quizzes, tutor, editor and rewards.
- `play.js` handles the playground, sound effects, playback and reactions. `install_voice.py` sets up the neural model and `narration.py` prepares phrases and generates offline speech.
- `scene.js` and `icon.svg` draw the artwork locally.
- `study.js` and `study.css` implement the chapter map, code reader, checks, exercises and Material-inspired palette.
- `chapters.json` contains original notes, chapter check answers, core and optional exercise sequences, and 52 language-specific problems.
- `course.json` holds the shared bank of 160 problems in each language. Each language entry contains starter code, solution, original fragment and replacement fragment. Keep lesson order stable because progress uses numeric positions.
- `install.sh` registers a per-user launcher. Remove `~/.local/share/applications/local.bytequest.Learn.desktop` to unregister it when using the default data directory.
- `verify.py` runs the reference solutions against the bundled tests. C++ compilation can take several minutes.

```sh
/usr/bin/python3 verify.py py
/usr/bin/python3 verify.py cpp
```
