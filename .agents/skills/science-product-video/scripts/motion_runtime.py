"""Canvas renderer dependency. Pin GSAP once, then work entirely from local files."""
from pathlib import Path
import hashlib
import io
import tarfile
import tempfile
from urllib.request import urlopen

SHA = "96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6"
URL = "https://registry.npmjs.org/gsap/-/gsap-3.13.0.tgz"


def resolve(root):
    dest = Path(root) / "tmp/science-gsap/3.13.0/gsap.min.js"
    if dest.is_file() and hashlib.sha256(dest.read_bytes()).hexdigest() == SHA:
        return dest
    local = Path(root) / "node_modules/gsap/dist/gsap.min.js"
    if local.is_file() and hashlib.sha256(local.read_bytes()).hexdigest() == SHA:
        data = local.read_bytes()
    else:
        try:
            with urlopen(URL, timeout=25) as response:
                payload = response.read(12_000_000)
            with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as bundle:
                data = bundle.extractfile("package/dist/gsap.min.js").read(200_000)
        except (OSError, KeyError, tarfile.TarError) as exc:
            raise RuntimeError(f"GSAP 3.13.0 unavailable. Copy dist/gsap.min.js to {dest}") from exc
    if hashlib.sha256(data).hexdigest() != SHA:
        raise ValueError("GSAP 3.13.0 checksum failed")
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as tmp:
        tmp.write(data)
    Path(tmp.name).replace(dest)
    return dest
