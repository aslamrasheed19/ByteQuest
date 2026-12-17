#!/usr/bin/python3
import base64, gi, json, tempfile, subprocess, threading, sys
from pathlib import Path
from datetime import date
gi.require_version('Gtk','3.0')
try:
    gi.require_version('WebKit2','4.1')
except ValueError:
    gi.require_version('WebKit2','4.0')
from gi.repository import Gtk, WebKit2, GLib
ROOT=Path(__file__).resolve().parent
DATA=Path(GLib.get_user_data_dir())/'bytequest'/'progress.json'
course=json.loads((ROOT/'course.json').read_text())

def execute(lang,code,inputs):
    with tempfile.TemporaryDirectory() as folder:
        path=Path(folder)
        src='main.py' if lang=='py' else 'main.cpp'
        (path/src).write_text(code)
        def run(command,stdin='',compile=False):
            seconds=10 if compile else 2
            args=['/usr/bin/bwrap','--die-with-parent','--unshare-all','--new-session',
                  '--clearenv','--setenv','PATH','/usr/bin','--setenv','LANG','C.UTF-8',
                  '--ro-bind','/usr','/usr','--symlink','usr/lib','/lib','--symlink','usr/lib64','/lib64',
                  '--symlink','usr/bin','/bin','--dev','/dev','--proc','/proc',
                  '--bind' if compile else '--ro-bind',folder,'/lesson','--chdir','/lesson',
                  '--setenv','TMPDIR','/lesson','/usr/bin/prlimit',f'--cpu={seconds}','--as=536870912',
                  '--nproc=64','--core=0','--fsize='+str(8388608 if compile else 65536),'--']+command
            with tempfile.TemporaryFile() as output:
                try:
                    p=subprocess.run(args,input=(stdin+'\n').encode(),stdout=output,stderr=subprocess.STDOUT,timeout=seconds+3)
                except subprocess.TimeoutExpired:
                    return 'Time ran out. Check that your loops stop.',True
                output.seek(0)
                s=output.read(16000).decode(errors='replace').strip()
                if p.returncode:
                    return s or 'Program stopped. Check for an endless loop, too much output or invalid memory access.',True
                if len(s)>12000:return 'Too much output. Check your loops.',True
                return s,False
        if lang=='cpp':
            msg,bad=run(['g++','-std=c++17','-fmax-errors=3',src,'-o','answer'],compile=True)
            if bad:return [{'error':msg}]
        results=[]
        for i in inputs:
            s,bad=run(['python3','-I',src] if lang=='py' else ['./answer'],i)
            results.append({'error' if bad else 'out':s})
            if bad:break
        return results

def activate(app):
    if app.get_active_window():
        app.get_active_window().present()
        return
    win=Gtk.ApplicationWindow(application=app,title='ByteQuest')
    win.set_icon_from_file(str(ROOT/'icon.svg'))
    win.set_default_size(1190,825)
    win.set_size_request(790,550)
    view=WebKit2.WebView()
    manager=view.get_user_content_manager()
    def send(name,value):
        view.evaluate_javascript(name+'('+json.dumps(value)+')',-1,None,None,None,None)
        return False
    def receive(_,result):
        d=json.loads(result.get_js_value().to_string())
        if d['op']=='load':
            try:
                state=json.loads(DATA.read_text()) if DATA.exists() else {}
            except json.JSONDecodeError:
                DATA.rename(DATA.with_suffix('.damaged-'+str(GLib.get_real_time())))
                state={}
            send('init',[course,state,date.today().isoformat()])
        elif d['op']=='save':
            DATA.parent.mkdir(parents=True,exist_ok=True)
            tmp=DATA.with_suffix('.tmp')
            tmp.write_text(json.dumps(d['state']))
            tmp.replace(DATA)
        elif d['op']=='speak':
            def render():
                try:
                    audio = subprocess.run(
                        [sys.executable, str(ROOT/'voice.py'), d['style']],
                        input=d['text'][:650].encode(), capture_output=True,
                        check=True, timeout=5)
                    pcm = base64.b64encode(audio.stdout).decode('ascii')
                except (OSError, subprocess.SubprocessError):
                    pcm = ''
                GLib.idle_add(send, 'playSpeech', [d['serial'], pcm])
            threading.Thread(target=render,daemon=True).start()
        elif d['op']=='run':
            def work():
                try:r=execute(d['lang'],d['code'],d['inputs'])
                except Exception as e:r=[{'error':str(e)}]
                GLib.idle_add(send,'finish',[r,date.today().isoformat()])
            threading.Thread(target=work,daemon=True).start()
    manager.register_script_message_handler('game')
    manager.connect('script-message-received::game',receive)
    view.load_uri((ROOT/'index.html').as_uri())
    win.add(view)
    win.show_all()
    monitor = win.get_display().get_monitor_at_window(win.get_window())
    if monitor and monitor.get_workarea().height < 880:
        win.maximize()
if __name__=='__main__':
    app=Gtk.Application(application_id='local.bytequest.Learn')
    app.connect('activate',activate)
    app.run(sys.argv)
