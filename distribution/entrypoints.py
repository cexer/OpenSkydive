"""Write platform entrypoints as bytes so the build host cannot translate EOLs."""
def write_entrypoints(stage):
    cmd = b'@echo off\r\nwhere node.exe >nul 2>nul\r\nif errorlevel 1 (echo Node.js 20 or newer is required. & exit /b 1)\r\nnode.exe "%~dp0install.mjs" %*\r\n'
    sh = b'#!/bin/sh\nset -eu\nhere=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)\nexec node "$here/install.mjs" "$@"\n'
    (stage / 'install.cmd').write_bytes(cmd)
    (stage / 'install.sh').write_bytes(sh)
    assert b'\r' not in (stage / 'install.sh').read_bytes()
    assert b'\r\r\n' not in (stage / 'install.cmd').read_bytes()
