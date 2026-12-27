import {spawnSync} from 'node:child_process'
const windows=process.platform==='win32'
const command=windows?'wsl.exe':'bash'
const args=windows?['-d','Ubuntu','--exec','bash']:[]
const result=spawnSync(command,[...args,'scripts/docker-local.sh',process.argv[2]],{stdio:'inherit'})
if(result.error)throw result.error
process.exitCode=result.status??1
