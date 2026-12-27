#!/usr/bin/env python3
"""Preview the site at http://localhost:8000 with clean links, like GitHub Pages."""
import http.server,os,sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,path):
        p=super().translate_path(path)
        return p+'.html' if not os.path.exists(p) and os.path.exists(p+'.html') else p
    def log_message(self,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8000),H).serve_forever()
