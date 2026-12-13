from itertools import count
from pathlib import Path


DELIVERY_ROOT = Path(__file__).resolve().parents[2] / 'out' / 'video-giay'


def reserve_delivery_dir(name):
    DELIVERY_ROOT.mkdir(parents=True, exist_ok=True)
    for number in count(1):
        folder = DELIVERY_ROOT / (name if number == 1 else f'{name}-{number}')
        try:
            folder.mkdir()
        except FileExistsError:
            continue
        return folder
