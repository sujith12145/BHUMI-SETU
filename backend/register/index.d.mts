import type { IncomingMessage, ServerResponse } from 'node:http'
export function createRegisterMiddleware(): {
  (req:IncomingMessage,res:ServerResponse,next:(error?:unknown)=>void):void
  close():void
}
