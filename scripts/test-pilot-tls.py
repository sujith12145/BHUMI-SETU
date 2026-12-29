"""Exercise pilot renewal as root in disposable Ubuntu /tmp directories only."""
from contextlib import redirect_stdout
from hashlib import sha256
from io import StringIO
import os
from pathlib import Path
import runpy
from subprocess import CalledProcessError
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch


pilot = SimpleNamespace(**runpy.run_path(str(Path(__file__).with_name('pilot-tls.py'))))


class PilotTLS(unittest.TestCase):
    def setUp(self):
        self.assertEqual(os.geteuid(), 0, 'Run in Ubuntu as root')
        scratch = TemporaryDirectory(prefix='bhumi-tls-', dir='/tmp')
        self.addCleanup(scratch.cleanup)
        self.base = Path(scratch.name)
        self.tls = self.base / 'tls'
        self.live = self.tls / 'live'
        self.current = self.live / 'current'
        self.cert = self.current / 'localhost.crt'
        pilot.write(self.base / 'wrapping.key', os.urandom(32))
        self.manage('prepare')
        pilot.write(self.tls / 'enabled', b'')
        self.original = self.preserved()

    def manage(self, action='check'):
        with redirect_stdout(StringIO()):
            pilot.manage(self.base, action)

    def preserved(self):
        return [sha256(path.read_bytes()).digest() for path in
                (self.live / 'root.crt', self.tls / 'issuer.crt', self.base / 'wrapping.key')]

    def replace_fixture(self, days, names=pilot.SAN):
        issuer = self.tls / 'issuer.crt'
        # Ubuntu OpenSSL 3.5 requires positive -days. Backdate only this synthetic
        # certificate, without moving the host clock or changing the timer.
        def fixture_openssl(*args, **kwargs):
            if days < 0 and '-days' in args:
                pos = args.index('-days')
                args = (*args[:pos], '-not_before', '20200101000000Z',
                        '-not_after', '20200102000000Z', *args[pos+2:])
            return pilot.openssl(*args, **kwargs)
        with patch.dict(pilot.sign.__globals__, openssl=fixture_openssl):
            leaf = pilot.sign(self.base, 'localhost', (self.current / 'localhost.key').read_bytes(),
                              issuer, (self.tls / 'issuer.key').read_bytes(), days,
                              'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\n'
                              'subjectAltName=' + names)
        self.cert.unlink()
        pilot.write(self.cert, leaf + issuer.read_bytes(), True)

    def test_renewal_and_catch_up(self):
        for days in (pilot.RENEW_BEFORE - 1, -1):
            with self.subTest(days=days):
                self.replace_fixture(days)
                if days < 0:
                    with self.assertRaises(CalledProcessError):
                        pilot.verify_leaf(self.tls, self.current.resolve())
                old = self.current.readlink()
                self.manage()
                renewed = self.current.readlink()
                self.assertNotEqual(old, renewed)
                pilot.verify_leaf(self.tls, self.current.resolve())
                self.manage()
                self.assertEqual(self.current.readlink(), renewed)
                self.assertEqual(self.preserved(), self.original)

    def test_missing_signing_key_cannot_reinitialize(self):
        key = self.tls / 'issuer.key'
        key.unlink()
        for action in ('check', 'prepare'):
            with self.assertRaises(FileNotFoundError):
                self.manage(action)
        self.assertFalse(key.exists())
        self.assertEqual(self.preserved(), self.original)

    def test_unsafe_link(self):
        self.current.unlink()
        self.current.symlink_to('../outside')
        with self.assertRaises(ValueError):
            self.manage('rotate')
        self.assertEqual(self.preserved(), self.original)

    def test_issuer_rejects_extra_names(self):
        for extra in ('DNS:outside.invalid', 'DNS:sub.localhost', 'IP:127.0.0.2'):
            with self.subTest(extra=extra):
                self.replace_fixture(30, pilot.SAN + ',' + extra)
                with self.assertRaises(CalledProcessError) as error:
                    pilot.verify_leaf(self.tls, self.current.resolve())
                self.assertIn(b'subtree violation', error.exception.stderr)


if __name__ == '__main__':
    os.umask(0o077)
    unittest.main()
