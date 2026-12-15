"""Suggest action and coverage from Vietnamese word timings. No files are modified."""

import argparse
import json
import re
from pathlib import Path

from camera_cues import tokens

# Phrases, intent, action, coverage. Prefer the most specific phrase at each word.
RULES = [
    (
        'trao đổi quà|trao quà|đưa cho|bốc trúng|nhận quà|đưa lại',
        'celebrate',
        'Chuyển đồ từ tay người trao sang người nhận',
        'Toàn hai người, cận lúc cả hai cùng giữ đồ, trở lại người nhận',
    ),
    (
        'ngồi xuống|đứng lên|đứng dậy|bước vào|đi tới|chạy tới|ghé vào|đến công ty',
        'discover',
        'Di chuyển đến vị trí mới, dừng chân rồi xoay người',
        'Góc rộng thấy chân và điểm đến',
    ),
    (
        'kéo xà|đẩy tạ|cầm thanh tạ|nắm tay|bắt tay|lớp đệm|hở ngón|co giãn|cầm lên|kéo ra|ấn xuống',
        'discover',
        'Cho nhân vật thử bằng tay rồi quan sát kết quả',
        'Cận điểm chạm rồi chuyển sang mắt',
    ),
    (
        'mỗi ô|mở dần|mở hộp|mở nắp|mở cửa|đóng cửa|treo lên|đặt lên|đặt xuống',
        'discover',
        'Đưa tay tới, giữ vật qua chuyển động rồi nhả',
        'Giữ tay và vật cùng khung trước khi đổi góc',
    ),
    (
        'giật nảy|giật mình|nhưng|muốn xỉu|bất ngờ|phồng rộp|rát đỏ|hú hồn',
        'surprise',
        'Dừng lại, rụt người và nhìn bạn diễn',
        'Cận phản ứng rồi đảo sang bạn diễn',
    ),
    (
        'ngân sách|đọc luật|đắt quá|ngại|bối rối|nhục|đắn đo|vẫn phải|phân vân',
        'hesitate',
        'Ngập ngừng và nhìn sang người đối diện',
        'Giữ hai gương mặt để thấy độ trễ',
    ),
    (
        'dễ chịu|nhẹ nhõm|nhẹ cả người|đỡ đau|êm hơn|giảm hẳn|thoáng khí|không bị hầm bí|không còn đau|không bị đau',
        'relief',
        'Thử lại động tác, thả vai và thở ra',
        'Mở rộng từ chi tiết đến nét mặt',
    ),
    (
        'tuyệt quá|vui quá|vỗ tay|ăn mừng|đập tay|mua rồi',
        'celebrate',
        'Để bạn diễn hưởng ứng sau người chính',
        'Khung rộng cho cả nhóm',
    ),
    (
        'bấm giỏ|nhấn giỏ|xem thử|phát hiện|tìm thấy|nâng ngân sách',
        'discover',
        'Nhìn về vật được nhắc tới rồi nhìn lại người xem',
        'Giữ vật và tay trong khung, chừa phụ đề',
    ),
]
INDEX = {}
for phrases, intent, action, camera in RULES:
    for phrase in phrases.split('|'):
        seq = tokens(phrase)
        INDEX.setdefault(seq[0], []).append((seq, intent, action, camera))
NEGATIVE = {'đừng', 'chẳng', 'không', 'chớ', 'chưa', 'cấm'}
MODIFIERS = {
    'cần',
    'phải',
    'nên',
    'muốn',
    'được',
    'luôn',
    'hề',
    'vội',
    'có',
    'bị',
    'thể',
    'dám',
    'định',
    'còn',
    'bao',
    'giờ',
    'nữa',
    'vẫn',
    'sẽ',
}


LINKS = {
    'nhưng': 'contrast',
    'mà': 'contrast',
    'nên': 'result',
    'rồi': 'sequence',
    'sau': 'sequence',
    'thì': 'result',
    'là': 'result',
}


def suggest(timeline, start=0, end=None):
    """Use punctuation and spoken gaps to bound negation and link adjacent beats."""
    end = timeline['duration'] if end is None else end
    words = []
    clause = sentence = 0
    previous_end = None
    for word in timeline['words']:
        t = word['s']
        if t >= end:
            break
        if previous_end is not None and t - previous_end > 0.8:
            clause += 1
            sentence += 1
        previous_end = word.get('e', t)
        for fragment in re.split(r'([.,!?…;:])', word['w']):
            if fragment in ('.', '!', '?', '…'):
                sentence += 1
            if fragment in ('.', '!', '?', '…', ',', ';', ':'):
                clause += 1
            words.extend((name, t, clause, sentence) for name in tokens(fragment))
    names = [w[0] for w in words]
    plans = []
    i = 0
    last_end = 0
    sentence_start = start
    while i < len(words):
        word, t, section, line = words[i]
        if i and line != words[i - 1][3]:
            sentence_start = max(start, t)
        for seq, intent, action, camera in sorted(INDEX.get(word, []), key=lambda rule: -len(rule[0])):
            stop = i + len(seq)
            if names[i:stop] != seq or words[stop - 1][2] != section:
                continue
            j = i - 1
            while j >= max(0, i - 6) and words[j][2] == section and names[j] in MODIFIERS:
                j -= 1
            if j >= 0 and words[j][2] == section and names[j] in NEGATIVE:
                break
            if t < start:
                break
            phrase = ' '.join(seq)
            relation = 'start'
            prior = None
            if plans and words[last_end - 1][3] == line and t - plans[-1]['t'] <= 4:
                # Keep "nhưng" available for legacy auto direction. A more
                # specific reaction refers back to the action before it.
                prev = len(plans) - 1
                if plans[prev]['cue'] == 'nhưng':
                    prev -= 1
                    relation = 'contrast'
                else:
                    relation = next(
                        (LINKS[w] for w in reversed(names[last_end:i]) if w in LINKS), 'sequence'
                    )
                if phrase == 'nhưng':
                    relation = 'contrast'
                if prev >= 0 and plans[prev]['t'] >= sentence_start and t - plans[prev]['t'] <= 4:
                    prior = plans[prev]['t']
            score = (
                0
                if phrase == 'nhưng'
                else len(seq) + (2 if prior is not None and relation in ('contrast', 'result') else 0)
            )
            plans.append(
                {
                    't': t,
                    'cue': phrase,
                    'intent': intent,
                    'action': action,
                    'camera': camera,
                    'relation': relation,
                    'previous': prior,
                    'score': score,
                }
            )
            last_end = stop
            i = stop - 1
            break
        i += 1
    return plans


def infer(scene, timeline):
    plan = scene.get('direction')
    if not isinstance(plan, dict) or plan.get('intent') not in ('auto', 'context'):
        return
    if 'on' in plan:
        raise ValueError(f'{scene["id"]}: auto chooses the cue, use an explicit intent with on')
    start, end = scene['start'], scene['end']
    options = suggest(timeline, start, end)
    contextual = plan['intent'] == 'context'
    if contextual:
        options.sort(key=lambda m: -m['score'])
    for match in options:
        if end - match['t'] < (0.78 if plan.get('partner') else 0.55):
            continue
        if contextual and match['previous'] is not None and match['relation'] in ('result', 'contrast'):
            # Let the listener register the preceding action before reacting.
            before = match['previous'] - start
            if plan.get('partner') and match['t'] - match['previous'] >= 0.45:
                scene.setdefault('acts', []).append(
                    {
                        'id': plan['partner'],
                        't': round(before, 6),
                        'lookAt': plan['lead'],
                        'mood': 'curious',
                        'dur': 0.24,
                    }
                )
        plan.update(intent=match['intent'], on=round(match['t'] - start, 6))
        return
    raise ValueError(f'{scene["id"]}: no usable action cue, choose an explicit intent and on')


def brief(timeline, plans):
    """Show all spoken text and action cues without the per-frame audio envelope."""
    words = timeline['words']
    print(f'{timeline["duration"]:.2f} s')
    lines = timeline.get('lines')
    if lines:
        for line in lines:
            text = ' '.join(words[i]['w'] for i in line['words'])
            print(f'{line["s"]:6.2f}–{line["e"]:6.2f}  {text}')
    else:
        for word in words:
            print(f'{word["s"]:6.2f}  {word["w"]}')
    if plans:
        print('Gợi ý hành động')
        for plan in plans:
            print(f'{plan["t"]:6.2f}  {plan["cue"]} | {plan["action"]} | {plan["camera"]}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('timeline', type=Path)
    parser.add_argument('--brief', action='store_true', help='print the timed transcript and action cues')
    args = parser.parse_args()
    timeline = json.loads(args.timeline.read_text(encoding='utf-8-sig'))
    plans = suggest(timeline)
    if args.brief:
        brief(timeline, plans)
    else:
        print(json.dumps(plans, ensure_ascii=False, indent=2))
