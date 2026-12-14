"""Browser settings shared by the render scripts.

Windows and macOS always give Chrome a hardware GPU (Direct3D or Metal), so they render natively.
Only a Linux machine without `nvidia-smi` (the cloud container) needs SwiftShader and the bundled browsers.
"""
import os
import shutil
import sys

LINUX_BROWSERS = '/opt/pw-browsers'


def has_gpu():
    return sys.platform in ('win32', 'darwin') or bool(shutil.which('nvidia-smi'))


def render_env(base=None):
    env = dict(os.environ if base is None else base)
    if sys.platform.startswith('linux') and not shutil.which('nvidia-smi'):
        if os.path.isdir(LINUX_BROWSERS):
            env.setdefault('PLAYWRIGHT_BROWSERS_PATH', LINUX_BROWSERS)
        env.setdefault('PAPERCRAFT_SWIFTSHADER', '1')
    return env
