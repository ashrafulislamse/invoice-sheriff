"""Password hashing — PBKDF2-SHA256.

Replaces bcrypt from the Cloud Run build: bcrypt is a native C extension and
cannot load in the Python Workers (Pyodide) runtime. Pyodide also strips the
OpenSSL-backed ``hashlib.pbkdf2_hmac`` fast path, but ``hashlib.sha256`` and
``hmac`` are available, so PBKDF2 is implemented directly (RFC 2898). Hashes
are stored as ``pbkdf2_sha256$<iterations>$<salt-hex>$<digest-hex>``; the
seed re-hashes the demo account on first boot, so no legacy bcrypt hashes
need to be verified.
"""

from __future__ import annotations

import hashlib
import hmac
import secrets

_ITERATIONS = 100_000


def _pbkdf2_sha256(password: bytes, salt: bytes, iterations: int, dklen: int = 32) -> bytes:
    """PBKDF2-HMAC-SHA256 (RFC 2898 §5.2) on top of hmac + hashlib.sha256."""
    blocks = (dklen + 31) // 32
    derived = bytearray()
    for block_index in range(1, blocks + 1):
        u = hmac.new(
            password, salt + block_index.to_bytes(4, "big"), hashlib.sha256
        ).digest()
        acc = int.from_bytes(u, "big")
        for _ in range(iterations - 1):
            u = hmac.new(password, u, hashlib.sha256).digest()
            acc ^= int.from_bytes(u, "big")
        derived.extend(acc.to_bytes(32, "big"))
    return bytes(derived[:dklen])


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = _pbkdf2_sha256(password.encode(), bytes.fromhex(salt), _ITERATIONS)
    return f"pbkdf2_sha256${_ITERATIONS}${salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        algo, iterations, salt, expected = stored.split("$")
        if algo != "pbkdf2_sha256":
            return False
        digest = _pbkdf2_sha256(
            password.encode(), bytes.fromhex(salt), int(iterations)
        )
        return hmac.compare_digest(digest.hex(), expected)
    except (ValueError, TypeError):
        return False
