#!/usr/bin/python3
"""Private Ubuntu pilot only. No Docker access, network or database operations."""
import argparse
from contextlib import contextmanager
import fcntl
import hashlib
import os
from pathlib import Path
import re
import secrets
import stat
import subprocess
import sys
import tempfile

BASE = Path('/var/lib/bhumisetu-rehearsal')
VERSION = re.compile(r'v-[0-9a-f]{24}')
DAY = 86400
LIFETIME = 90
RENEW_BEFORE = 30
# Keep the root offline permanently. Only a name-constrained issuer survives.
CA_DAYS = 36525
SAN = 'DNS:localhost,IP:127.0.0.1'
CONSTRAINTS = ('critical,permitted;DNS:localhost,excluded;DNS:.localhost,'
               'permitted;IP:127.0.0.1/255.255.255.255,excluded;IP:0:0:0:0:0:0:0:0/0:0:0:0:0:0:0:0')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check(path, mode, gid=0, directory=False):
    info = path.lstat()
    kind = stat.S_ISDIR(info.st_mode) if directory else stat.S_ISREG(info.st_mode) and info.st_nlink == 1
    require(kind and (info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode)) == (0, gid, mode),
            f'Missing or unsafe TLS path: {path.name}')


def openssl(*args, data=None):
    return subprocess.run(['/usr/bin/openssl', *args], input=data, check=True, timeout=15,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


def key(curve):
    return openssl('genpkey', '-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:' + curve)


def flush_dir(path):
    fd = os.open(path, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def write(path, data, public=False):
    with path.open('xb') as stream:
        stream.write(data)
        stream.flush()
        if public:
            os.fchown(stream.fileno(), 0, 1000)
        os.fchmod(stream.fileno(), 0o440 if public else 0o400)
        os.fsync(stream.fileno())


def serial():
    return '0x01' + secrets.token_hex(18)


def sign(stage, subject, private, ca, signing_key, days, extensions):
    csr = stage / 'request.csr'
    ext = stage / 'extensions.cnf'
    write(csr, openssl('req', '-new', '-key', '/dev/stdin', '-subj', '/CN=' + subject, data=private))
    write(ext, ('subjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid:always\n'
                'extendedKeyUsage=serverAuth\n' + extensions + '\n').encode())
    pem = openssl('x509', '-req', '-in', csr, '-CA', ca, '-CAkey', '/dev/stdin',
                  '-set_serial', serial(), '-days', str(days), '-sha384', '-extfile', ext, data=signing_key)
    csr.unlink()
    ext.unlink()
    return pem


def initialize(base):
    """Publish a complete independent TLS tree in one rename. Never replace an existing anchor."""
    tls = base / 'tls'
    require(not os.path.lexists(tls), 'TLS already provisioned')
    with tempfile.TemporaryDirectory(dir=base, prefix='.pilot-init-') as scratch:
        stage = Path(scratch) / 'tls'
        stage.mkdir(0o700)
        live = stage / 'live'
        live.mkdir()
        tag = secrets.token_hex(8)
        # The root key only travels over anonymous pipes, never to disk or to Docker.
        root_key = key('secp384r1')
        root = openssl('req', '-new', '-x509', '-key', '/dev/stdin', '-sha384', '-days', str(CA_DAYS),
                       '-subj', '/CN=BhumiSetu Pilot Root ' + tag, '-set_serial', serial(),
                       '-addext', 'basicConstraints=critical,CA:TRUE,pathlen:1',
                       '-addext', 'keyUsage=critical,keyCertSign,cRLSign',
                       '-addext', 'extendedKeyUsage=serverAuth',
                       '-addext', 'subjectKeyIdentifier=hash', data=root_key)
        write(live / 'root.crt', root, True)
        write(stage / 'anchor.sha256', hashlib.sha256(root).digest())
        issuer_key = key('secp384r1')
        issuer = sign(stage, 'BhumiSetu Pilot Issuer ' + tag, issuer_key, live / 'root.crt',
                      root_key, CA_DAYS - 1, 'basicConstraints=critical,CA:TRUE,pathlen:0\n'
                      'keyUsage=critical,keyCertSign,cRLSign\nnameConstraints=' + CONSTRAINTS)
        del root_key
        write(stage / 'issuer.crt', issuer)
        write(stage / 'issuer.key', issuer_key)
        os.chown(live, 0, 1000)
        live.chmod(0o750)
        validate_authority(stage)
        issue(stage)
        flush_dir(stage)
        stage.rename(tls)
        flush_dir(base)


def pair(cert, private):
    require(openssl('x509', '-in', cert, '-pubkey', '-noout') ==
            openssl('pkey', '-in', private, '-pubout'), 'Certificate and private key differ')


def validate_authority(tls):
    live = tls / 'live'
    check(live, 0o750, 1000, True)
    for name in ('issuer.key', 'issuer.crt', 'anchor.sha256'):
        check(tls / name, 0o400)
    root = live / 'root.crt'
    check(root, 0o440, 1000)
    require(hashlib.sha256(root.read_bytes()).digest() == (tls / 'anchor.sha256').read_bytes(),
            'Pilot trust anchor changed')
    issuer = tls / 'issuer.crt'
    pair(issuer, tls / 'issuer.key')
    openssl('verify', '-x509_strict', '-check_ss_sig', '-trusted', root, issuer)
    for path in (root, issuer):
        openssl('x509', '-in', path, '-noout', '-checkend', str(DAY * (LIFETIME + 1)))


def verify_leaf(tls, path, allow_expired=False):
    check(path, 0o750, 1000, True)
    cert = path / 'localhost.crt'
    private = path / 'localhost.key'
    for item in (cert, private):
        check(item, 0o440, 1000)
    chain = cert.read_bytes()
    require(chain.count(b'-----BEGIN CERTIFICATE-----') == 2 and
            chain.endswith((tls / 'issuer.crt').read_bytes()), 'Unexpected local chain')
    pair(cert, private)
    openssl('verify', '-x509_strict', '-purpose', 'sslserver', '-trusted', tls / 'live/root.crt',
            '-untrusted', tls / 'issuer.crt', '-verify_hostname', 'localhost', '-verify_ip', '127.0.0.1',
            *(['-no_check_time'] if allow_expired else []), cert)


def issue(tls):
    live = tls / 'live'
    version = 'v-' + secrets.token_hex(12)
    # Stage with root-only permissions. Link swaps are atomic, including after power loss.
    with tempfile.TemporaryDirectory(dir=live, prefix='.stage-') as scratch:
        stage = Path(scratch)
        folder = stage / version
        folder.mkdir()
        private = key('prime256v1')
        leaf = sign(stage, 'localhost', private, tls / 'issuer.crt', (tls / 'issuer.key').read_bytes(),
                    LIFETIME, 'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\n'
                    'subjectAltName=' + SAN)
        write(folder / 'localhost.crt', leaf + (tls / 'issuer.crt').read_bytes(), True)
        write(folder / 'localhost.key', private, True)
        os.chown(folder, 0, 1000)
        folder.chmod(0o750)
        verify_leaf(tls, folder)
        flush_dir(folder)
        folder.rename(live / version)
        flush_dir(live)
        link = stage / 'current'
        link.symlink_to(version)
        link.replace(live / 'current')
        flush_dir(live)


@contextmanager
def locked(base):
    fd = os.open(base, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        yield
    finally:
        os.close(fd)


def manage(base, action):
    check(base, 0o700, directory=True)
    with locked(base):
        tls = base / 'tls'
        if action == 'prepare' and not os.path.lexists(tls):
            initialize(base)
        check(tls, 0o700, directory=True)
        if action != 'prepare':
            check(tls / 'enabled', 0o400)
        validate_authority(tls)
        live = tls / 'live'
        old = os.readlink(live / 'current')
        require(VERSION.fullmatch(old), 'Unsafe active TLS path')
        verify_leaf(tls, live / old, allow_expired=True)
        cert = live / old / 'localhost.crt'
        try:
            openssl('x509', '-in', cert, '-noout', '-checkend', str(RENEW_BEFORE * DAY))
            due = False
        except subprocess.CalledProcessError as error:
            if error.returncode != 1:
                raise
            due = True
        if action != 'status' and (due or action == 'rotate'):
            issue(tls)
            print('Renewed the localhost certificate and key. The trust anchor is unchanged.')
            # Retain just the previous generation for recovery. Only remove known key pairs.
            current = os.readlink(live / 'current')
            for path in live.iterdir():
                if VERSION.fullmatch(path.name) and path.name not in (current, old):
                    check(path, 0o750, 1000, True)
                    for name in ('localhost.key', 'localhost.crt'):
                        check(path / name, 0o440, 1000)
                        (path / name).unlink()
                    path.rmdir()
        elif due:
            print('Renewal is due.')
        else:
            print('Certificate current. No renewal needed.')
        verify_leaf(tls, live / os.readlink(live / 'current'))
        for label, path in [('Root', live / 'root.crt'), ('Issuer', tls / 'issuer.crt'),
                            ('Server', live / 'current/localhost.crt')]:
            info = openssl('x509', '-in', path, '-noout', '-enddate', '-fingerprint', '-sha256')
            print(label, info.decode().strip())


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('action', choices=['prepare', 'check', 'rotate', 'status'])
    parser.add_argument('--test-dir', type=Path)
    args = parser.parse_args()
    os.umask(0o077)
    try:
        require(os.geteuid() == 0, 'Use the Ubuntu Docker host root account')
        if args.test_dir:
            require(re.fullmatch(r'/tmp/bhumi-ci\.[a-zA-Z0-9]{10}', str(args.test_dir)), 'Invalid test path')
        manage(args.test_dir or BASE, args.action)
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        print('Pilot TLS check failed:', exc, file=sys.stderr)
        sys.exit(1)
