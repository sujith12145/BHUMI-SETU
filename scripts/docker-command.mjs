import {spawnSync} from 'node:child_process'
const windows=process.platform==='win32'
const command=windows?'wsl.exe':'bash'
const args=windows?['-d','Ubuntu','--exec','bash']:[]
const script=process.argv[2]==='backup'?'scripts/backup-pilot.sh':'scripts/docker-local.sh'
const result=spawnSync(command,[...args,script,process.argv[2]],{stdio:'inherit'})
if(result.error)throw result.error
process.exitCode=result.status??1
