#!/usr/bin/env python

#Tornado
from tornado.options import options, define
import tornado.httpserver
import tornado.ioloop
import tornado.web

#Import other files
from socket_handler import SocketHandler

define('port', type = int, default = 5500)
define('address', type = str, default = "0.0.0.0")

indexHtml = "index.html"

class RootHandler(tornado.web.RequestHandler):
    def get(self): self.render(indexHtml)

class PublicResourceHandler(tornado.web.StaticFileHandler): pass

def main():
    tornado_app = tornado.web.Application([
        ('/', RootHandler),
        (r'/websocket', SocketHandler),
        (r'/public/(.*)', PublicResourceHandler, {"path": "./public/"})
    ])
    server = tornado.httpserver.HTTPServer(tornado_app)
    server.listen(options.port)

    print("Server started")

    #Start server
    try:
        tornado.ioloop.IOLoop.instance().start()
    except KeyboardInterrupt:
        SocketHandler.fullStop()
        tornado.ioloop.IOLoop.instance().stop()

    # '\b\b' to remove '^C' when exited, via Ctrl + C
    print("\b\bServer stopped")

if __name__ == '__main__':
    main()