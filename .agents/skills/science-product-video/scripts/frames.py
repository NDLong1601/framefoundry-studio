"""Independent Chrome sessions produce deterministic frames for a single encoder."""

import os
from contextlib import contextmanager
from queue import Full, Queue
from threading import Event, Thread


def worker_count(requested, width, length):
    if requested:
        return min(length, requested)
    if width < 720 or length < 90:
        return 1
    count = max(1, min(3, (os.cpu_count() or 2) // 4))
    try:
        import psutil

        count = min(count, max(1, int(psutil.virtual_memory().available / (1.5 * 1024**3))))
    except ImportError:
        pass
    return count


@contextmanager
def ordered_frames(open_page, draw, first, lo, hi, count):
    # Playwright objects cannot cross threads. Each lane only owns its own page.
    # Bound the number of pre-rendered frames even if a single frame is slow.
    stop = Event()
    queues = [Queue(3) for _ in range(count)]

    def send(slot, value):
        while not stop.is_set():
            try:
                queues[slot].put(value, timeout=0.25)
                return
            except Full:
                continue

    def worker(slot):
        try:
            with open_page() as page:
                for index in range(lo + slot, hi, count):
                    if stop.is_set():
                        break
                    send(slot, draw(page, index))
        except BaseException as exc:  # noqa: BLE001 - forward failures to the encoder thread
            send(slot, exc)

    def consume():
        for index in range(lo, hi):
            slot = (index - lo) % count
            value = queues[slot].get() if slot else draw(first, index)
            if isinstance(value, BaseException):
                raise RuntimeError(f"Frame {index}, lane {slot}: {value}") from value  # noqa: TRY004
            yield index, value

    threads = [Thread(target=worker, args=(slot,)) for slot in range(1, count)]
    try:
        for thread in threads:
            thread.start()
        yield consume()
    finally:
        stop.set()
        for thread in threads:
            if thread.ident:
                thread.join()
